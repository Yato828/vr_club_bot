import { useState } from 'react';
import { maximumRentalDays, weekdays, type Slug } from '../club';
import type { RentalPromo, SiteContent } from '../content-schema';
import { PlatformMark } from '../ui';
import { MoneyField } from './Prices';

const names = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];

export function OffersEditor({ content, onChange }: { content: SiteContent; onChange: (next: SiteContent) => void }) {
  const [selected, setSelected] = useState<Slug>('ps5');
  const product = content.rental.find(item => item.slug === selected)!;

  function replaceOffers(promos: RentalPromo[]) {
    onChange({ ...content, rental: content.rental.map(item => item.slug === selected ? { ...item, promos } : item) });
  }

  function editOffer(id: string, patch: Partial<RentalPromo>) {
    replaceOffers(product.promos.map(promo => promo.id === id ? { ...promo, ...patch } : promo));
  }

  return <section className="admin-editor" aria-labelledby="admin-offers">
    <h2 id="admin-offers">Акции проката</h2>
    <p className="admin-muted">Укажите итоговую цену за весь срок и условия, которые увидит посетитель.</p>
    <div className="admin-switcher" role="group" aria-label="Платформа для акций">
      {content.rental.map(item => <button type="button" key={item.slug} aria-pressed={selected === item.slug} onClick={() => setSelected(item.slug)}><PlatformMark slug={item.slug} />{item.name}</button>)}
    </div>
    <div className="admin-offers" key={selected}>
      {product.promos.length === 0 && <p className="admin-muted">Для этой платформы пока нет акций.</p>}
      {product.promos.map((promo, index) => <fieldset className="admin-offer" key={promo.id}>
        <legend>Предложение {index + 1}</legend>
        <div className="admin-fields">
          <MoneyField label="Цена за весь срок" value={promo.price} onChange={price => editOffer(promo.id, { price })} />
          <label className="admin-field"><span>Суток</span><input type="number" inputMode="numeric" min={1} max={maximumRentalDays} value={Number.isFinite(promo.days) ? promo.days : ''} onChange={event => editOffer(promo.id, { days: event.target.valueAsNumber })} /></label>
          <label className="admin-field"><span>День выдачи</span><select value={promo.start ?? ''} onChange={event => editOffer(promo.id, { start: weekdays.find(day => day === event.target.value), status: undefined })}>
            <option value="">Без привязки</option>{weekdays.map((day, offset) => <option key={day} value={day}>{names[offset]}</option>)}
          </select></label>
          <label className="admin-field"><span>День возврата</span><select value={promo.end ?? ''} onChange={event => editOffer(promo.id, { end: weekdays.find(day => day === event.target.value), status: undefined })}>
            <option value="">Без привязки</option>{weekdays.map((day, offset) => <option key={day} value={day}>{names[offset]}</option>)}
          </select></label>
        </div>
        <div className="admin-offer-description">
          <label className="admin-field"><span>Описание скидки</span><input maxLength={240} value={promo.description ?? ''} placeholder="Например, три дня по цене двух" onChange={event => editOffer(promo.id, { description: event.target.value })} /></label>
          <button className="admin-action admin-delete" type="button" onClick={() => replaceOffers(product.promos.filter(item => item.id !== promo.id))}>Удалить акцию</button>
        </div>
      </fieldset>)}
      <button className="admin-action" type="button" disabled={product.promos.length >= 24} onClick={() => replaceOffers([...product.promos, { id: crypto.randomUUID(), price: Number.NaN, days: 3 }])}>Добавить акцию</button>
    </div>
  </section>;
}
