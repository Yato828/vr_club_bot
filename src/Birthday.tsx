import { useId, useState } from 'react';
import { useLoaderData } from 'react-router-dom';
import { birthday, birthdayEstimate, club, money, price } from './club';
import type { SiteContent } from './content-schema';
import type { SectionContent } from './content-sections';
import { MediaSlot } from './MediaSlot';
import { Breadcrumb, CheckList, Icon, Meta } from './ui';

const hourOptions = Array.from({ length: 13 }, (_, index) => index + 1);

export function FamilyGallery() {
  return <div className="family-gallery">
    <MediaSlot label="Дети и родители на празднике" tone="sand" />
    <MediaSlot label="Семья с геймпадами" tone="blue" />
    <MediaSlot label="Праздничный зал с оформлением" tone="rose" />
  </div>;
}

export function BirthdayCalculator({ tariffs }: { tariffs: SiteContent['birthday'] }) {
  const [hours, setHours] = useState(2);
  const [decorated, setDecorated] = useState(false);
  const durationId = useId();
  const headingId = useId();
  const total = birthdayEstimate(tariffs, decorated, hours);
  const included = decorated ? [...birthday.included, ...birthday.decoratedExtras] : birthday.included;

  return <section id="birthday-estimate" className="birthday-calculator" aria-labelledby={headingId}>
    <div className="calculator-options">
      <h2 id={headingId}>Калькулятор праздника</h2>
      <p>Выберите длительность аренды и нужное оформление.</p>
      <div className="calc-duration">
        <label htmlFor={durationId}>Длительность</label>
        <div className="duration-control">
          <button type="button" aria-label="Уменьшить длительность" disabled={hours === 1} onClick={() => setHours(value => value - 1)}>−</button>
          <select id={durationId} value={hours} onChange={event => setHours(Number(event.target.value))}>
            {hourOptions.map(hour => <option key={hour} value={hour}>{hour} ч</option>)}
          </select>
          <button type="button" aria-label="Увеличить длительность" disabled={hours === hourOptions.length} onClick={() => setHours(value => value + 1)}>+</button>
        </div>
      </div>
      <label className="calc-option">
        <input type="checkbox" checked={decorated} onChange={event => setDecorated(event.target.checked)} />
        <span><strong>Оформление зала</strong><small>Шары, свет, музыка и подарок имениннику</small></span>
      </label>
    </div>
    <div className="calculator-summary">
      <div className="birthday-total" aria-live="polite" aria-atomic="true">
        <span>Итого за {hours} ч <span className="total-package">{decorated ? 'с оформлением' : 'без оформления'}</span></span>
        <strong className={total === null ? 'total-text' : 'total-value'}>{total === null ? 'Цена по согласованию' : money(total)}</strong>
        {total === null && <p>Готовые пакеты с оформлением рассчитаны на 2 или 3 часа.</p>}
      </div>
      <CheckList items={included} />
      {total === null && <a className="summary-link" href={club.telegram} target="_blank" rel="noreferrer">Уточнить цену в Telegram <Icon name="diagonal" size={16} /></a>}
    </div>
  </section>;
}

export default function Birthday() {
  const { birthday: tariffs } = useLoaderData<SectionContent<'birthday'>>();
  return <div className="container page-body">
    <Meta title="Дни рождения | VR Club Bot" description="День рождения в игровом зале VR Club Bot. Фотогалерея и калькулятор аренды зала." />
    <Breadcrumb><span aria-current="page">Дни рождения</span></Breadcrumb>
    <div className="page-heading"><h1>День рождения в игровом клубе</h1><p>Отдельный зал с приставками, VR и местом для сладкого стола.</p></div>
    <BirthdayCalculator tariffs={tariffs} />
    <section className="package-breakdown" aria-labelledby="tariff-heading">
      <h2 id="tariff-heading">Тарифы зала</h2>
      <dl>
        <div><dt>Без оформления</dt><dd>{price(tariffs.plainHourly)} / ч</dd></div>
        <div><dt>С оформлением, 2 часа</dt><dd>{price(tariffs.decorated2h)}</dd></div>
        <div><dt>С оформлением, 3 часа</dt><dd>{price(tariffs.decorated3h)}</dd></div>
      </dl>
    </section>
    <section className="birthday-gallery" aria-labelledby="gallery-heading">
      <h2 id="gallery-heading">Фото из клуба</h2>
      <FamilyGallery />
    </section>
  </div>;
}
