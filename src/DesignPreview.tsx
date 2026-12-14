import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { club, price, products, visitRates, type Slug } from './club';
import { services } from './Home';
import { PlayTariffs } from './Play';
import { EquipmentImage, Icon, Meta, UtilityStrip } from './ui';
import './concepts.css';

type Service = (typeof services)[number];

const concepts = [
  { id: 'a', name: 'Обсерватория', summary: 'Панорамное небо, центральная композиция и три услуги в одной нижней полосе.', Home: ObservatoryHome, Play: ObservatoryPlay },
  { id: 'b', name: 'Афиша', summary: 'Большое фото VR слева, прокат и праздник в двух блоках справа.', Home: PosterHome, Play: PosterPlay },
  { id: 'c', name: 'Каталог', summary: 'Четыре устройства в одном ряду с ценами. Услуги доступны над витриной.', Home: CatalogHome, Play: CatalogPlay },
  { id: 'd', name: 'Путеводитель', summary: 'Адрес и часы слева, три услуги с ценами справа. Звёзды остаются видимыми между строками.', Home: GuideHome, Play: GuidePlay },
  { id: 'e', name: 'Пульт выбора', summary: 'Переключатель меняет содержание центрального экрана. Так можно сначала посмотреть одну услугу, затем открыть её страницу.', Home: StationHome, Play: StationPlay },
] as const;

function Rate({ service }: { service: Service }) {
  return <span className="concept-rate"><strong>{service.cost}</strong><small>{service.unit}</small></span>;
}

function Location() {
  return <div className="concept-location">
    <Link to="/contacts"><Icon name="pin" size={17} />{club.address}</Link>
    <span><Icon name="clock" size={17} />{club.hours}</span>
  </div>;
}

function ObservatoryHome() {
  return <section className="observatory concept-shell">
    <div className="container">
      <div className="observatory-center">
        <h1>Клуб виртуальной реальности</h1>
        <p>VR, PlayStation и Nintendo Switch в Витебске</p>
        <figure><EquipmentImage slug="oculus-quest" priority decorative sizes="(max-width: 720px) 80vw, 480px" /><figcaption>Oculus Quest</figcaption></figure>
      </div>
      <nav className="observatory-dock" aria-label="Услуги клуба">
        {services.map(service => <Link to={service.to} key={service.to}>
          <Icon name={service.icon} />
          <span><b>{service.title}</b><Rate service={service} /></span>
          <Icon name="chevron" size={16} />
        </Link>)}
      </nav>
      <UtilityStrip />
    </div>
  </section>;
}

function PosterHome() {
  return <section className="poster-home concept-shell">
    <div className="container">
      <div className="poster-heading"><h1>VR и приставки<br />в Витебске</h1><Location /></div>
      <nav className="poster-grid" aria-label="Услуги клуба">
        {services.map((service, index) => <Link to={service.to} key={service.to} className={`poster-tile poster-tile-${index + 1}`}>
          {index < 2 && <EquipmentImage slug={index === 0 ? 'oculus-quest' : 'ps5'} priority decorative sizes="(max-width: 720px) 45vw, 550px" />}
          <div><h2>{service.title}</h2><Rate service={service} /></div>
          <Icon name="diagonal" size={22} />
        </Link>)}
      </nav>
    </div>
  </section>;
}

function CatalogTiles({ forPlay = false }: { forPlay?: boolean }) {
  return <div className="catalog-line">
    {products.map((product, index) => {
      const visit = visitRates.find(item => item.slug === product.slug)!;
      return <article key={product.slug}>
        <EquipmentImage slug={product.slug} priority={index < 2} decorative sizes="(max-width: 720px) 44vw, 295px" />
        <div className="catalog-item">
          <h2>{product.name}</h2>
          {forPlay && visit.sessions ? <div className="catalog-sessions">{visit.sessions.map(session => <span key={session.minutes}><b>{price(session.price)}</b> / {session.minutes} мин</span>)}</div>
            : forPlay ? <span><b>{price(visit.hour!)}</b> / час</span>
              : <Link to={`/rental/${product.slug}`} aria-label={`Тарифы проката ${product.name}`}><b>{price(product.firstDay)}</b> / первые сутки <Icon name="diagonal" size={14} /></Link>}
        </div>
      </article>;
    })}
  </div>;
}

function CatalogHome() {
  return <section className="catalog-home concept-shell">
    <div className="container">
      <div className="catalog-heading"><h1>Игры в клубе и дома</h1><Location /></div>
      <nav className="catalog-services" aria-label="Услуги клуба">
        {services.map(service => <Link to={service.to} key={service.to}>
          <Icon name={service.icon} size={18} /><span>{service.title}</span><Icon name="chevron" size={14} />
        </Link>)}
      </nav>
      <CatalogTiles />
      <Link className="catalog-link" to="/rental">Все тарифы проката <Icon name="diagonal" size={17} /></Link>
    </div>
  </section>;
}

function GuideHome() {
  return <section className="guide-home concept-shell">
    <div className="container guide-layout">
      <div className="guide-intro">
        <h1>Игровой клуб<br />в Витебске</h1>
        <p>VR, PlayStation и Nintendo Switch</p>
        <Location />
        <a className="guide-phone" href={`tel:${club.tel}`}><Icon name="phone" size={17} />{club.phone}</a>
      </div>
      <nav className="guide-list" aria-label="Услуги клуба">
        {services.map(service => <Link to={service.to} key={service.to}>
          <div><h2>{service.title}</h2><p>{service.caption}</p></div>
          <Rate service={service} />
          <Icon name="chevron" size={19} />
        </Link>)}
      </nav>
    </div>
  </section>;
}

