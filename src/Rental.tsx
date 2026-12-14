import { Link, NavLink, useLoaderData, useParams } from 'react-router-dom';
import { delivery, platform, playstationKit, price, promoInterval, rentalDescriptions, rentalTerms, type Product } from './club';
import type { SectionContent } from './content-sections';
import { Breadcrumb, CheckList, EquipmentImage, EquipmentPhoto, Icon, Meta, PlatformMark } from './ui';
import { NotFound } from './NotFound';
import { AccountRental } from './AccountRental';
import { ContactButton } from './ContactDialog';
import { RentalCalculator } from './RentalCalculator';

function Rates({ product }: { product: Product }) {
  return <dl className="day-rates">
    <div><dt>Первые сутки</dt><dd>{price(product.firstDay)}</dd></div>
    <div><dt>Каждые следующие</dt><dd>{price(product.nextDay)}</dd></div>
  </dl>;
}

function RentalTerms({ deliveryMaximum }: { deliveryMaximum: number }) {
  return <div className="rental-terms">
    <section><h2>Курьерская доставка</h2>
      <p>Курьерская доставка осуществляется {delivery.hours}.</p>
      <p>Первая доставка - <strong>БЕСПЛАТНО</strong>.</p>
      <p>Стоимость услуги - до {price(deliveryMaximum)} (доставка с подключением и возврат оборудования).</p>
    </section>
    <section><h2>Условия проката</h2><ul>{rentalTerms.map(term => <li key={term}>{term}</li>)}</ul></section>
  </div>;
}

export function RentalCatalog() {
  const { rental: products, deliveryMaximum, accounts } = useLoaderData<SectionContent<'rental-catalog'>>();
  return <div className="container page-body">
    <Meta title="Прокат · VR Club Bot" description="Прокат PlayStation, Nintendo Switch и Oculus Quest, аренда игровых аккаунтов и тарифы VR Club Bot." />
    <Breadcrumb><span aria-current="page">Прокат</span></Breadcrumb>
    <div className="page-heading rental-heading">
      <h1>Прокат</h1>
      <div className="rental-heading-actions">
        <div className="rental-heading-links">
          <a href="#rental-estimate" className="text-link">Рассчитать прокат <Icon name="arrow" size={16} /></a>
          <a href="#accounts" className="text-link">К аренде аккаунтов <Icon name="arrow" size={16} /></a>
        </div>
        <ContactButton />
      </div>
    </div>
    <div className="equipment-grid">
      {products.map(product => <article className="equipment-card" key={product.slug}>
        <Link to={`/rental/${product.slug}`} className="equipment-card-link" aria-label={`Тарифы проката ${product.name}`}>
          <EquipmentPhoto slug={product.slug} />
          <div className="equipment-copy"><h2 className="platform-title"><PlatformMark slug={product.slug} />{product.name}</h2><Icon name="diagonal" size={17} /></div>
        </Link>
        <Rates product={product} />
      </article>)}
    </div>
    <AccountRental accounts={accounts} />
    <RentalCalculator products={products} deliveryMaximum={deliveryMaximum} />
    <RentalTerms deliveryMaximum={deliveryMaximum} />
  </div>;
}

export function RentalDetail() {
  const { slug } = useParams();
  const { rental: products, deliveryMaximum } = useLoaderData<SectionContent<'rental'>>();
  const product = products.find(item => item.slug === slug);
  if (!product) return <NotFound />;
  const hasLandscapePhoto = product.slug === 'nintendo-switch' || product.slug === 'oculus-quest';
  return <div className="container page-body">
    <Meta title={`${product.name} напрокат · VR Club Bot`} description={`Прокат ${product.name} в Витебске. Первые сутки ${price(product.firstDay)}, следующие ${price(product.nextDay)}.`} />
    <Breadcrumb><Link to="/rental">Прокат</Link><Icon name="chevron" size={14} /><span aria-current="page">{product.name}</span></Breadcrumb>
    <div className="page-heading rental-heading">
      <div><h1>{product.name}</h1><p>{platform[product.slug].kind} напрокат в Витебске.</p></div>
      <ContactButton />
    </div>
    <div className="rental-detail-layout">
      <div className={hasLandscapePhoto ? 'detail-photo-frame detail-photo-frame--landscape' : 'detail-photo-frame'}>
        <EquipmentImage className="detail-photo" slug={product.slug} priority sizes="(max-width: 740px) 100vw, 45vw" />
      </div>
      <div className="product-summary">
        <section className="product-prices">
          <h2>Тариф проката</h2><Rates product={product} />
          <a href="#rental-estimate" className="text-link">Рассчитать прокат <Icon name="arrow" size={16} /></a>
        </section>
        {product.promos.length > 0 && <section className="product-offers">
          <h2>Акции и скидки</h2>
          <ul>{product.promos.map(promo => {
            const interval = promoInterval(promo);
            return <li key={promo.id}>
              <strong>{price(promo.price)}</strong>
              <div>
                <span>{promo.days} суток{interval && ` · ${interval}`}</span>
                {promo.description && <small>{promo.description}{promo.status && ' · условия уточняются'}</small>}
              </div>
            </li>;
          })}</ul>
        </section>}
        {(product.slug === 'ps5' || product.slug === 'ps4') && <section className="product-kit"><h2>В комплекте</h2><CheckList items={playstationKit} /></section>}
        <section className="product-description"><h2>Описание</h2><p>{rentalDescriptions[product.slug]}</p></section>
      </div>
    </div>
    <nav className="product-rail" aria-label="Разделы проката">
      {products.map(item => <NavLink key={item.slug} to={`/rental/${item.slug}`} end><PlatformMark slug={item.slug} />{item.name}</NavLink>)}
      <Link to="/rental#accounts"><Icon name="account" size={17} />Аренда аккаунтов</Link>
    </nav>
    <RentalCalculator products={[product]} deliveryMaximum={deliveryMaximum} />
    <RentalTerms deliveryMaximum={deliveryMaximum} />
  </div>;
}
