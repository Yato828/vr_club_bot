import { maximumRentalDays, timezone, toMinor, weekdays, type Product } from './club';

const dayMilliseconds = 86_400_000;
const dateInMinsk = new Intl.DateTimeFormat('en-GB', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' });
const rentalInputLabel = new Intl.DateTimeFormat('ru-BY', { timeZone: 'UTC', day: '2-digit', month: '2-digit', year: 'numeric' });
export const rentalDateLabel = new Intl.DateTimeFormat('ru-BY', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'long' });

export function rentalToday(now = new Date()) {
  const parts = Object.fromEntries(dateInMinsk.formatToParts(now).map(part => [part.type, part.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function defaultRentalPeriod(today: string) {
  const start = new Date(`${today}T00:00:00Z`);
  if (weekdays[start.getUTCDay()] === 'Monday') start.setUTCDate(start.getUTCDate() + 1);
  return {
    pickup: rentalInputLabel.format(start),
    returnDate: rentalInputLabel.format(start.getTime() + dayMilliseconds),
  };
}

function parseRentalDate(input: string) {
  const parts = /^(\d{2})\.?(\d{2})\.?(\d{4})$/.exec(input.trim());
  if (!parts) return null;
  const [, day, month, year] = parts;
  const isoDate = `${year}-${month}-${day}`;
  const date = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== isoDate) return null;
  return date;
}

export function normalizeRentalDateInput(input: string) {
  const date = parseRentalDate(input);
  return date ? rentalInputLabel.format(date) : input;
}

export function rentalQuote(product: Product, pickup: string, returnDate: string, today: string) {
  const start = parseRentalDate(pickup);
  if (!start) return { error: 'pickup-date' } as const;
  if (start.toISOString().slice(0, 10) < today) return { error: 'past' } as const;

  const end = parseRentalDate(returnDate);
  if (!end) return { error: 'return-date' } as const;

  const days = (end.getTime() - start.getTime()) / dayMilliseconds;
  if (days < 1) return { error: 'order' } as const;
  if (days > maximumRentalDays) return { error: 'limit' } as const;

  const startDay = weekdays[start.getUTCDay()];
  const endDay = weekdays[end.getUTCDay()];
  const regular = toMinor(product.firstDay) + (days - 1) * toMinor(product.nextDay);
  let total = regular;
  let offer: Product['promos'][number] | undefined;
  let pending = regular;

  for (const promo of product.promos) {
    const unrestrictedDays = !promo.start && !promo.end;
    const exactInterval = promo.start === startDay && promo.end === endDay;
    if (promo.days !== days || (!unrestrictedDays && !exactInterval)) continue;
    const amount = toMinor(promo.price);
    if (promo.status === 'confirm_days') pending = Math.min(pending, amount);
    else if (amount < total) {
      total = amount;
      offer = promo;
    }
  }

  return { start, end, days, regular, total, offer, pending: pending < total ? pending : null, monday: startDay === 'Monday' || endDay === 'Monday' };
}
