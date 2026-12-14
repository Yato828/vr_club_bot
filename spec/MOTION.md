# Motion
- Page transition: 160–240ms exit/enter or view-transition, subtle opacity + 6–12px translation. No blocking full-screen loader, no long exit delays. Maintain nav, focus and scroll; fast double navigation and history must work. Graceful fallback for unsupported browser.
- Hero only: staged headline and authentic image entrance 350–500ms max, no forced delay to CTA. No reveal hiding pricing until scroll; no infinite animation except optional subtle decorative light, off on mobile/reduced motion.
- Service link hover: image scale 1.02–1.04 within clipped frame, clear underline/active indicator. Button press 100–150ms. No cursor follower, magnetic button or scroll hijack.
- Price changes: 120–180ms subtle opacity, no spinning digits; aria-live polite for calculated total. Dialog slide/fade 180–220ms; immediate keyboard focus and Esc. Respect reduced motion (no transforms or animated page transitions); no autoplay audio.
- CSS transform/opacity preferred, no animation of expensive layout or large blur. Test performance on mobile. Lazy-load below-fold photos, reserve image ratio, optimize WebP/AVIF where rights permit, keep logo crisp.
