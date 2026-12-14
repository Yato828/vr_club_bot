import clubData from '../data/club.json';
import gameData from '../data/games.json';
import type { CatalogGame, PriceOption, RentalAccount, SiteContent } from './content-schema';
import { selectContent, type ContentSection, type SectionContent } from './content-sections';
import type { Product, VisitRate } from './club';

export const defaultAccount: RentalAccount = {
  id: 'ufc-6', title: 'Подписка EA Play / UFC 6', description: '', visible: true, prices: [],
  covers: [
    { id: 'ea-play', label: 'Подписка EA Play', cover: '/brand-assets/accounts/ea-play.webp' },
    { id: 'ufc-6', label: 'UFC 6', cover: '/brand-assets/accounts/ufc-6.webp' },
  ],
};

export const initialContent: SiteContent = {
  schemaVersion: 3,
  rental: (clubData.rental as Product[]).map(product => ({
    ...product,
    promos: product.promos.map((promo, index) => ({ ...promo, id: `${product.slug}-${index + 1}` })),
  })),
  visit: clubData.play.rates as VisitRate[],
  birthday: {
    plainHourly: clubData.birthday.plain.hour,
    decorated2h: clubData.birthday.decorated['2h'],
    decorated3h: clubData.birthday.decorated['3h'],
  },
  deliveryMaximum: clubData.delivery.maximum,
  certificates: { prices: [], validity: '', redemption: '' },
  accounts: [defaultAccount],
  games: gameData.games as CatalogGame[],
};

export function gameGroup(game: CatalogGame) {
  return game.group ?? (game.releaseDate ? 'new' : 'hit');
}

type PreviousAccount = Omit<RentalAccount, 'covers'>;
type ContentBase = Omit<SiteContent, 'schemaVersion' | 'accounts'>;
type LegacyContent = ContentBase & { accountPrices: PriceOption[] };
type PreviousContent = ContentBase & { schemaVersion: 2; accounts: PreviousAccount[] };

export function upgradeSiteContent(stored: SiteContent | LegacyContent | PreviousContent): SiteContent {
  if (!('schemaVersion' in stored)) {
    const { accountPrices, ...content } = stored;
    return { ...content, schemaVersion: 3, accounts: [{ ...defaultAccount, prices: accountPrices }] };
  }
  if (stored.schemaVersion === 3) return stored;
  return { ...stored, schemaVersion: 3, accounts: stored.accounts.map(account => {
    if (account.id !== defaultAccount.id) return { ...account, covers: [] };
    return {
      ...account,
      title: account.title === 'EA SPORTS UFC 6' ? defaultAccount.title : account.title,
      description: account.description === 'На этом же аккаунте есть подписка EA Play' ? defaultAccount.description : account.description,
      covers: defaultAccount.covers,
    };
  }) };
}

export function siteContentLoader<Section extends ContentSection>(section: Section, unavailable?: (previous: SectionContent<Section>) => SectionContent<Section>) {
  let lastContent = selectContent(initialContent, section);
  return async (): Promise<SectionContent<Section>> => {
    if (import.meta.env.DEV) return lastContent;
    try {
      const response = await fetch(`/api/content/${section}`, { signal: AbortSignal.timeout(4500) });
      if (response.ok && response.headers.get('content-type')?.includes('application/json')) {
        const snapshot: { content: SectionContent<Section> } = await response.json();
        lastContent = snapshot.content;
        return lastContent;
      }
    } catch {
      // Keep the last section loaded if the content endpoint is unavailable.
    }
    return unavailable?.(lastContent) ?? lastContent;
  };
}
