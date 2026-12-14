import { maximumRentalDays, timezone, toMinor, weekdays, type Product } from './club';

const dayMilliseconds = 86_400_000;
const dateInMinsk = new Intl.DateTimeFormat('en-GB', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' });
export const rentalDateLabel = new Intl.DateTimeFormat('ru-BY', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'long' });

export function rentalToday(now = new Date()) {
  const parts = Object.fromEntries(dateInMinsk.formatToParts(now).map(part => [part.type, part.value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function defaultRentalDate(today: string) {
  const date = new Date(`${today}T00:00:00Z`);
  if (weekdays[date.getUTCDay()] !== 'Monday') return today;
  return new Date(date.getTime() + dayMilliseconds).toISOString().slice(0, 10);
}

export function validRentalDuration(days: number) {
  return Number.isInteger(days) && days >= 1 && days <= maximumRentalDays;
}

export function rentalQuote(product: Product, pickup: string, days: number) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(pickup) || !validRentalDuration(days)) return null;
  const start = new Date(`${pickup}T00:00:00Z`);
  if (Number.isNaN(start.getTime()) || start.toISOString().slice(0, 10) !== pickup) return null;

  const end = new Date(start.getTime() + days * dayMilliseconds);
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

  return { start, end, regular, total, offer, pending: pending < total ? pending : null, monday: startDay === 'Monday' || endDay === 'Monday' };
}
