import data from '../data/club.json';
import type { SiteContent } from './content-schema';

export type Slug = 'ps5' | 'ps4' | 'nintendo-switch' | 'oculus-quest';
export const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;
export const maximumRentalDays = 365;
type Weekday = typeof weekdays[number];

interface Promo {
  days: number;
  price: number;
  start?: Weekday;
  end?: Weekday;
  status?: 'confirm_days';
  description?: string;
  fixedPrice?: boolean;
}

export interface Product {
  slug: Slug;
  name: string;
  firstDay: number;
  nextDay: number;
  promos: Promo[];
}

export type VisitRate =
  | { slug: Exclude<Slug, 'oculus-quest'>; hour: number; sessions?: never }
  | { slug: 'oculus-quest'; sessions: { minutes: number; price: number }[]; hour?: never };

export const { club, delivery, rentalTerms, rentalDescriptions, playstationKit, birthday, timezone } = data;
export const clubEntrance = 'Вход со двора, первый этаж';
export const products = data.rental as Product[];
export const visitRates = data.play.rates as VisitRate[];
const organization = 'https://yandex.by/maps/org/vr_bot/121570350227/';
export const contactMap = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${club.name}, ${club.address}`)}`;
export const yandex = {
  place: organization,
  directions: 'https://yandex.by/maps/?rtext=~55.194744%2C30.192973&mode=routes',
  embed: 'https://yandex.ru/map-widget/v1/?ol=biz&oid=121570350227&z=16&lang=ru_RU',
  reviews: `${organization}reviews/`,
  reviewsEmbed: 'https://yandex.ru/maps-reviews-widget/121570350227?comments',
};

export const platform: Record<Slug, { image: string; short: string; kind: string }> = {
  ps5: { image: 'ps5', short: 'PS5', kind: 'Игровая приставка' },
  ps4: { image: 'ps4', short: 'PS4', kind: 'Игровая приставка' },
  'nintendo-switch': { image: 'switch', short: 'Switch', kind: 'Игровая приставка' },
  'oculus-quest': { image: 'oculus', short: 'VR', kind: 'Виртуальная реальность' },
};

const formatter = new Intl.NumberFormat(data.locale, { maximumFractionDigits: 2 });
const weekdayNames: Record<Weekday, { from: string; to: string }> = {
  Sunday: { from: 'с воскресенья', to: 'воскресенье' },
  Monday: { from: 'с понедельника', to: 'понедельник' },
  Tuesday: { from: 'со вторника', to: 'вторник' },
  Wednesday: { from: 'со среды', to: 'среду' },
  Thursday: { from: 'с четверга', to: 'четверг' },
  Friday: { from: 'с пятницы', to: 'пятницу' },
  Saturday: { from: 'с субботы', to: 'субботу' },
};

export const toMinor = (byn: number) => Math.round(byn * 100);
export const money = (minor: number) => `${formatter.format(minor / 100)}\u00a0BYN`;
export const price = (byn: number) => money(toMinor(byn));

export function promoInterval(promo: Promo) {
  if (!promo.start || !promo.end) return undefined;
  return `${weekdayNames[promo.start].from} по ${weekdayNames[promo.end].to}`;
}

export function birthdayEstimate(tariffs: SiteContent['birthday'], decorated: boolean, hours: number) {
  if (!decorated) return toMinor(tariffs.plainHourly) * hours;
  if (hours === 2) return toMinor(tariffs.decorated2h);
  if (hours === 3) return toMinor(tariffs.decorated3h);
  return null;
}
