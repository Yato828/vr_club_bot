import { useLayoutEffect, useRef } from 'react';
import { Link, Outlet, ScrollRestoration, useLocation } from 'react-router-dom';
import { club, clubEntrance } from './club';
import { ContactButton, ContactDialogProvider } from './ContactDialog';
import { Header, Icon } from './ui';

function Footer() {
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
      <ContactButton label="Связаться" />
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

  return <ContactDialogProvider>
    <a className="skip-link" href="#main">К содержимому</a>
    <Header />
    <main id="main" ref={main} tabIndex={-1}><div className="route-content" key={pathname}><Outlet /></div></main>
    <Footer />
    <ScrollRestoration />
  </ContactDialogProvider>;
}
