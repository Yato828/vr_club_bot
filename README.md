# VR Club Bot

Многостраничный сайт игрового клуба в Витебске. React, TypeScript, Vite и React Router. Справочные тарифы на посещение и прокат, а также калькулятор аренды зала для праздника.

## Запуск

Требуется Node.js 20.19+ или 22.12+.

```sh
npm install
npm run dev
```

Vite выведет локальный адрес в терминале. Для проверки производственной сборки:

```sh
npm run typecheck
npm run build
npm run preview -- --port 4817
```

Netlify собирает проект командой `npm run build`, обслуживает папку `dist` и передаёт прямые ссылки роутеру. Конфигурация хранится в [netlify.toml](netlify.toml).

Рабочий сайт опубликован на [Cloudflare Workers](https://vr-club-bot.revive-269ddb.workers.dev/). Для обновления выполните `npm run build` и `npx wrangler deploy` из авторизованного сеанса. [Конфигурация](wrangler.jsonc) публикует статические файлы из `dist` и поддерживает прямые ссылки на разделы.

## Архитектура

- [src/AppFrame.tsx](src/AppFrame.tsx) собирает общий каркас сайта. Окно связи используется в карточках оборудования и калькуляторе проката. Список каналов также доступен на странице контактов. Адреса клуба и мессенджеров хранятся в [data/club.json](data/club.json).
- [src/rental-pricing.ts](src/rental-pricing.ts) рассчитывает цену и скидку в копейках. Калькулятор передаёт копируемый расчёт в окно связи и открывает WhatsApp с черновиком сообщения.
- [worker/index.ts](worker/index.ts) обслуживает опубликованные данные и защищённые операции админ-панели. Схема данных общая для сайта, админки и Worker. [src/content-schema.ts](src/content-schema.ts)

## Текущая версия

На главной размещены приглашение в клуб и ассортимент. Боковое меню открывается кнопкой с тремя полосками. Оно ведёт к игровым зонам, каталогу игр, праздникам, прокату, карте с отзывами и контактам.

- Карточки оборудования и тарифы используют предметные фотографии из `public/brand-assets/`. Для замены плейсхолдера зала или праздничной галереи положите снимок в `public/` и передайте `photo={{ src: '/rooms/room.webp', alt: 'Общий план игрового зала' }}` в `MediaSlot` в [src/Home.tsx](src/Home.tsx) или [src/Birthday.tsx](src/Birthday.tsx).
- Каталог показывает квадратные обложки новинок и культовых хитов для выбранной платформы. Исходная подборка хранится в [data/games.json](data/games.json). Раздел игры можно поменять в админ-панели. У каждой игры есть `id`, `title`, `platforms` и путь к обложке `cover`. Коды платформ: `ps5`, `ps4`, `nintendo-switch`, `oculus-quest`.
- Тарифы, акции и игры обновляются через админ-панель. [data/club.json](data/club.json) и [data/games.json](data/games.json) содержат исходные данные. Для пакета с оформлением рассчитываются 2 и 3 часа. Остальные длительности показывают цену по согласованию.
- На странице `/map` загружается карта, а отзывы открываются по кнопке. Часы работы можно посмотреть в карточке клуба. Ссылка Google ведёт к поиску клуба по названию и адресу. [Карточка в Яндекс Картах](https://yandex.by/maps/org/vr_bot/121570350227/)

## Архив макетов

Архивное сравнение пяти компоновок находится на `/design-preview`. У каждого варианта есть главная и страница посещения. Состояние переключателей сохраняется в URL. [Пять главных экранов рядом](output/five-homepages.png).

| Направление | Главная | Экран «Поиграть» |
| --- | --- | --- |
| A «Обсерватория» | [1440 px](output/playwright/concept-a-home-1440.png) · [390 px](output/playwright/concept-a-home-390.png) | [1440 px](output/playwright/concept-a-play-1440.png) · [390 px](output/playwright/concept-a-play-390.png) |
| B «Афиша» | [1440 px](output/playwright/concept-b-home-1440.png) · [390 px](output/playwright/concept-b-home-390.png) | [1440 px](output/playwright/concept-b-play-1440.png) · [390 px](output/playwright/concept-b-play-390.png) |
| C «Каталог» | [1440 px](output/playwright/concept-c-home-1440.png) · [390 px](output/playwright/concept-c-home-390.png) | [1440 px](output/playwright/concept-c-play-1440.png) · [390 px](output/playwright/concept-c-play-390.png) |
| D «Путеводитель» | [1440 px](output/playwright/concept-d-home-1440.png) · [390 px](output/playwright/concept-d-home-390.png) | [1440 px](output/playwright/concept-d-play-1440.png) · [390 px](output/playwright/concept-d-play-390.png) |
| E «Пульт выбора» | [1440 px](output/playwright/concept-e-home-1440.png) · [390 px](output/playwright/concept-e-home-390.png) | [1440 px](output/playwright/concept-e-play-1440.png) · [390 px](output/playwright/concept-e-play-390.png) |

Маршруты рабочего сайта: `/`, `/play`, `/rental`, `/rental/ps5`, `/rental/ps4`, `/rental/nintendo-switch`, `/rental/oculus-quest`, `/birthday`, `/games`, `/map`, `/contacts` и экран 404. Карту можно раскрыть на странице `/map`. Макеты исключены из основной навигации и получают директиву `noindex`.

## Тарифы и изображения

[Данные клуба](data/club.json) задают тарифы и условия. Расчёт стоимости праздника и форматирование цен в BYN находятся в [src/club.ts](src/club.ts). Сценарии и визуальные решения описаны в [DESIGN.md](DESIGN.md). Статус цен и разрешений на фотографии указан в [QA.md](QA.md).

Клиентская сборка загружает локальные WebP и Manrope. Новые иллюстрации техники и запросы для их генерации перечислены в [IMAGEGEN.md](references/IMAGEGEN.md). Первичные материалы старого сайта хранятся в `references/originals/`.

## Админ-панель

Вход на `/admin` защищён паролем администратора. В тарифах можно менять цены посещения, проката, курьерской доставки, праздников и сертификатов. В акциях редактируются стоимость, срок, дни выдачи и возврата и описание скидки. В каталоге можно выбрать платформы и раздел, загрузить обложку, изменить или удалить игру. В разделе «Аккаунты проката» у каждой карточки свои обложки с подписями, цены и настройка видимости. Видимые карточки отображаются в `/rental#accounts` под оборудованием. Поиск и пагинация доступны в каталогах аккаунтов и игр.

Правки остаются черновиком в открытой вкладке до нажатия «Опубликовать». Публичные страницы получают последнюю версию из Cloudflare D1. При одновременном редактировании панель просит загрузить более свежую опубликованную версию перед сохранением. D1 сохраняет историю публикаций.

Точки роста каталогов, хранилища, публикаций и доступа описаны в [плане масштабирования админ-панели](spec/ADMIN_SCALING.md).

Для локального запуска укажите `ADMIN_PASSWORD` в файле `.dev.vars`, выполните `npm run build` и `npx wrangler d1 migrations apply CONTENT_DB --local`. Команда `npx wrangler dev --local-protocol https` запускает Worker и сайт. HTTPS нужен для проверки сессионной cookie. Рабочий пароль хранится в Cloudflare Worker Secrets. Для смены пароля используется `npx wrangler secret put ADMIN_PASSWORD`, после смены прежние сеансы не принимаются.

## Предпросмотр

[Снимки главной и бокового меню](output/sidebar) сделаны на настольном и мобильном экранах. Скрипт `npm run qa` относится к предыдущей версии.
