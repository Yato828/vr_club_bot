import { createRoot } from 'react-dom/client';
import { createBrowserRouter, redirect, RouterProvider } from 'react-router-dom';
import '@fontsource-variable/manrope';
import './styles.css';
import { AppFrame } from './AppFrame';
import Home from './Home';
import Birthday from './Birthday';
import Games from './Games';
import LocationMap from './LocationMap';
import { NotFound } from './NotFound';
import { siteContentLoader } from './content';

const router = createBrowserRouter([{
  element: <AppFrame />,
  hydrateFallbackElement: <div aria-busy="true" />,
  children: [
    { index: true, element: <Home /> },
    { path: 'play', loader: siteContentLoader('visit'), lazy: async () => ({ Component: (await import('./Play')).default }) },
    { path: 'rental', loader: siteContentLoader('rental-catalog', previous => ({ ...previous, accounts: [] })), lazy: async () => ({ Component: (await import('./Rental')).RentalCatalog }) },
    { path: 'rental/:slug', loader: siteContentLoader('rental'), lazy: async () => ({ Component: (await import('./Rental')).RentalDetail }) },
    { path: 'account-rental', loader: () => redirect('/rental#accounts') },
    { path: 'games', loader: siteContentLoader('games'), element: <Games /> },
    { path: 'birthday', loader: siteContentLoader('birthday'), element: <Birthday /> },
    { path: 'certificates', loader: siteContentLoader('certificates'), lazy: async () => ({ Component: (await import('./Certificates')).default }) },
    { path: 'map', element: <LocationMap /> },
    { path: 'contacts', lazy: async () => ({ Component: (await import('./Contacts')).default }) },
    { path: 'design-preview', lazy: async () => ({ Component: (await import('./DesignPreview')).default }) },
    { path: '*', element: <NotFound /> },
  ],
}, {
  path: 'admin',
  hydrateFallbackElement: <div aria-busy="true" />,
  lazy: async () => ({ Component: (await import('./admin/Admin')).default }),
}]);

createRoot(document.getElementById('root')!).render(<RouterProvider router={router} />);
