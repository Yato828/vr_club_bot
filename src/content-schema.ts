import { z } from 'zod';
import { maximumRentalDays, weekdays } from './club';

export const equipment = ['ps5', 'ps4', 'nintendo-switch', 'oculus-quest'] as const;
export const uploadedCover = /^\/api\/covers\/([a-f0-9]{64})\.webp$/;
export const catalogLimits = { accounts: 200, games: 500, accountCovers: 6 } as const;
export const maximumPublicationBytes = 600_000;

const slug = z.enum(equipment);
const weekday = z.enum(weekdays);
const amount = z.number().min(0).max(100_000).refine(value => Math.abs(value * 100 - Math.round(value * 100)) < 1e-7, 'Укажите цену с точностью до копейки.');
const id = z.string().regex(/^[a-z0-9-]{1,80}$/);
const name = z.string().trim().min(1).max(160);
const coverPath = z.string().regex(/^(?:\/brand-assets\/(?:games|accounts)\/[a-z0-9-]+|\/api\/covers\/[a-f0-9]{64})\.webp$/);

const promo = z.object({
  id,
  days: z.number().int().min(1).max(maximumRentalDays),
  price: amount,
  start: weekday.optional(),
  end: weekday.optional(),
  status: z.literal('confirm_days').optional(),
  description: z.string().trim().max(240).optional(),
  fixedPrice: z.boolean().optional(),
}).refine(value => Boolean(value.start) === Boolean(value.end), 'Укажите оба дня недели или оставьте оба поля пустыми.')
  .refine(({ start, end, days }) => !start || !end || (weekdays.indexOf(start) + days) % 7 === weekdays.indexOf(end), 'Дни недели не совпадают с длительностью проката.');

const uniqueIds = (rows: { id: string }[]) => new Set(rows.map(row => row.id)).size === rows.length;
const rental = z.object({ slug, name, firstDay: amount, nextDay: amount, promos: z.array(promo).max(24).refine(uniqueIds) });

const visit = z.union([
  z.object({ slug: z.enum(['ps5', 'ps4', 'nintendo-switch']), hour: amount }),
  z.object({ slug: z.literal('oculus-quest'), sessions: z.array(z.object({ minutes: z.number().int().min(1).max(360), price: amount })).min(1).max(12) }),
]);

const game = z.object({
  id, title: name, platforms: z.array(slug).min(1).max(4),
  cover: coverPath,
  group: z.enum(['new', 'hit']).optional(),
  releaseDate: z.iso.date().optional(),
  genre: z.string().optional(),
  coverSource: z.string().optional(),
});

const option = z.object({ id, label: name, price: amount });
const options = z.array(option).max(24).refine(uniqueIds);
const accountCover = z.object({ id, label: name, cover: coverPath });
export const rentalAccountSchema = z.object({
  id, title: name, description: z.string().trim().max(600),
  visible: z.boolean(), prices: options, covers: z.array(accountCover).max(catalogLimits.accountCovers).refine(uniqueIds),
});
const completeEquipment = (rows: { slug: string }[]) => equipment.every(value => rows.filter(row => row.slug === value).length === 1);

export const siteContentSchema = z.object({
  schemaVersion: z.literal(3),
  rental: z.array(rental).length(equipment.length).refine(completeEquipment),
  visit: z.array(visit).length(equipment.length).refine(completeEquipment),
  birthday: z.object({ plainHourly: amount, decorated2h: amount, decorated3h: amount }),
  deliveryMaximum: amount,
  certificates: z.object({
    prices: options,
    validity: z.string().trim().max(300),
    redemption: z.string().trim().max(300),
  }),
  accounts: z.array(rentalAccountSchema).max(catalogLimits.accounts).refine(uniqueIds),
  games: z.array(game).max(catalogLimits.games).refine(uniqueIds),
});

export type SiteContent = z.infer<typeof siteContentSchema>;
export type CatalogGame = z.infer<typeof game>;
export type RentalPromo = z.infer<typeof promo>;
export type RentalAccount = z.infer<typeof rentalAccountSchema>;
export type PriceOption = z.infer<typeof option>;
export type ContentSnapshot = { revision: number; updatedAt: string | null; content: SiteContent };

export const publicationSchema = z.object({ revision: z.number().int().nonnegative().max(2_000_000_000), content: siteContentSchema });
