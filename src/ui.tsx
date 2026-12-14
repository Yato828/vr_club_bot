import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router-dom';
import { club, clubEntrance, platform, type Slug } from './club';

const navigation = [
  { to: '/', label: 'Главная', icon: 'home' },
  { to: '/games', label: 'Каталог игр', icon: 'grid' },
  { to: '/birthday', label: 'Дни рождения', icon: 'gift' },
  { to: '/certificates', label: 'Сертификаты', icon: 'ticket' },
  { to: '/rental', label: 'Прокат', icon: 'box' },
  { to: '/map', label: 'Где нас найти', icon: 'pin' },
  { to: '/contacts', label: 'Контакты', icon: 'chat' },
] as const;

const icons = {
  home: 'm3 11 9-8 9 8v9h-6v-6H9v6H3z',
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  diagonal: 'M6 18 18 6M8 6h10v10',
  chevron: 'm9 6 6 6-6 6',
  back: 'm14 6-6 6 6 6',
  pin: 'M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z M12 6v6l4 2',
  phone: 'M8 3H5a2 2 0 0 0-2 2c0 8.8 7.2 16 16 16a2 2 0 0 0 2-2v-3l-5-2-2 2c-3-1-5-3-6-6l2-2-2-5Z',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'm6 6 12 12M6 18 18 6',
  triangle: 'm12 4 9 16H3Z',
  circle: 'M12 4a8 8 0 1 1 0 16 8 8 0 1 1 0-16Z',
  square: 'M5 5h14v14H5z',
  game: 'M7 7h10c2 0 3.2 1.6 4 4l1 4c.6 2.7-1.7 4.5-3.7 2.4L16 15H8l-2.3 2.4C3.7 19.5 1.4 17.7 2 15l1-4c.8-2.4 2-4 4-4Z M8 9v5m-2.5-2.5h5m5.5-.5h.1m2 2h.1',
  box: 'm3 7 9-4 9 4v10l-9 4-9-4V7Zm0 0 9 4 9-4m-9 4v10m-5-16 9 4',
  account: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2',
  gift: 'M3 8h18v4H3zM5 12v9h14v-9M12 8v13m-4-13a2.5 2.5 0 1 1 2.5-2.5L12 8m4 0a2.5 2.5 0 1 0-2.5-2.5L12 8',
  ticket: 'M3 5h18v4a3 3 0 0 0 0 6v4H3v-4a3 3 0 0 0 0-6V5Zm9 2v2m0 2v2m0 2v2',
  check: 'm5 12 4 4L19 6',
  image: 'M3 4h18v16H3zM3 16l5-5 4 4 3-3 6 6M17 8a1 1 0 1 0 0 .01',
  camera: 'M3 7h5l2-3h4l2 3h5v14H3V7Zm13 6a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  chat: 'M21 4H3v13h4v4l5-4h9V4Z M7 9h10M7 12h7',
} as const;

export function Icon({ name, size = 20 }: { name: keyof typeof icons; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={icons[name]} /></svg>;
}

const platformMarks = {
  ps5: { icon: 'triangle', color: 'triangle' },
  ps4: { icon: 'circle', color: 'circle' },
  'nintendo-switch': { icon: 'close', color: 'cross' },
  'oculus-quest': { icon: 'square', color: 'square' },
} as const;

export function PlatformMark({ slug }: { slug: Slug }) {
  const mark = platformMarks[slug];
  return <span className={`platform-mark mark-${mark.color}`} aria-hidden="true"><Icon name={mark.icon} size={18} /></span>;
}

function bounceLogo(event: MouseEvent<HTMLAnchorElement>) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  event.currentTarget.querySelectorAll('.brand-symbol').forEach((symbol, index) => {
    symbol.getAnimations().forEach(animation => animation.cancel());
    symbol.animate([
      { transform: 'translateY(0)' },
      { transform: 'translateY(-8px)', offset: .36 },
      { transform: 'translateY(0)', offset: .68 },
      { transform: 'translateY(-2px)', offset: .82 },
      { transform: 'translateY(0)' },
    ], { duration: 410, delay: index * 45, easing: 'ease-out' });
  });
}

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const { pathname } = useLocation();

  useEffect(() => dialog.current?.close(), [pathname]);

  function openMenu() {
    dialog.current?.showModal();
    setMenuOpen(true);
  }

  function closeMenu() {
    dialog.current?.close();
  }

  return <>
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand" to="/" aria-label="VR Club Bot, главная" onClick={bounceLogo}>
          <img className="brand-wordmark" src="/brand-assets/logo-cutout.webp" alt="" width="320" height="320" />
          <span className="brand-symbol brand-triangle" aria-hidden="true" />
          <span className="brand-symbol brand-circle" aria-hidden="true" />
          <span className="brand-symbol brand-cross" aria-hidden="true" />
          <span className="brand-symbol brand-square" aria-hidden="true" />
        </Link>
        <button className="icon-button menu-button" type="button" aria-label="Открыть меню" aria-haspopup="dialog" aria-expanded={menuOpen} aria-controls="site-menu" onClick={openMenu}>
          <span>Меню</span><Icon name="menu" size={24} />
        </button>
      </div>
    </header>
    <dialog id="site-menu" className="site-drawer" ref={dialog} aria-labelledby="drawer-title" onClose={() => setMenuOpen(false)} onClick={event => {
      if (event.target === event.currentTarget && event.clientX < event.currentTarget.getBoundingClientRect().left) closeMenu();
    }}>
      <div className="drawer-content">
        <div className="drawer-heading">
          <h2 id="drawer-title">Разделы клуба</h2>
          <button className="icon-button" type="button" aria-label="Закрыть меню" onClick={closeMenu}><Icon name="close" /></button>
        </div>
        <nav className="drawer-nav" aria-label="Основная навигация">
          {navigation.map(item => <NavLink to={item.to} end={item.to === '/'} key={item.to} onClick={closeMenu}>
            <Icon name={item.icon} size={19} /><span>{item.label}</span><Icon name="chevron" size={16} />
          </NavLink>)}
        </nav>
      </div>
    </dialog>
  </>;
}

