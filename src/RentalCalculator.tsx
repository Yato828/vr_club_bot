import { useId, useState } from 'react';
import { delivery, maximumRentalDays, money, promoInterval, toMinor, type Product } from './club';
import { ContactButton } from './ContactDialog';
import { defaultRentalDate, rentalDateLabel, rentalQuote, rentalToday, validRentalDuration } from './rental-pricing';
import { Icon } from './ui';

const receiptOptions = { pickup: 'Самовывоз', first: 'Первая доставка', repeat: 'Повторная доставка' } as const;
type Receipt = keyof typeof receiptOptions;
const draftDate = new Intl.DateTimeFormat('ru-BY', { timeZone: 'UTC', dateStyle: 'short' });

export function RentalCalculator({ products, deliveryMaximum }: { products: Product[]; deliveryMaximum: number }) {
  const headingId = useId();
  const today = rentalToday();
  const [selected, setSelected] = useState(products[0].slug);
  const [pickup, setPickup] = useState(() => defaultRentalDate(today));
  const [duration, setDuration] = useState('1');
  const [receipt, setReceipt] = useState<Receipt>('pickup');
  const product = products.find(item => item.slug === selected) ?? products[0];
  const days = Number(duration);
  const validDate = Boolean(pickup && pickup >= today);
  const validDuration = validRentalDuration(days);
  const quote = validDate ? rentalQuote(product, pickup, days) : null;
  const offerInterval = quote?.offer && promoInterval(quote.offer);
  const withDelivery = receipt !== 'pickup';
  const deliveryLimit = receipt === 'repeat' && deliveryMaximum > 0;
  const deliveryTotal = toMinor(receipt === 'first' ? delivery.first : receipt === 'repeat' ? deliveryMaximum : 0);
  const estimatedTotal = quote ? money(quote.total + deliveryTotal) : undefined;
  const draft = quote && estimatedTotal ? [
    `Здравствуйте! Хочу уточнить прокат ${product.name} на ${days} сут.`,
    `Получение ${draftDate.format(quote.start)}, возврат ${draftDate.format(quote.end)}.`,
    `${receiptOptions[receipt]}. По калькулятору ${deliveryLimit ? 'до ' : ''}${estimatedTotal}.`,
  ].join('\n') : undefined;

  return <section id="rental-estimate" className="rental-calculator" aria-labelledby={headingId}>
    <div className="calculator-options">
      <h2 id={headingId}>Калькулятор проката</h2>
      <p>Скидка зависит от даты получения и срока проката.</p>
      <div className="rental-calc-fields">
        {products.length > 1 && <label className="rental-calc-field rental-calc-field-wide">
          <span>Оборудование</span>
          <select value={product.slug} onChange={event => {
            const next = products.find(item => item.slug === event.target.value);
            if (next) setSelected(next.slug);
          }}>
            {products.map(item => <option key={item.slug} value={item.slug}>{item.name}</option>)}
          </select>
        </label>}
        <label className="rental-calc-field">
          <span>Дата получения</span>
          <input type="date" min={today} value={pickup} aria-invalid={!validDate} onChange={event => setPickup(event.target.value)} />
        </label>
        <label className="rental-calc-field">
          <span>Суток</span>
          <input type="number" inputMode="numeric" min={1} max={maximumRentalDays} step={1} value={duration} aria-invalid={!validDuration} onChange={event => setDuration(event.target.value)} />
        </label>
        <label className="rental-calc-field rental-calc-field-wide">
          <span>Способ получения</span>
          <select value={receipt} onChange={event => setReceipt(event.target.value as Receipt)}>
            {Object.entries(receiptOptions).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>
    </div>
    <div className="calculator-summary rental-calc-summary">
      <div className="rental-calc-result" aria-live="polite" aria-atomic="true">
        {quote ? <>
          <div className="rental-total">
            <span>{deliveryLimit ? 'Максимальная стоимость с доставкой' : `Итого за ${days} сут.`}</span>
            <strong>{estimatedTotal}</strong>
            <p>{rentalDateLabel.format(quote.start)} <Icon name="arrow" size={14} /> {rentalDateLabel.format(quote.end)}</p>
          </div>
          {(quote.offer || withDelivery) && <dl className="rental-calc-breakdown">
            <div><dt>{quote.offer ? 'Обычная стоимость проката' : 'Прокат'}</dt><dd>{money(quote.regular)}</dd></div>
            {quote.offer && <div><dt>Скидка по акции</dt><dd>−{money(quote.regular - quote.total)}</dd></div>}
            {withDelivery && <div><dt>Доставка</dt><dd>{deliveryTotal === 0 ? 'Бесплатно' : `${deliveryLimit ? 'до ' : ''}${money(deliveryTotal)}`}</dd></div>}
          </dl>}
          {quote.offer && <p className="rental-offer-applied"><Icon name="check" size={17} /><span>{quote.offer.description || 'Акция применена'}{offerInterval && ` · ${offerInterval}`}</span></p>}
          {quote.pending !== null && <p className="rental-calc-note">Возможная цена проката по акции {money(quote.pending)}. Дни действия уточняйте у администратора.</p>}
          {quote.monday && <p className="rental-calc-note">Прокат по понедельникам закрыт. Согласуйте получение и возврат с администратором.</p>}
        </> : <p className="rental-calc-note">{!validDate ? 'Выберите сегодняшнюю дату или позже.' : !validDuration ? `Укажите срок от 1 до ${maximumRentalDays} суток.` : 'Проверьте дату получения.'}</p>}
      </div>
      <ContactButton draft={draft} />
    </div>
  </section>;
}
