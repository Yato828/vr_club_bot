import { createContext, useCallback, useContext, useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { club } from './club';
import { Icon } from './ui';

const dialogId = 'club-contact-dialog';
const phoneChannel = { name: 'Позвонить', detail: club.phone, href: `tel:${club.tel}`, icon: 'phone', newTab: false } as const;
const channels = [
  { name: 'Telegram', detail: '@VRclubBot', href: club.telegram, icon: 'chat', newTab: true },
  { name: 'Instagram', detail: '@vrclub_bot', href: club.instagram, icon: 'camera', newTab: true },
  { name: 'Viber', detail: 'Открыть приложение', href: `viber://chat?number=${encodeURIComponent(club.tel)}`, icon: 'chat', newTab: false },
  { name: 'WhatsApp', detail: 'Открыть чат', href: club.whatsapp, icon: 'chat', newTab: true },
] as const;

type OpenContactDialog = (trigger: HTMLButtonElement, draft?: string) => void;
const ContactDialogContext = createContext<OpenContactDialog | null>(null);

export function ContactMethods({ draft, phoneFirst = false }: { draft?: string; phoneFirst?: boolean }) {
  const methods = phoneFirst ? [phoneChannel, ...channels] : [...channels, phoneChannel];
  return <div className="contact-methods">
    {methods.map(channel => <a key={channel.name} className="contact-row"
      href={channel.href === club.whatsapp && draft ? `${channel.href}?text=${encodeURIComponent(draft)}` : channel.href}
      target={channel.newTab ? '_blank' : undefined} rel={channel.newTab ? 'noreferrer' : undefined}>
      <Icon name={channel.icon} />
      <span><strong>{channel.name}</strong><small>{channel.detail}</small></span>
      <Icon name="diagonal" size={16} />
    </a>)}
  </div>;
}

export function ContactButton({ draft }: { draft?: string }) {
  const open = useContext(ContactDialogContext);
  if (!open) throw new Error('ContactButton requires ContactDialogProvider');
  return <button className="button contact-button" type="button" aria-haspopup="dialog" aria-controls={dialogId}
    onClick={event => open(event.currentTarget, draft)}>
    <Icon name="chat" size={20} />Связаться с менеджером
  </button>;
}

function CopyRentalDraft({ draft }: { draft: string }) {
  const [status, setStatus] = useState<'ready' | 'copied' | 'manual'>('ready');

  async function copy() {
    try {
      await navigator.clipboard.writeText(draft);
      setStatus('copied');
    } catch {
      setStatus('manual');
    }
  }

  return <div className="contact-draft">
    <button className="button button-secondary" type="button" onClick={copy}>Скопировать расчёт</button>
    {status === 'copied' && <span role="status">Расчёт скопирован</span>}
    {status === 'manual' && <label>
      <span>Выделите и скопируйте расчёт</span>
      <textarea rows={3} readOnly value={draft} onFocus={event => event.currentTarget.select()} />
    </label>}
  </div>;
}

export function ContactDialogProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  const [draft, setDraft] = useState<string>();

  const open = useCallback<OpenContactDialog>((button, message) => {
    if (!dialog.current || dialog.current.open) return;
    trigger.current = button;
    setDraft(message);
    dialog.current.showModal();
  }, []);

  useEffect(() => { dialog.current?.close(); }, [pathname]);

  function closeOnBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target !== event.currentTarget) return;
    const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) event.currentTarget.close();
  }

  return <ContactDialogContext.Provider value={open}>
    {children}
    <dialog id={dialogId} ref={dialog} className="contact-dialog" aria-labelledby="contact-dialog-title" onClick={closeOnBackdrop}
      onClose={() => {
        if (trigger.current?.isConnected) trigger.current.focus({ preventScroll: true });
        trigger.current = null;
        setDraft(undefined);
      }}>
      <div className="contact-dialog-title">
        <h2 id="contact-dialog-title">Связаться с менеджером</h2>
        <button className="icon-button" type="button" aria-label="Закрыть окно связи" autoFocus onClick={() => dialog.current?.close()}>
          <Icon name="close" />
        </button>
      </div>
      <ContactMethods draft={draft} />
      {draft && <CopyRentalDraft draft={draft} />}
    </dialog>
  </ContactDialogContext.Provider>;
}
