import { Link } from 'react-router-dom';
import { Icon, Meta } from './ui';

export function NotFound() {
  return <div className="container page-body not-found">
    <Meta title="Страница не найдена · VR Club Bot" description="Вернитесь на главную страницу VR Club Bot или выберите нужный раздел сайта." noIndex />
    <p className="error-code">404</p>
    <h1>Страница не найдена</h1>
    <p>Проверьте адрес или перейдите на главную.</p>
    <Link to="/" className="button button-primary">На главную <Icon name="arrow" size={18} /></Link>
  </div>;
}

