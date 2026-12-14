import { useId, useState } from 'react';
import { useLoaderData } from 'react-router-dom';
import { club, products, type Product } from './club';
import { gameGroup } from './content';
import type { SectionContent } from './content-sections';
import { Breadcrumb, EquipmentImage, Icon, Meta, PlatformMark } from './ui';

export default function Games() {
  const { games } = useLoaderData<SectionContent<'games'>>();
  const [platform, setPlatform] = useState<Product>(products[0]);
  const listId = useId();
  const headingId = useId();
  const visibleGames = games.filter(game => game.platforms.includes(platform.slug));
  const sections = [
    { label: 'Новинки', games: visibleGames.filter(game => gameGroup(game) === 'new') },
    { label: 'Культовые хиты', games: visibleGames.filter(game => gameGroup(game) === 'hit') },
  ];

  return <div className="container page-body">
    <Meta title="Каталог игр | VR Club Bot" description="Каталог игр VR Club Bot по платформам PlayStation, Nintendo и Oculus." />
    <Breadcrumb><span aria-current="page">Каталог игр</span></Breadcrumb>
    <div className="page-heading"><h1>Каталог игр</h1><p>Выберите платформу, чтобы посмотреть новинки и хиты.</p></div>
    <div className="catalog-platforms" role="group" aria-label="Игровые платформы">
      {products.map(product => <button
        className="catalog-platform"
        type="button"
        key={product.slug}
        aria-pressed={platform.slug === product.slug}
        aria-controls={listId}
        onClick={() => setPlatform(product)}
      >
        <EquipmentImage className="equipment-photo" slug={product.slug} decorative sizes="(max-width: 740px) 68px, 116px" />
        <span className="platform-title"><PlatformMark slug={product.slug} />{product.name}</span>
      </button>)}
    </div>
    <section className="catalog-library" id={listId} aria-labelledby={headingId}>
      <div className="catalog-library-heading">
        <h2 id={headingId} className="platform-title" aria-live="polite"><PlatformMark slug={platform.slug} />Игры для {platform.name}</h2>
      </div>
      {sections.filter(section => section.games.length > 0).map(section => <div className="catalog-shelf" key={section.label}>
        <h3>{section.label}</h3>
        <ul className="game-grid" role="list">
          {section.games.map(game => <li className="game-avatar" key={game.id}>
            <img src={game.cover} alt={game.title} title={game.title} width={480} height={480} loading="lazy" decoding="async" />
          </li>)}
        </ul>
      </div>)}
      {visibleGames.length === 0 && <p className="catalog-status">Подборка для этой платформы пока не опубликована.</p>}
    </section>
    <section className="catalog-availability" aria-labelledby="catalog-availability-title">
      <div>
        <h2 id="catalog-availability-title">Игровая библиотека состоит более чем из 300 игр</h2>
        <p>Наличие интересующей вас игры уточняйте у администратора заранее.</p>
      </div>
      <a className="button button-secondary" href={club.telegram} target="_blank" rel="noreferrer">Написать администратору <Icon name="diagonal" size={16} /></a>
    </section>
  </div>;
}
