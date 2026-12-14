import type { SiteContent } from './content-schema';

const fields = {
  visit: ['visit'],
  rental: ['rental', 'deliveryMaximum'],
  'rental-catalog': ['rental', 'deliveryMaximum', 'accounts'],
  birthday: ['birthday'],
  certificates: ['certificates'],
  accounts: ['accounts'],
  games: ['games'],
} as const satisfies Record<string, readonly (keyof SiteContent)[]>;

export type ContentSection = keyof typeof fields;
export type SectionContent<Section extends ContentSection> = Pick<SiteContent, typeof fields[Section][number]>;

export function isContentSection(value: string): value is ContentSection {
  return Object.hasOwn(fields, value);
}

export function selectContent<Section extends ContentSection>(content: SiteContent, section: Section): SectionContent<Section> {
  return Object.fromEntries(fields[section].map(field => [field, content[field]])) as SectionContent<Section>;
}
