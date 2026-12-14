import { useState } from 'react';
import { products } from '../club';
import type { PriceOption, SiteContent } from '../content-schema';
import { PlatformMark } from '../ui';

export function MoneyField({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  const [text, setText] = useState(() => Number.isFinite(value) ? String(value).replace('.', ',') : '');
  return <label className="admin-field">
    <span>{label}</span>
    <span className="admin-money">
      <input inputMode="decimal" value={text} maxLength={9} aria-invalid={!Number.isFinite(value) || value > 100_000} onChange={event => {
        const next = event.target.value;
        setText(next);
        onChange(/^\d{1,6}(?:[.,]\d{1,2})?$/.test(next) ? Number(next.replace(',', '.')) : Number.NaN);
      }} />
      <span aria-hidden="true">BYN</span>
    </span>
  </label>;
}

const categories = [
  ['visit', 'Игры в клубе'], ['rental', 'Прокат'], ['birthday', 'Дни рождения'], ['certificates', 'Сертификаты'],
] as const;

type Category = typeof categories[number][0];
export function PriceOptions({ rows, placeholder, onChange }: { rows: PriceOption[]; placeholder: string; onChange: (rows: PriceOption[]) => void }) {
  function update(id: string, patch: Partial<PriceOption>) {
    onChange(rows.map(row => row.id === id ? { ...row, ...patch } : row));
  }

  return <div className="admin-price-options">
    {rows.length === 0 && <p className="admin-muted">Цены ещё не добавлены.</p>}
    {rows.map(row => <div className="admin-option" key={row.id}>
      <label className="admin-field"><span>Название тарифа</span><input value={row.label} placeholder={placeholder} maxLength={160} onChange={event => update(row.id, { label: event.target.value })} /></label>
      <MoneyField label="Цена" value={row.price} onChange={price => update(row.id, { price })} />
      <button className="admin-action admin-delete" type="button" onClick={() => onChange(rows.filter(item => item.id !== row.id))}>Удалить</button>
    </div>)}
    <button className="admin-action" type="button" disabled={rows.length >= 24} onClick={() => onChange([...rows, { id: crypto.randomUUID(), label: '', price: Number.NaN }])}>Добавить тариф</button>
  </div>;
}

export function PricesEditor({ content, onChange }: { content: SiteContent; onChange: (next: SiteContent) => void }) {
  const [category, setCategory] = useState<Category>('visit');
  const { rental, visit, birthday, certificates, deliveryMaximum } = content;

  function updateVisit(index: number, rate: SiteContent['visit'][number]) {
    onChange({ ...content, visit: visit.map((current, position) => position === index ? rate : current) });
  }
  function updateRental(slug: string, patch: { firstDay?: number; nextDay?: number }) {
    onChange({ ...content, rental: rental.map(product => product.slug === slug ? { ...product, ...patch } : product) });
  }

  return <section className="admin-editor" aria-labelledby="admin-prices">
    <h2 id="admin-prices">Тарифы</h2>
    <div className="admin-switcher" role="group" aria-label="Категория тарифов">
      {categories.map(([key, label]) => <button type="button" key={key} aria-pressed={category === key} onClick={() => setCategory(key)}>{label}</button>)}
    </div>

    {category === 'visit' && <div className="admin-ledger" key="visit">
      {visit.map((rate, index) => <div className="admin-ledger-row" key={rate.slug}>
        <h3><PlatformMark slug={rate.slug} />{products.find(product => product.slug === rate.slug)?.name}</h3>
        <div className="admin-fields">
          {'hour' in rate ? <MoneyField label="За час" value={rate.hour} onChange={hour => updateVisit(index, { ...rate, hour })} />
            : rate.sessions.map((session, position) => <MoneyField label={`За ${session.minutes} мин`} key={session.minutes} value={session.price} onChange={price => updateVisit(index, { ...rate, sessions: rate.sessions.map((item, offset) => offset === position ? { ...item, price } : item) })} />)}
        </div>
      </div>)}
    </div>}

    {category === 'rental' && <div className="admin-ledger" key="rental">
      {rental.map(product => <div className="admin-ledger-row" key={product.slug}>
        <h3><PlatformMark slug={product.slug} />{product.name}</h3>
        <div className="admin-fields">
          <MoneyField label="Первые сутки" value={product.firstDay} onChange={firstDay => updateRental(product.slug, { firstDay })} />
          <MoneyField label="Следующие сутки" value={product.nextDay} onChange={nextDay => updateRental(product.slug, { nextDay })} />
        </div>
      </div>)}
      <div className="admin-ledger-row">
        <h3>Курьерская доставка</h3>
        <MoneyField label="Максимальная стоимость" value={deliveryMaximum} onChange={maximum => onChange({ ...content, deliveryMaximum: maximum })} />
      </div>
    </div>}

    {category === 'birthday' && <div className="admin-content-block admin-fields" key="birthday">
      <MoneyField label="Час без оформления" value={birthday.plainHourly} onChange={plainHourly => onChange({ ...content, birthday: { ...birthday, plainHourly } })} />
      <MoneyField label="С оформлением, 2 часа" value={birthday.decorated2h} onChange={decorated2h => onChange({ ...content, birthday: { ...birthday, decorated2h } })} />
      <MoneyField label="С оформлением, 3 часа" value={birthday.decorated3h} onChange={decorated3h => onChange({ ...content, birthday: { ...birthday, decorated3h } })} />
    </div>}

    {category === 'certificates' && <div className="admin-content-block" key="certificates">
      <PriceOptions rows={certificates.prices} placeholder="Например, сертификат на 1 час" onChange={prices => onChange({ ...content, certificates: { ...certificates, prices } })} />
      <div className="admin-fields admin-certificate-terms">
        <label className="admin-field"><span>Срок действия</span><input maxLength={300} value={certificates.validity} onChange={event => onChange({ ...content, certificates: { ...certificates, validity: event.target.value } })} /></label>
        <label className="admin-field"><span>Как получить и использовать</span><textarea maxLength={300} rows={2} value={certificates.redemption} onChange={event => onChange({ ...content, certificates: { ...certificates, redemption: event.target.value } })} /></label>
      </div>
    </div>}

  </section>;
}
