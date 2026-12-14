import { useId, useState } from 'react';
import { delivery, maximumRentalDays, money, promoInterval, toMinor, type Product } from './club';
import { ContactButton } from './ContactDialog';
import { defaultRentalPeriod, normalizeRentalDateInput, rentalDateLabel, rentalQuote, rentalToday } from './rental-pricing';
import { Icon } from './ui';

const receiptOptions = { pickup: 'Самовывоз', first: 'Первая доставка', repeat: 'Повторная доставка' } as const;
type Receipt = keyof typeof receiptOptions;
const draftDate = new Intl.DateTimeFormat('ru-BY', { timeZone: 'UTC', dateStyle: 'short' });
const dateErrors = {
  'pickup-date': 'Введите дату получения в формате ДД.ММ.ГГГГ.',
  past: 'Выберите сегодняшнюю дату получения или более позднюю.',
  'return-date': 'Введите дату возврата в формате ДД.ММ.ГГГГ.',
  order: 'Выберите дату возврата позже даты получения. Минимальный срок составляет одни сутки.',
  limit: `Укажите период до ${maximumRentalDays} суток.`,
};

export function RentalCalculator({ products, deliveryMaximum }: { products: Product[]; deliveryMaximum: number }) {
  const headingId = useId();
  const dateHintId = useId();
  const dateErrorId = useId();
  const today = rentalToday();
  const [selected, setSelected] = useState(products[0].slug);
  const [period, setPeriod] = useState(() => defaultRentalPeriod(today));
  const [receipt, setReceipt] = useState<Receipt>('pickup');
  const product = products.find(item => item.slug === selected) ?? products[0];
  const result = rentalQuote(product, period.pickup, period.returnDate, today);
  const error = result.error;
  const quote = error === undefined ? result : null;
  const invalidPickup = error === 'pickup-date' || error === 'past';
  const invalidReturn = Boolean(error) && !invalidPickup;
  const offerInterval = quote?.offer && promoInterval(quote.offer);
  const withDelivery = receipt !== 'pickup';
  const deliveryLimit = receipt === 'repeat' && deliveryMaximum > 0;
  const deliveryTotal = toMinor(receipt === 'first' ? delivery.first : receipt === 'repeat' ? deliveryMaximum : 0);
  const estimatedTotal = quote ? money(quote.total + deliveryTotal) : undefined;
  const draft = quote && estimatedTotal ? [
    `Здравствуйте! Хочу уточнить прокат ${product.name} на ${quote.days} сут.`,
    `Получение ${draftDate.format(quote.start)}, возврат ${draftDate.format(quote.end)}.`,
    `${receiptOptions[receipt]}. По калькулятору ${deliveryLimit ? 'до ' : ''}${estimatedTotal}.`,
  ].join('\n') : undefined;

  function setDate(field: keyof typeof period, value: string) {
    setPeriod(current => ({ ...current, [field]: value }));
  }

  return <section id="rental-estimate" className="rental-calculator" aria-labelledby={headingId}>
    <div className="calculator-options">
      <h2 id={headingId}>Калькулятор проката</h2>
      <p>Укажите даты получения и возврата. Калькулятор посчитает срок и учтёт подходящие акции.</p>
      <div className="rental-calc-fields">
        {products.length > 1 && <label className="rental-calc-field">
          <span>Оборудование</span>
          <select value={product.slug} onChange={event => {
            const next = products.find(item => item.slug === event.target.value);
            if (next) setSelected(next.slug);
          }}>
            {products.map(item => <option key={item.slug} value={item.slug}>{item.name}</option>)}
          </select>
        </label>}
        <fieldset className="rental-period" aria-describedby={dateHintId}>
          <legend>Период проката</legend>
          <label className="rental-calc-field">
            <span>С <span className="rental-period-role">· получение</span></span>
            <input type="text" inputMode="numeric" placeholder="ДД.ММ.ГГГГ" value={period.pickup}
              aria-invalid={invalidPickup} aria-describedby={invalidPickup ? dateErrorId : undefined}
              onChange={event => setDate('pickup', event.target.value)}
              onBlur={event => setDate('pickup', normalizeRentalDateInput(event.target.value))} />
          </label>
          <label className="rental-calc-field">
            <span>По <span className="rental-period-role">· возврат</span></span>
            <input type="text" inputMode="numeric" placeholder="ДД.ММ.ГГГГ" value={period.returnDate}
              aria-invalid={invalidReturn} aria-describedby={invalidReturn ? dateErrorId : undefined}
              onChange={event => setDate('returnDate', event.target.value)}
              onBlur={event => setDate('returnDate', normalizeRentalDateInput(event.target.value))} />
          </label>
          <p className="rental-period-hint" id={dateHintId}>Введите день, месяц и год. Точки можно пропустить.</p>
        </fieldset>
        <p className="rental-calc-note">Первые сутки заканчиваются через 24 часа после получения. Например, со вторника 15:00 до среды 15:00 проходят одни сутки.</p>
        <label className="rental-calc-field">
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
            <span>Итого за {quote.days} сут.</span>
            <strong>{estimatedTotal}</strong>
            <p>{rentalDateLabel.format(quote.start)} <Icon name="arrow" size={14} /> {rentalDateLabel.format(quote.end)}</p>
            {deliveryLimit && <p>Максимальная стоимость с доставкой</p>}
          </div>
          {(quote.offer || withDelivery) && <dl className="rental-calc-breakdown">
            <div><dt>{quote.offer ? 'Обычная стоимость проката' : 'Прокат'}</dt><dd>{money(quote.regular)}</dd></div>
            {quote.offer && <div><dt>Скидка по акции</dt><dd>−{money(quote.regular - quote.total)}</dd></div>}
            {withDelivery && <div><dt>Доставка</dt><dd>{deliveryTotal === 0 ? 'Бесплатно' : `${deliveryLimit ? 'до ' : ''}${money(deliveryTotal)}`}</dd></div>}
          </dl>}
          {quote.offer && <p className="rental-offer-applied"><Icon name="check" size={17} /><span>{quote.offer.description || 'Акция применена'}{offerInterval && ` · ${offerInterval}`}</span></p>}
          {quote.pending !== null && <p className="rental-calc-note">Возможная цена проката по акции {money(quote.pending)}. Дни действия уточняйте у администратора.</p>}
          {quote.monday && <p className="rental-calc-note">Прокат по понедельникам закрыт. Согласуйте получение и возврат с администратором.</p>}
        </> : error && <p className="rental-calc-note" id={dateErrorId}>{dateErrors[error]}</p>}
      </div>
      <ContactButton draft={draft} />
    </div>
  </section>;
}
