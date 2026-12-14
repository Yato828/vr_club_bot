import { Link, useLoaderData, useLocation } from 'react-router-dom';
import { club, platform, price, products, visitRates, type VisitRate } from './club';
import type { SectionContent } from './content-sections';
import { Breadcrumb, EquipmentPhoto, Icon, Meta, PlatformMark } from './ui';

export function PlayTariffs({ compact = false, titleLevel = 3, rates = visitRates }: { compact?: boolean; titleLevel?: 2 | 3; rates?: VisitRate[] }) {
  const Title = titleLevel === 2 ? 'h2' : 'h3';
  const { hash } = useLocation();
  return <div className={compact ? 'play-tariffs compact-tariffs' : 'play-tariffs stage-grid'}>
    {rates.map(rate => {
      const product = products.find(item => item.slug === rate.slug)!;
      return <article className="tariff-row" id={compact ? undefined : rate.slug} data-selected={!compact && hash === `#${rate.slug}`} key={rate.slug}>
        {!compact && <EquipmentPhoto slug={rate.slug} />}
        <div className="tariff-name"><Title className="platform-title"><PlatformMark slug={rate.slug} />{product.name}</Title><span>{platform[rate.slug].kind}</span></div>
        <div className="tariff-rates">
          {rate.sessions ? rate.sessions.map(session => <div key={session.minutes}><strong>{price(session.price)}</strong><span>за {session.minutes} мин</span></div>)
            : <div><strong>{price(rate.hour)}</strong><span>за час</span></div>}
        </div>
      </article>;
    })}
  </div>;
}

export function PlayContent() {
  const { visit } = useLoaderData<SectionContent<'visit'>>();
  return <div className="container page-body">
    <Breadcrumb><span aria-current="page">Поиграть</span></Breadcrumb>
    <div className="visit-opening">
      <div><h1>Поиграть в клубе</h1><p>Тарифы за одну игровую станцию.</p></div>
      <div className="visit-info"><Icon name="pin" /><Link to="/map">{club.address}</Link></div>
    </div>
    <section className="visit-tariffs" aria-label="Тарифы посещения">
      <PlayTariffs titleLevel={2} rates={visit} />
      <Link className="text-link" to="/games">Посмотреть, во что можно поиграть <Icon name="arrow" size={17} /></Link>
    </section>
  </div>;
}

export default function Play() {
  return <><Meta title="Поиграть в клубе · VR Club Bot" description="Тарифы PlayStation, Nintendo Switch и виртуальной реальности в VR Club Bot в Витебске." /><PlayContent /></>;
}
