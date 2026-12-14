import { useState } from 'react';
import { platform, products, type Slug } from '../club';
import { gameGroup } from '../content';
import { catalogLimits, type CatalogGame } from '../content-schema';
import { Icon, PlatformMark } from '../ui';
import { AdminError, errorMessage } from './api';
import { CatalogPages, RecordDialog, useCatalogPage } from './CatalogControls';
import { uploadSquareCover } from './covers';

const groupNames = { new: 'Новинки', hit: 'Культовые хиты' } as const;

function GameForm({ initial, existing, onSave, onRemove, onClose, onAuthExpired }: {
  initial: CatalogGame; existing: boolean; onSave: (game: CatalogGame) => void; onRemove: () => void; onClose: () => void; onAuthExpired: () => void;
}) {
  const [game, setGame] = useState(initial);
  const [uploading, setUploading] = useState(false);
  const [problem, setProblem] = useState('');

  async function upload(file: File) {
    setUploading(true);
    setProblem('');
    try {
      const cover = await uploadSquareCover(file);
      setGame(current => ({ ...current, cover, coverSource: undefined }));
    } catch (error) {
      if (error instanceof AdminError && error.status === 401) onAuthExpired();
      setProblem(errorMessage(error, 'Не удалось открыть изображение. Выберите JPG, PNG или WebP.'));
    } finally {
      setUploading(false);
    }
  }

  function submit() {
    if (uploading) return false;
    if (!game.title.trim() || !game.cover || !game.platforms.length) {
      setProblem('Введите название, выберите платформу и добавьте обложку.');
      return false;
    }
    onSave({ ...game, title: game.title.trim() });
    return true;
  }

  function togglePlatform(slug: Slug, checked: boolean) {
    setGame(current => ({ ...current, platforms: checked ? [...current.platforms, slug] : current.platforms.filter(item => item !== slug) }));
  }

  return <RecordDialog title={existing ? 'Карточка игры' : 'Новая игра'} onClose={onClose} onSubmit={submit}>
      <div className="admin-game-edit-grid">
        <div className="admin-cover-editor">
          {game.cover ? <img src={game.cover} alt={game.title || 'Обложка игры'} width={480} height={480} /> : <div className="admin-cover-empty"><Icon name="image" size={32} /><span>Обложка</span></div>}
          <label className="admin-field"><span>{game.cover ? 'Заменить обложку' : 'Загрузить обложку'}</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" disabled={uploading} onChange={event => {
              const file = event.target.files?.[0];
              event.target.value = '';
              if (file) void upload(file);
            }} />
          </label>
          <small className="admin-muted">Фото автоматически обрезается в квадрат.</small>
        </div>
        <div className="admin-game-fields">
          <label className="admin-field"><span>Название игры</span><input autoFocus required maxLength={160} value={game.title} onChange={event => setGame({ ...game, title: event.target.value })} /></label>
          <label className="admin-field"><span>Раздел каталога</span><select value={gameGroup(game)} onChange={event => setGame({ ...game, group: event.target.value === 'new' ? 'new' : 'hit' })}>
            <option value="new">Новинки</option><option value="hit">Культовые хиты</option>
          </select></label>
          <fieldset className="admin-platform-checks"><legend>Платформы</legend>
            {products.map(product => <label key={product.slug}>
              <input type="checkbox" checked={game.platforms.includes(product.slug)} onChange={event => togglePlatform(product.slug, event.target.checked)} />{product.name}
            </label>)}
          </fieldset>
        </div>
      </div>
      {problem && <p className="admin-error" role="alert">{problem}</p>}
      <div className="admin-dialog-actions">
        {existing && <button className="admin-action admin-delete" type="button" onClick={onRemove}>Удалить из каталога</button>}
        <button className="button button-primary" type="submit" disabled={uploading}>{uploading ? 'Загрузка обложки…' : 'Сохранить карточку'}</button>
      </div>
  </RecordDialog>;
}

export function GamesEditor({ games, onChange, onAuthExpired }: { games: CatalogGame[]; onChange: (games: CatalogGame[]) => void; onAuthExpired: () => void }) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('');
  const [group, setGroup] = useState('');
  const [editing, setEditing] = useState<CatalogGame | null>(null);
  const normalizedQuery = query.trim().toLocaleLowerCase('ru');
  const filtered = games.filter(game => (!filter || game.platforms.some(item => item === filter)) && (!group || gameGroup(game) === group) && game.title.toLocaleLowerCase('ru').includes(normalizedQuery));
  const { rows, page, pages, setPage } = useCatalogPage(filtered);
  const existing = editing ? games.some(game => game.id === editing.id) : false;

  function save(game: CatalogGame) {
    if (existing) onChange(games.map(item => item.id === game.id ? game : item));
    else {
      onChange([game, ...games]);
      setQuery('');
      setFilter('');
      setGroup('');
      setPage(0);
    }
  }

  return <section className="admin-editor" aria-labelledby="admin-games">
    <div className="admin-section-heading">
      <h2 id="admin-games">Каталог игр</h2>
      <button className="admin-action" type="button" disabled={games.length >= catalogLimits.games} onClick={() => setEditing({ id: crypto.randomUUID(), title: '', platforms: [], cover: '', group: 'new' })}>Добавить игру</button>
    </div>
    {games.length >= catalogLimits.games && <p className="admin-muted">Достигнут предел в {catalogLimits.games} игр.</p>}
    <div className="admin-game-filters">
      <label className="admin-field"><span>Название игры</span><input type="search" placeholder="Поиск по каталогу" value={query} onChange={event => { setQuery(event.target.value); setPage(0); }} /></label>
      <label className="admin-field"><span>Платформа</span><select value={filter} onChange={event => { setFilter(event.target.value); setPage(0); }}>
        <option value="">Все платформы</option>{products.map(item => <option value={item.slug} key={item.slug}>{item.name}</option>)}
      </select></label>
      <label className="admin-field"><span>Раздел</span><select value={group} onChange={event => { setGroup(event.target.value); setPage(0); }}>
        <option value="">Все игры</option><option value="new">Новинки</option><option value="hit">Культовые хиты</option>
      </select></label>
    </div>
    <div className="admin-catalog-toolbar">
      <p className="admin-muted" aria-live="polite">{filtered.length ? `Найдено игр: ${filtered.length}` : 'Игры не найдены.'}</p>
      <CatalogPages page={page} pages={pages} onChange={setPage} />
    </div>
    <ul className="admin-game-list" role="list">
      {rows.map(game => <li key={game.id}>
        <img src={game.cover} alt="" width={56} height={56} loading="lazy" />
        <div className="admin-game-text"><strong>{game.title}</strong>
          <div className="admin-game-platforms">{game.platforms.map(slug => <span key={slug}><PlatformMark slug={slug} />{platform[slug].short}</span>)}</div>
        </div>
        <span className="admin-game-group">{groupNames[gameGroup(game)]}</span>
        <button className="admin-action" type="button" aria-label={`Редактировать ${game.title}`} onClick={() => setEditing(game)}>Изменить</button>
      </li>)}
    </ul>
    {editing && <GameForm key={editing.id} initial={editing} existing={existing} onSave={save}
      onClose={() => setEditing(null)} onRemove={() => { onChange(games.filter(game => game.id !== editing.id)); setEditing(null); }} onAuthExpired={onAuthExpired} />}
  </section>;
}
