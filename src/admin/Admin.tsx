import { useEffect, useState, type FormEvent } from 'react';
import { maximumPublicationBytes, publicationSchema, type ContentSnapshot, type SiteContent } from '../content-schema';
import { Icon, Meta } from '../ui';
import { adminRequest, AdminError, errorMessage, jsonBody } from './api';
import { AccountsEditor } from './Accounts';
import { GamesEditor } from './Games';
import { OffersEditor } from './Offers';
import { PricesEditor } from './Prices';
import './admin.css';

const sections = [
  { id: 'prices', title: 'Тарифы', icon: 'ticket' },
  { id: 'offers', title: 'Акции проката', icon: 'gift' },
  { id: 'accounts', title: 'Аккаунты проката', icon: 'account' },
  { id: 'games', title: 'Каталог игр', icon: 'game' },
] as const;

type Section = typeof sections[number]['id'];
type Editor = { published: ContentSnapshot; draft: SiteContent };
const publicationTime = new Intl.DateTimeFormat('ru-BY', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Minsk' });

function hasChanges(draft: SiteContent, published: SiteContent) {
  return (Object.keys(draft) as (keyof SiteContent)[]).some(key =>
    draft[key] !== published[key] && JSON.stringify(draft[key]) !== JSON.stringify(published[key]),
  );
}

export default function Admin() {
  const [editor, setEditor] = useState<Editor | null>(null);
  const [access, setAccess] = useState<'checking' | 'closed' | 'open'>('checking');
  const [section, setSection] = useState<Section>('prices');
  const [epoch, setEpoch] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [conflict, setConflict] = useState(false);
  const [password, setPassword] = useState('');

  const dirty = Boolean(editor && hasChanges(editor.draft, editor.published.content));

  useEffect(() => {
    let cancelled = false;
    adminRequest<ContentSnapshot>('content').then(snapshot => {
      if (cancelled) return;
      setEditor({ published: snapshot, draft: snapshot.content });
      setAccess('open');
    }).catch(problem => {
      if (cancelled) return;
      if (!(problem instanceof AdminError && problem.status === 401)) setError(errorMessage(problem, 'Не удалось подключиться к панели.'));
      setAccess('closed');
    });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!dirty) return;
    function warn(event: BeforeUnloadEvent) { event.preventDefault(); }
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  function expire() {
    setAccess('closed');
    setError('Сеанс завершился. Войдите снова, чтобы продолжить редактирование.');
  }

  function showProblem(problem: unknown, fallback: string) {
    if (problem instanceof AdminError && problem.status === 401) expire();
    else setError(errorMessage(problem, fallback));
  }

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const snapshot = await adminRequest<ContentSnapshot>('login', jsonBody('POST', { password }));
      const hasConflict = Boolean(dirty && editor && editor.published.revision !== snapshot.revision);
      if (!dirty || !editor) setEditor({ published: snapshot, draft: snapshot.content });
      setConflict(hasConflict);
      if (hasConflict) setError('На сайте уже есть более свежая версия. Загрузите её перед публикацией.');
      setPassword('');
      setAccess('open');
    } catch (problem) {
      setError(errorMessage(problem, 'Не удалось войти. Проверьте соединение и попробуйте ещё раз.'));
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    if (dirty && !window.confirm('Выйти и удалить неопубликованные изменения?')) return;
    setBusy(true);
    try {
      await adminRequest('logout', { method: 'POST' });
      setEditor(null);
      setAccess('closed');
      setError('');
      setConflict(false);
    } catch (problem) {
      showProblem(problem, 'Не удалось завершить сеанс. Попробуйте ещё раз.');
    } finally {
      setBusy(false);
    }
  }

  function update(draft: SiteContent) {
    setEditor(current => current ? { ...current, draft } : current);
    if (!conflict) setError('');
  }

  async function publish() {
    if (!editor || !dirty || conflict) return;
    const parsed = publicationSchema.safeParse({ revision: editor.published.revision, content: editor.draft });
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      if (issue.path.includes('promos')) {
        setSection('offers');
        setError(issue.code === 'custom' ? issue.message : 'Проверьте цены и длительность акций проката.');
      } else if (issue.path.includes('games')) {
        setSection('games');
        setError('Проверьте названия, платформы и обложки игр.');
      } else if (issue.path.includes('accounts')) {
        setSection('accounts');
        setError('Проверьте названия, описания, цены и обложки аккаунтов.');
      } else {
        setSection('prices');
        setError('Проверьте названия тарифов и цены. Указывайте суммы в BYN с точностью до двух знаков после запятой.');
      }
      return;
    }
    const request = jsonBody('PUT', parsed.data);
    if (new Blob([request.body]).size > maximumPublicationBytes) {
      setError('Объём данных превышает предел одной публикации в этой версии панели. Сократите длинные описания или обратитесь к разработчику.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const snapshot = await adminRequest<ContentSnapshot>('content', request);
      setEditor({ published: snapshot, draft: snapshot.content });
    } catch (problem) {
      if (problem instanceof AdminError && problem.status === 409) setConflict(true);
      showProblem(problem, 'Нет подтверждения публикации. Проверьте соединение и попробуйте ещё раз.');
    } finally {
      setBusy(false);
    }
  }

  async function reload() {
    if (dirty && !window.confirm('Удалить черновик и загрузить опубликованную версию?')) return;
    setBusy(true);
    try {
      const snapshot = await adminRequest<ContentSnapshot>('content');
      setEditor({ published: snapshot, draft: snapshot.content });
      setEpoch(value => value + 1);
      setConflict(false);
      setError('');
    } catch (problem) {
      showProblem(problem, 'Не удалось загрузить опубликованную версию.');
    } finally {
      setBusy(false);
    }
  }

  return <main className="admin-shell">
    <Meta title="Управление сайтом | VR Club Bot" description="Панель управления VR Club Bot." noIndex />
    <header className="admin-header">
      <img className="admin-brand" src="/brand-assets/logo-cutout.webp" alt="VR Club Bot" width={58} height={58} />
      <div className="admin-header-title">Управление сайтом</div>
      <div className="admin-header-actions">
        <a className="admin-action" href="/" target="_blank" rel="noreferrer">Открыть сайт <Icon name="diagonal" size={15} /></a>
        {access === 'open' && <button className="admin-action" type="button" disabled={busy} onClick={logout}>Выйти</button>}
      </div>
    </header>

    {access === 'checking' && <p className="admin-loading" role="status">Открываем панель…</p>}
    {access === 'closed' && <form className="admin-login" onSubmit={login}>
      <h1>Вход в админ-панель</h1>
      <label className="admin-field"><span>Пароль администратора</span><input autoFocus name="password" type="password" autoComplete="current-password" required maxLength={160} value={password} onChange={event => setPassword(event.target.value)} /></label>
      {error && <p className="admin-error" role="alert">{error}</p>}
      <button className="button button-primary" type="submit" disabled={busy}>{busy ? 'Вход…' : 'Войти'}</button>
    </form>}

    {access === 'open' && editor && <div className="admin-workspace">
      <div className="admin-side">
        <h1>Админ-панель</h1>
        <nav className="admin-nav" aria-label="Разделы управления">
          {sections.map(item => <button key={item.id} type="button" aria-current={section === item.id ? 'page' : undefined}
            onClick={() => { setSection(item.id); if (!conflict) setError(''); }}>
            <Icon name={item.icon} />{item.title}
          </button>)}
        </nav>
      </div>
      <div className="admin-main">
        <fieldset className="admin-edit-fields" disabled={busy} key={epoch}>
          {section === 'prices' && <PricesEditor content={editor.draft} onChange={update} />}
          {section === 'offers' && <OffersEditor content={editor.draft} onChange={update} />}
          {section === 'accounts' && <AccountsEditor accounts={editor.draft.accounts} onChange={accounts => update({ ...editor.draft, accounts })} onAuthExpired={expire} />}
          {section === 'games' && <GamesEditor games={editor.draft.games} onChange={games => update({ ...editor.draft, games })} onAuthExpired={expire} />}
        </fieldset>
        <div className="admin-publish-bar">
          <div className="admin-publish-status">
            <strong data-dirty={dirty} role="status">{dirty ? 'Изменения в черновике' : 'Версия на сайте'}</strong>
            {editor.published.updatedAt && <small>Опубликовано {publicationTime.format(new Date(editor.published.updatedAt))}</small>}
            {error && <p className="admin-error" role="alert">{error}</p>}
          </div>
          <div className="admin-publish-actions">
            {(dirty || conflict) && <button className="admin-action" type="button" disabled={busy} onClick={reload}>{conflict ? 'Загрузить свежую версию' : 'Сбросить черновик'}</button>}
            <button className="button button-primary" type="button" disabled={busy || !dirty || conflict} onClick={publish}>{busy ? 'Подождите…' : 'Опубликовать'}</button>
          </div>
        </div>
      </div>
    </div>}
  </main>;
}
