import { Link } from 'react-router-dom';
import { MediaSlot } from './MediaSlot';
import { birthday, club, price, products, visitRates } from './club';
import { EquipmentPhoto, Icon, Meta, PlatformMark } from './ui';

const firstVR = visitRates.find(rate => rate.slug === 'oculus-quest')!.sessions![0];
const lowestRental = Math.min(...products.map(product => product.firstDay));

export const services = [
  { to: '/play', title: 'Поиграть в клубе', short: 'Поиграть', caption: 'VR и игровые приставки', cost: `от ${price(firstVR.price)}`, unit: '15 мин в VR', icon: 'game' },
  { to: '/rental', title: 'Прокат домой', short: 'Прокат домой', caption: 'Приставки и VR-шлем', cost: `от ${price(lowestRental)}`, unit: 'первые сутки', icon: 'box' },
  { to: '/birthday', title: 'День рождения', short: 'День рождения', caption: 'Отдельный зал для компании', cost: `от ${price(birthday.plain.hour)}`, unit: 'час без оформления', icon: 'gift' },
] as const;

export default function Home() {
  return <>
    <Meta title="VR Club Bot | Игровой клуб в Витебске" description="Виртуальная реальность, PlayStation и Nintendo Switch в игровом клубе VR Club Bot в Витебске." />
    <section className="container home-hero" aria-labelledby="home-title">
      <div className="home-intro">
        <Link className="home-city" to="/map"><Icon name="pin" size={17} />{club.address}</Link>
        <h1 id="home-title">Приходите поиграть</h1>
        <p>Клуб виртуальной реальности в Витебске. Здесь дети и взрослые могут с головой погрузиться в игру и провести время вместе.</p>
        <Link className="button button-primary" to="/play">Посмотреть игровые зоны <Icon name="arrow" size={18} /></Link>
      </div>
      <div className="hero-media">
        <MediaSlot label="Место для фото игрового зала" tone="dark" />
      </div>
    </section>
    <section className="container home-section" aria-labelledby="assortment-title">
      <div className="section-heading"><h2 id="assortment-title">На чём можно поиграть</h2></div>
      <div className="home-assortment">
        {products.map(product => <Link className="assortment-tile" key={product.slug} to={`/play#${product.slug}`}>
          <EquipmentPhoto slug={product.slug} />
          <span><PlatformMark slug={product.slug} /><strong>{product.name}</strong><Icon name="arrow" size={17} /></span>
        </Link>)}
      </div>
    </section>
  </>;
}
