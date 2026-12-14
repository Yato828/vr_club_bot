import { club, price } from './club';
import type { RentalAccount } from './content-schema';

export function AccountRental({ accounts }: { accounts: RentalAccount[] }) {
  return <section id="accounts" className="rental-accounts" aria-labelledby="rental-accounts-title">
    <div className="section-heading"><h2 id="rental-accounts-title">Аренда аккаунтов</h2></div>
    {accounts.length ? <div className="account-offers">
      {accounts.map(account => <article className="account-offer" key={account.id} aria-labelledby={`account-${account.id}`}>
        <div className="account-text">
          <h3 id={`account-${account.id}`}>{account.title}</h3>
          {account.description && <p>{account.description}</p>}
          {account.covers.length > 0 && <div className="account-covers">
            {account.covers.map(image => <figure key={image.id}>
              <div className="game-avatar"><img src={image.cover} alt="" width={480} height={480} loading="lazy" decoding="async" /></div>
              <figcaption>{image.label}</figcaption>
            </figure>)}
          </div>}
        </div>
        <dl className="account-price">
          <dt>Стоимость аренды</dt>
          <dd>{account.prices.length ? <ul className="published-price-list" role="list">{account.prices.map(option => <li key={option.id}><span>{option.label}</span> <strong>{price(option.price)}</strong></li>)}</ul> : 'Уточняется'}</dd>
        </dl>
      </article>)}
    </div> : <div className="account-offer">
      <p>Уточните у администратора, какие аккаунты доступны для проката.</p>
      <a className="button button-secondary" href={club.telegram} target="_blank" rel="noreferrer">Написать администратору</a>
    </div>}
  </section>;
}