export function Footer() {
  return <footer className="site-footer">
    <div className="container footer-grid">
      <div className="footer-identity">
        <Link className="footer-brand" to="/">VR Club Bot</Link>
        <p>Клуб виртуальной реальности в Витебске</p>
      </div>
      <div>
        <h2>Как найти клуб</h2>
        <Link className="footer-link" to="/map"><Icon name="pin" size={17} />{club.address}</Link>
        <p>{clubEntrance}</p>
      </div>
      <div>
        <h2>Связаться с клубом</h2>
        <a className="footer-link" href={`tel:${club.tel}`}><Icon name="phone" size={17} />{club.phone}</a>
        <div className="footer-socials">
          <a className="footer-link" href={club.telegram} target="_blank" rel="noreferrer">Telegram <Icon name="diagonal" size={14} /></a>
          <a className="footer-link" href={club.whatsapp} target="_blank" rel="noreferrer">WhatsApp <Icon name="diagonal" size={14} /></a>
        </div>
      </div>
    </div>
  </footer>;
}

export function AppFrame() {
  const { pathname } = useLocation();
  const main = useRef<HTMLElement>(null);
  const previous = useRef(pathname);
  useLayoutEffect(() => {
    if (previous.current !== pathname) main.current?.focus({ preventScroll: true });
    previous.current = pathname;
  }, [pathname]);
  return <>
    <a className="skip-link" href="#main">К содержимому</a>
    <Header />
    <main id="main" ref={main} tabIndex={-1}><div className="route-content" key={pathname}><Outlet /></div></main>
    <Footer />
    <ScrollRestoration />
  </>;
}

export function Meta({ title, description, noIndex = false }: { title: string; description: string; noIndex?: boolean }) {
  useEffect(() => {
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    if (!noIndex) return;
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex, nofollow';
    document.head.append(robots);
    return () => robots.remove();
  }, [title, description, noIndex]);
  return null;
}

export function EquipmentImage({ slug, className, priority = false, decorative = false, sizes = '(max-width: 680px) 100vw, 640px' }: {
  slug: Slug; className?: string; priority?: boolean; decorative?: boolean; sizes?: string;
}) {
  const { image, short } = platform[slug];
  return <img
    className={className}
    src={`/brand-assets/studio/${image}.webp`}
    srcSet={`/brand-assets/studio/${image}-small.webp 480w, /brand-assets/studio/${image}.webp 1024w`}
    sizes={sizes}
    width="1024" height="1024"
    alt={decorative ? '' : slug === 'oculus-quest' ? 'VR-шлем Oculus Quest' : short}
    loading={priority ? 'eager' : 'lazy'}
    fetchPriority={priority ? 'high' : 'auto'}
    decoding="async"
  />;
}

export function EquipmentPhoto({ slug }: { slug: Slug }) {
  return <EquipmentImage className="equipment-photo" slug={slug} decorative sizes="(max-width: 740px) 50vw, 25vw" />;
}

export function UtilityStrip() {
  return <div className="utility-strip">
    <Link to="/map"><Icon name="pin" size={18} />{club.address}</Link>
    <span><Icon name="clock" size={18} />{club.hours}</span>
    <a href={`tel:${club.tel}`}><Icon name="phone" size={18} />{club.phone}</a>
  </div>;
}

export function Breadcrumb({ children }: { children: ReactNode }) {
  return <nav className="breadcrumbs" aria-label="Путь на сайте"><Link to="/">Главная</Link><Icon name="chevron" size={14} />{children}</nav>;
}

export function CheckList({ items }: { items: string[] }) {
  return <ul className="check-list">{items.map(item => <li key={item}><Icon name="check" size={17} />{item}</li>)}</ul>;
}
