import { Link } from 'react-router-dom';
import { club, clubEntrance, yandex } from './club';
import { Breadcrumb, Icon, Meta } from './ui';

export default function Contacts() {
  return <div className="container page-body">
    <Meta title="Контакты | VR Club Bot" description="Телефон, Telegram, WhatsApp и Instagram игрового клуба VR Club Bot в Витебске." />
    <Breadcrumb><span aria-current="page">Контакты</span></Breadcrumb>
    <div className="page-heading"><h1>Контакты</h1><p>Как связаться с администратором клуба</p></div>
    <div className="contact-layout">
      <section className="contact-panel"><h2>Телефон и мессенджеры</h2>
        <a className="contact-row" href={`tel:${club.tel}`}><Icon name="phone" /><span><strong>{club.phone}</strong><small>Позвонить</small></span><Icon name="diagonal" /></a>
        <a className="contact-row" href={club.telegram} target="_blank" rel="noreferrer"><Icon name="chat" /><span><strong>Telegram</strong><small>@VRclubBot</small></span><Icon name="diagonal" /></a>
        <a className="contact-row" href={club.whatsapp} target="_blank" rel="noreferrer"><Icon name="chat" /><span><strong>WhatsApp</strong><small>Написать администратору</small></span><Icon name="diagonal" /></a>
        <a className="contact-row" href="https://www.instagram.com/vrclub_bot/" target="_blank" rel="noreferrer"><Icon name="camera" /><span><strong>Instagram</strong><small>@vrclub_bot</small></span><Icon name="diagonal" /></a>
      </section>
      <section className="address-panel">
        <h2>VR Club Bot в Витебске</h2>
        <address><p><Icon name="pin" />{club.address}</p></address>
        <p>{clubEntrance}</p>
        <Link className="button button-secondary" to="/map">Перейти к карте <Icon name="arrow" size={16} /></Link>
        <a className="text-link" href={yandex.place} target="_blank" rel="noreferrer">Часы работы на Яндекс Картах <Icon name="diagonal" size={15} /></a>
      </section>
    </div>
  </div>;
}
