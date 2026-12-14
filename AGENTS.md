# Repo instructions — VR Club Bot
- Published tariffs, promotions, and the game selection come from the latest Cloudflare D1 revision. `data/club.json`, `data/games.json`, and `spec/PRICING.md` supply the initial content and business rules. Explicit new client data wins over old site. Never silently infer unknown commercial terms.
- Read `spec/UX.md`, `spec/DESIGN.md`, `spec/MOTION.md`, `spec/QA.md` before coding. Use local skills `$vrclub-art-direction` and `$vrclub-frontend-qa`. See `references/SKILLS.md` for optional external skills.
- Keep the Russian multipage visitor site free of payments, visitor accounts, and fake bookings. The protected content editor uses Cloudflare Workers and D1 for owner-authorized publishing. No destructive changes or deployment without authorization.
- Keep brand logo unchanged. New layout, copy, interactions and page hierarchy. No old site source reuse. No invented photos, prices, ratings, game catalogs, capacity or claims.
- All visible controls work; no dead CTA, fake success, hover-only access, fake stock counters. Use accessible semantics, real routing and reduced-motion support.
- Maintain one shared typed pricing model, explicit unknown values, integer minor-unit arithmetic. Preserve original promo wording for verification. No automatic stacking.
- Before final: production build + browser visual and functional QA when available. Document failures, missing assets and pending business confirmation.
