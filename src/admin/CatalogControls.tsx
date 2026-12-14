import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { Icon } from '../ui';

const pageSize = 16;

export function useCatalogPage<Item>(items: Item[]) {
  const [index, setIndex] = useState(0);
  const pages = Math.max(1, Math.ceil(items.length / pageSize));
  const page = Math.min(index, pages - 1);
  const start = page * pageSize;
  return { rows: items.slice(start, start + pageSize), page, pages, setPage: setIndex };
}

export function CatalogPages({ page, pages, onChange }: { page: number; pages: number; onChange: (page: number) => void }) {
  if (pages < 2) return null;
  return <nav className="admin-catalog-pages" aria-label="Страницы списка">
    <button className="admin-action" type="button" disabled={page === 0} onClick={() => onChange(page - 1)}>Назад</button>
    <span className="admin-muted" role="status">{page + 1} из {pages}</span>
    <button className="admin-action" type="button" disabled={page === pages - 1} onClick={() => onChange(page + 1)}>Дальше</button>
  </nav>;
}

export function RecordDialog({ title, children, onClose, onSubmit }: {
  title: string; children: ReactNode; onClose: () => void; onSubmit: () => boolean;
}) {
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => { dialog.current?.showModal(); }, []);
  return <dialog className="admin-record-dialog" aria-labelledby={titleId} ref={dialog} onClose={onClose}>
    <form className="admin-record-form" onSubmit={event => {
      event.preventDefault();
      if (onSubmit()) dialog.current?.close();
    }}>
      <div className="admin-dialog-header">
        <h2 id={titleId}>{title}</h2>
        <button className="icon-button" type="button" aria-label="Закрыть карточку" onClick={() => dialog.current?.close()}><Icon name="close" /></button>
      </div>
      {children}
    </form>
  </dialog>;
}
