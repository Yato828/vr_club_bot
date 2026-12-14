import { useState } from 'react';
import { catalogLimits, rentalAccountSchema, type RentalAccount } from '../content-schema';
import { CatalogPages, RecordDialog, useCatalogPage } from './CatalogControls';
import { PriceOptions } from './Prices';
import { Icon } from '../ui';
import { AdminError, errorMessage } from './api';
import { uploadSquareCover } from './covers';

function AccountForm({ initial, existing, onSave, onRemove, onClose, onAuthExpired }: {
  initial: RentalAccount; existing: boolean; onSave: (account: RentalAccount) => void; onRemove: () => void; onClose: () => void; onAuthExpired: () => void;
}) {
  const [account, setAccount] = useState(initial);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState<string | null>(null);

  function editCover(id: string, patch: { label?: string; cover?: string }) {
    setAccount(current => ({ ...current, covers: current.covers.map(image => image.id === id ? { ...image, ...patch } : image) }));
  }

  async function upload(id: string, file: File) {
    setUploading(id);
    setError('');
    try {
      editCover(id, { cover: await uploadSquareCover(file) });
    } catch (problem) {
      if (problem instanceof AdminError && problem.status === 401) onAuthExpired();
      setError(errorMessage(problem, 'Не удалось загрузить обложку. Выберите JPG, PNG или WebP.'));
    } finally {
      setUploading(null);
    }
  }

  function save() {
    if (uploading) return false;
    const parsed = rentalAccountSchema.safeParse(account);
    if (!parsed.success) {
      const field = parsed.error.issues[0].path[0];
      if (field === 'prices') setError('Укажите название и цену для каждого тарифа или удалите пустые строки.');
      else if (field === 'covers') setError('Для каждой обложки загрузите изображение и укажите подпись.');
      else setError('Проверьте название и описание аккаунта.');
      return false;
    }
    onSave(parsed.data);
    return true;
  }

  return <RecordDialog title={existing ? 'Карточка аккаунта' : 'Новый аккаунт'} onClose={onClose} onSubmit={save}>
    <label className="admin-field"><span>Название аккаунта</span><input autoFocus required maxLength={160} value={account.title} onChange={event => setAccount({ ...account, title: event.target.value })} /></label>
    <label className="admin-field"><span>Публичное описание</span><textarea rows={3} maxLength={600} placeholder="Игры и подписки на аккаунте" value={account.description} onChange={event => setAccount({ ...account, description: event.target.value })} /></label>
    <fieldset className="admin-account-covers"><legend>Обложки игр и подписок</legend>
      {account.covers.map(image => <div className="admin-account-cover" key={image.id}>
        <div className="admin-account-cover-preview">
          {image.cover ? <img src={image.cover} alt="" width={84} height={84} /> : <Icon name="image" size={24} />}
        </div>
        <label className="admin-field"><span>Подпись под обложкой</span><input maxLength={160} value={image.label} onChange={event => editCover(image.id, { label: event.target.value })} /></label>
        <label className="admin-field"><span>{uploading === image.id ? 'Загрузка обложки…' : image.cover ? 'Заменить обложку' : 'Загрузить обложку'}</span>
          <input type="file" accept="image/jpeg,image/png,image/webp" disabled={Boolean(uploading)} onChange={event => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file) void upload(image.id, file);
          }} />
        </label>
        <button className="admin-action admin-delete" type="button" disabled={uploading === image.id} onClick={() => setAccount(current => ({ ...current, covers: current.covers.filter(item => item.id !== image.id) }))}>Убрать обложку</button>
      </div>)}
      <button className="admin-action" type="button" disabled={account.covers.length >= catalogLimits.accountCovers} onClick={() => setAccount(current => ({ ...current, covers: [...current.covers, { id: crypto.randomUUID(), label: '', cover: '' }] }))}>Добавить обложку</button>
    </fieldset>
    <fieldset className="admin-account-prices"><legend>Тарифы проката</legend>
      <PriceOptions rows={account.prices} placeholder="Например, 1 сутки" onChange={prices => setAccount({ ...account, prices })} />
    </fieldset>
    <label className="admin-account-visibility"><input type="checkbox" checked={account.visible} onChange={event => setAccount({ ...account, visible: event.target.checked })} />Показывать аккаунт на сайте</label>
    {error && <p className="admin-error" role="alert">{error}</p>}
    <div className="admin-dialog-actions">
      {existing && <button className="admin-action admin-delete" type="button" onClick={onRemove}>Удалить аккаунт</button>}
      <button className="button button-primary" type="submit" disabled={Boolean(uploading)}>Сохранить карточку</button>
    </div>
  </RecordDialog>;
}

