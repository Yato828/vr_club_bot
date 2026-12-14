import { useState } from 'react';
import { club, clubEntrance, contactMap, yandex } from './club';
import { Breadcrumb, Icon, Meta } from './ui';

export function LocationDetails() {
  return <div className="map-layout">
    <div className="map-frame">
      <p className="map-loading" aria-hidden="true">Загружаем карту</p>
      <iframe
        src={yandex.embed}
        title={`VR Club Bot на Яндекс Картах, ${club.address}`}
        referrerPolicy="strict-origin-when-cross-origin"
      />
    </div>
    <section className="address-panel">
      <Icon name="pin" size={26} />
      <h2>Адрес клуба</h2>
      <address>{club.address}</address>
      <p>{clubEntrance}</p>
      <a href={yandex.directions} target="_blank" rel="noreferrer" className="button button-primary">Построить маршрут <Icon name="diagonal" size={17} /></a>
      <a className="text-link" href={yandex.place} target="_blank" rel="noreferrer">Открыть в Яндекс Картах <Icon name="diagonal" size={15} /></a>
      <a className="text-link" href="#walking-routes">Смотреть пешие маршруты <Icon name="arrow" size={15} /></a>
    </section>
  </div>;
}

function WalkingRoutes() {
  return <section className="walking-routes" id="walking-routes" aria-labelledby="walking-title">
    <div className="walking-intro">
      <h2 id="walking-title">Как дойти до входа</h2>
      <p>Оба маршрута ведут ко входу со двора. Ориентир у двери — вывеска Bot VR Club.</p>
    </div>
    <div className="walking-videos">
      {[1, 2].map(number => <figure className="walking-video" key={number}>
        <figcaption id={`walking-caption-${number}`}>Пеший путь №{number}</figcaption>
        <video
          aria-labelledby={`walking-caption-${number}`}
          poster={`/brand-assets/walking/route-${number}.jpg`}
          width={720}
          height={1280}
          controls
          playsInline
          preload="metadata"
        >
          <source src={`/brand-assets/walking/hls/route-${number}.m3u8`} type="application/vnd.apple.mpegurl" />
          <source src={`/brand-assets/walking/route-${number}.mp4`} type="video/mp4" />
          <a href={`/brand-assets/walking/route-${number}.mp4`}>Открыть видео пешего маршрута №{number}</a>
        </video>
      </figure>)}
    </div>
  </section>;
}

export function Reviews() {
  const [expanded, setExpanded] = useState(false);
  return <section className="reviews-panel" aria-labelledby="reviews-title">
    <div className="reviews-intro">
      <div><h2 id="reviews-title">Отзывы гостей</h2><p>Почитайте, как семьи и компании провели время в клубе.</p></div>
      <button type="button" className="button button-secondary" aria-expanded={expanded} aria-controls="reviews-widget" onClick={() => setExpanded(value => !value)}>
        {expanded ? 'Свернуть отзывы' : 'Показать отзывы здесь'}
      </button>
    </div>
    <div className="reviews-widget" id="reviews-widget" hidden={!expanded}>
      {expanded && <iframe src={yandex.reviewsEmbed} title="Отзывы о VR Club Bot на Яндекс Картах" />}
    </div>
    <div className="reviews-links">
      <a className="text-link" href={yandex.reviews} target="_blank" rel="noreferrer">Отзывы на Яндекс Картах <Icon name="diagonal" size={15} /></a>
      <a className="text-link" href={contactMap} target="_blank" rel="noreferrer">Найти клуб в Google Картах <Icon name="diagonal" size={15} /></a>
    </div>
  </section>;
}

export default function LocationMap() {
  return <div className="container page-body">
    <Meta title="Где нас найти | VR Club Bot" description="Адрес VR Club Bot в Витебске, карта и два видео с пешими маршрутами до входа в клуб." />
    <Breadcrumb><span aria-current="page">Где нас найти</span></Breadcrumb>
    <div className="page-heading"><h1>Где нас найти</h1></div>
    <LocationDetails />
    <WalkingRoutes />
    <Reviews />
  </div>;
}
