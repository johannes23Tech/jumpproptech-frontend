# Jump PropTech

Jump PropTech is the internal, mobile-first property-management PWA for JUMP Living's company-owned rental portfolio in South Africa. It is built with React, TypeScript, Vite, Tailwind CSS, and Lucide icons, and is deployed to Vercel.

The app opens on a white animated JUMP PROPTECH logo reveal and then routes straight to staff or tenant sign-in. The earlier public marketplace, onboarding, landlord/agency self-registration and subscription-paywall screens have been removed from the app and source tree.

## Run locally

```bash
npm install
npm run dev
npm run build
```

The local Vite server proxies `/api` to the Jump PropTech API. Production uses the configured API host. The default entry point is secure staff/tenant sign-in; signed-in tenants go to the tenant portal and staff go to the management dashboard. Unit QR links open the public application page at `/apply/:token`; these links are created by staff in the Units screen and are unrelated to the retired marketplace.

## App structure

- `src/App.tsx` — route table, including the public `/apply/:token` onboarding page and the protected `/manage` dashboard.
- `src/pages/Onboarding.tsx` — public, unit-scoped QR application form.
- `src/pages/Applications.tsx` — staff review and approval of onboarding applications.
- `src/pages/Units.tsx` — unit register, building selection, prepaid meter, archiving and QR generation/revocation.
- `src/theme.css` — shared luxury black-and-gold design tokens.
- `src/components/AnimatedAuthBackground.tsx` and `animated-auth-background.css` — reusable login/sign-up-only wave backdrop and motion.
- `public/icons/icon-512.png` — supplied Jump JL logo used in the intro, reveal, and account screens.
- `src/marketplace/*` has been removed; the retired marketplace is no longer part of the source tree.

## Design and content

The luxury black-and-gold palette lives in `src/theme.css`. The muted text token is slightly lighter than the original brief's value to preserve readable contrast on dark surfaces.

Login and sign-up share `src/components/AnimatedAuthBackground.tsx`. To use the supplied wave artwork, add or replace `public/login-bg.jpg`; until then, the component's CSS gold-wave treatment remains visible. Change `--auth-animation-duration` in `src/components/animated-auth-background.css` to adjust the 8-second drift, shimmer, and particle loop. The background respects `prefers-reduced-motion` and appears only on login/sign-up, not after authentication.

Google and Apple buttons are disabled because no identity providers are configured.

## Assumptions

- Initial market: Rustenburg, North West, South Africa.
- Currency: South African rand (ZAR); area: square metres.
- The product is an internal company system, not a public marketplace or landlord SaaS.
- Staff roles are defined in `src/config/roles.ts` and must match the backend permission matrix in `jumpproptech-backend/docs/PERMISSIONS.md`.