export function AccountsEditor({ accounts, onChange, onAuthExpired }: { accounts: RentalAccount[]; onChange: (accounts: RentalAccount[]) => void; onAuthExpired: () => void }) {
  const [query, setQuery] = useState('');
  const [visibility, setVisibility] = useState('');
  const [editing, setEditing] = useState<RentalAccount | null>(null);
  const search = query.trim().toLocaleLowerCase('ru');
  const filtered = accounts.filter(account => {
    const matchesVisibility = visibility === '' || account.visible === (visibility === 'visible');
    const text = [account.title, account.description, ...account.covers.map(image => image.label)].join(' ');
    return matchesVisibility && text.toLocaleLowerCase('ru').includes(search);
  });
  const { rows, page, pages, setPage } = useCatalogPage(filtered);
  const existing = editing !== null && accounts.some(account => account.id === editing.id);

  function save(account: RentalAccount) {
    if (existing) onChange(accounts.map(item => item.id === account.id ? account : item));
    else {
      onChange([account, ...accounts]);
      setQuery('');
      setVisibility('');
      setPage(0);
    }
  }

  return <section className="admin-editor" aria-labelledby="admin-accounts">
    <div className="admin-section-heading">
      <h2 id="admin-accounts">Аккаунты проката</h2>
      <button className="admin-action" type="button" disabled={accounts.length >= catalogLimits.accounts} onClick={() => setEditing({ id: crypto.randomUUID(), title: '', description: '', visible: true, prices: [], covers: [] })}>Добавить аккаунт</button>
    </div>
    {accounts.length >= catalogLimits.accounts && <p className="admin-muted">Достигнут предел в {catalogLimits.accounts} аккаунтов.</p>}
    <div className="admin-account-filters">
      <label className="admin-field"><span>Поиск по аккаунтам</span><input type="search" placeholder="Название или игра" value={query} onChange={event => { setQuery(event.target.value); setPage(0); }} /></label>
      <label className="admin-field"><span>Видимость на сайте</span><select value={visibility} onChange={event => { setVisibility(event.target.value); setPage(0); }}>
        <option value="">Все аккаунты</option><option value="visible">Показываются</option><option value="hidden">Скрытые</option>
      </select></label>
    </div>
    <div className="admin-catalog-toolbar">
      <p className="admin-muted" aria-live="polite">{filtered.length ? `Найдено аккаунтов: ${filtered.length}` : 'Аккаунты не найдены.'}</p>
      <CatalogPages page={page} pages={pages} onChange={setPage} />
    </div>
    <ul className="admin-account-list" role="list">
      {rows.map(account => <li key={account.id}>
        <div className="admin-account-summary"><strong>{account.title}</strong>{account.description && <p className="admin-muted">{account.description}</p>}</div>
        <span className="admin-account-state" data-visible={account.visible}>{account.visible ? 'Включён' : 'Скрыт'}</span>
        <button className="admin-action" type="button" aria-label={`Редактировать ${account.title}`} onClick={() => setEditing(account)}>Изменить</button>
      </li>)}
    </ul>
    {editing && <AccountForm key={editing.id} initial={editing} existing={existing} onSave={save} onAuthExpired={onAuthExpired} onClose={() => setEditing(null)} onRemove={() => {
      onChange(accounts.filter(account => account.id !== editing.id));
      setEditing(null);
    }} />}
  </section>;
}
