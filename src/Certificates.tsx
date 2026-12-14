import { useLoaderData } from 'react-router-dom';
import { price } from './club';
import type { SectionContent } from './content-sections';
import { MediaSlot } from './MediaSlot';
import { Breadcrumb, Meta } from './ui';

export default function Certificates() {
  const { certificates } = useLoaderData<SectionContent<'certificates'>>();
  return <div className="container page-body">
    <Meta title="Подарочные сертификаты | VR Club Bot" description="Подарочный сертификат клуба виртуальной реальности VR Club Bot в Витебске." />
    <Breadcrumb><span aria-current="page">Сертификаты</span></Breadcrumb>
    <section className="certificate-hero" aria-labelledby="certificate-title">
      <div className="page-heading">
        <h1 id="certificate-title">Не знаете, что подарить?</h1>
        <p>Подарите хорошее настроение с сертификатом VR Club Bot. Это повод попробовать виртуальную реальность и провести время вместе.</p>
      </div>
      <MediaSlot label="Место для фото подарочного сертификата" tone="dark" />
    </section>
    <section className="certificate-details" aria-labelledby="certificate-details-title">
      <h2 id="certificate-details-title">Цены и условия</h2>
      <dl>
        <div><dt>Номиналы и цены</dt><dd>{certificates.prices.length ? <ul className="published-price-list" role="list">{certificates.prices.map(option => <li key={option.id}><span>{option.label}</span> <strong>{price(option.price)}</strong></li>)}</ul> : 'Скоро добавим'}</dd></div>
        <div><dt>Срок действия</dt><dd>{certificates.validity || 'Уточняется'}</dd></div>
        <div><dt>Как получить и использовать</dt><dd>{certificates.redemption || 'Скоро добавим'}</dd></div>
      </dl>
    </section>
  </div>;
}
