# VR Club Bot

Статический сайт игрового клуба VR Club Bot.

## Структура

```text
.
├── index.html
├── assets/
│   └── images/
│       ├── brand/
│       ├── platforms/
│       └── rent/
├── scripts/
│   ├── config.js
│   ├── starfield.js
│   └── booking.js
└── styles/
    ├── main.css
    ├── base.css
    ├── components.css
    ├── animations.css
    └── responsive.css
```

## Где что менять

- Контакты и текст страницы: `index.html`
- Email для заявок: `scripts/config.js`
- Логика формы бронирования: `scripts/booking.js`
- Анимированный звёздный фон: `scripts/starfield.js`
- Основной внешний вид: `styles/components.css`
- Адаптация под телефоны: `styles/responsive.css`

## Публикация бесплатно

### Netlify

1. Загрузите проект в GitHub.
2. В Netlify выберите **Add new site** -> **Import an existing project**.
3. Build command оставьте пустым.
4. Publish directory: `.`

### Vercel

1. Загрузите проект в GitHub.
2. В Vercel выберите **Add New Project**.
3. Framework preset: **Other**.
4. Build command оставьте пустым.
5. Output directory: `.`

### GitHub Pages

1. Загрузите проект в GitHub.
2. Откройте **Settings** -> **Pages**.
3. Source: **Deploy from a branch**.
4. Branch: `main`, folder: `/root`.
