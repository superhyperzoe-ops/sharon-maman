This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Favicon (Safari cache)

Safari can cache favicons aggressively. We version favicon URLs with
`?v=${FAVICON_VERSION}` (see `src/lib/site.ts`) and serve `/favicon.ico` via a
route with `Cache-Control: no-store` for debugging. If the icon still does not update:

- Safari: enable Develop menu → Develop → Empty Caches
- Remove site data for `sharonmaman-avocat.fr`
- Reopen Safari and load the site in a private window

### Safari test procedure

- Open `https://sharonmaman-avocat.fr/favicon.ico?v=...` and check for HTTP 200.
- Safari → Web Inspector → Network → reload with caches disabled.
- Filter for "favicon" and confirm a request to `/favicon.ico?v=...` (also test in Private).

### Reverting versioned URLs

If you want to remove query params, update `src/app/layout.tsx` to use plain
`/favicon.ico`, `/favicon-32x32.png`, `/favicon-16x16.png`, `/apple-touch-icon.png`
and remove `FAVICON_VERSION` from `src/lib/site.ts`.

## Gestion autonome des actualités

Voir [le guide d’installation et de livraison du CMS](studio/GUIDE.md). Les contenus historiques restent disponibles tant que `SANITY_ARTICLES_ENABLED` n’est pas activé dans Vercel.