function StationHome() {
  const [active, setActive] = useState<Service>(services[0]);
  return <section className="station-home concept-shell">
    <div className="container">
      <h1>Услуги VR Club Bot</h1>
      <div className="station-layout">
        <div className="station-switch" role="group" aria-label="Выберите услугу">
          {services.map(service => <button type="button" key={service.to} aria-pressed={active.to === service.to} aria-controls="station-panel" onClick={() => setActive(service)}>
            <Icon name={service.icon} size={20} /><span>{service.title}</span><Icon name="chevron" size={16} />
          </button>)}
        </div>
        <div className="station-panel" id="station-panel">
          {active.to !== '/birthday' && <EquipmentImage slug={active.to === '/play' ? 'oculus-quest' : 'ps5'} priority decorative sizes="(max-width: 720px) 45vw, 440px" />}
          {active.to === '/birthday' && <div className="station-symbol"><Icon name="gift" size={98} /></div>}
          <div className="station-copy">
            <h2 aria-live="polite">{active.title}</h2><p>{active.caption}</p><Rate service={active} />
            <Link className="button button-primary" to={active.to}>{active.to === '/birthday' ? 'Калькулятор праздника' : 'Посмотреть тарифы'}<Icon name="arrow" size={17} /></Link>
          </div>
        </div>
      </div>
      <UtilityStrip />
    </div>
  </section>;
}

function ObservatoryPlay() {
  return <section className="observatory-play concept-shell">
    <div className="container">
      <div className="observatory-title"><h1>Поиграть в клубе</h1><p>Тарифы за одну игровую станцию</p></div>
      <PlayTariffs titleLevel={2} />
      <UtilityStrip />
    </div>
  </section>;
}

function PosterPlay() {
  return <section className="poster-play concept-shell">
    <div className="container">
      <div className="poster-heading"><h1>Поиграть<br />в клубе</h1><Location /></div>
      <div className="poster-play-grid">
        <figure><EquipmentImage slug="oculus-quest" priority decorative sizes="(max-width: 720px) 75vw, 560px" /><figcaption>Oculus Quest</figcaption></figure>
        <section><h2>Тарифы посещения</h2><p>Цена за одну станцию</p><PlayTariffs compact /></section>
      </div>
    </div>
  </section>;
}

function CatalogPlay() {
  return <section className="catalog-play concept-shell">
    <div className="container">
      <div className="catalog-heading"><h1>Тарифы посещения</h1><Location /></div>
      <CatalogTiles forPlay />
    </div>
  </section>;
}

function GuidePlay() {
  return <section className="guide-play concept-shell">
    <div className="container guide-layout">
      <div className="guide-intro"><h1>Тарифы в клубе</h1><p>Цена за одну станцию</p><Location /></div>
      <PlayTariffs compact titleLevel={2} />
    </div>
  </section>;
}

function StationPlay() {
  const [slug, setSlug] = useState<Slug>('oculus-quest');
  const product = products.find(item => item.slug === slug)!;
  const visit = visitRates.find(item => item.slug === slug)!;
  return <section className="station-play concept-shell">
    <div className="container">
      <h1>Игровые станции</h1>
      <div className="station-layout">
        <div className="station-switch" role="group" aria-label="Выберите станцию">
          {products.map(item => <button type="button" key={item.slug} aria-pressed={item.slug === slug} aria-controls="station-panel" onClick={() => setSlug(item.slug)}>
            <Icon name="game" size={20} /><span>{item.name}</span><Icon name="chevron" size={16} />
          </button>)}
        </div>
        <div className="station-panel" id="station-panel">
          <EquipmentImage slug={slug} priority decorative sizes="(max-width: 720px) 45vw, 440px" />
          <div className="station-copy">
            <h2 aria-live="polite">{product.name}</h2><p>Тариф за станцию</p>
            <div className="station-prices">{visit.sessions
              ? visit.sessions.map(session => <span key={session.minutes}><strong>{price(session.price)}</strong> / {session.minutes} мин</span>)
              : <span><strong>{price(visit.hour)}</strong> / час</span>}
            </div>
          </div>
        </div>
      </div>
      <UtilityStrip />
    </div>
  </section>;
}

export default function DesignPreview() {
  const [params, setParams] = useSearchParams();
  const selected = concepts.find(concept => concept.id === params.get('variant')) ?? concepts[0];
  const play = params.get('screen') === 'play';
  const Screen = play ? selected.Play : selected.Home;

  function select(variant: string, showPlay: boolean) {
    setParams({ variant, screen: showPlay ? 'play' : 'home' }, { preventScrollReset: true });
  }

  return <>
    <Meta title="Сравнение пяти макетов · VR Club Bot" description="Пять компоновок главной и страницы посещения VR Club Bot." noIndex />
    <section className="design-controls" aria-label="Сравнение макетов">
      <div className="container design-controls-inner">
        <div className="design-intro"><strong>Сравнение макетов</strong><Link to="/">Рабочий сайт <Icon name="diagonal" size={15} /></Link></div>
        <div className="preview-options">
          <div className="preview-switch" role="group" aria-label="Вариант оформления">
            {concepts.map(concept => <button type="button" key={concept.id} aria-pressed={concept.id === selected.id} onClick={() => select(concept.id, play)}><b>{concept.id.toUpperCase()}</b>{' '}{concept.name}</button>)}
          </div>
          <div className="preview-switch preview-screens" role="group" aria-label="Экран макета">
            <button type="button" aria-pressed={!play} onClick={() => select(selected.id, false)}>Главная</button>
            <button type="button" aria-pressed={play} onClick={() => select(selected.id, true)}>Поиграть</button>
          </div>
        </div>
        <p>{selected.summary}</p>
      </div>
    </section>
    <div className="concept-canvas" key={`${selected.id}-${play}`}><Screen /></div>
  </>;
}
