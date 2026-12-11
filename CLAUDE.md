# payload-plugin-structured-data — Claude Code Instructions

## Project overview

**Project:** `@lavinedev/payload-plugin-structured-data`
**Client:** None. Own product of Lavine Web & AI Solutions; public open-source npm plugin, not client work.
**Repo:** https://github.com/stevenlavine/payload-plugin-structured-data (public since 0.1.0, 2026-10-23)
**Description:** Payload CMS 3 plugin that outputs Schema.org JSON-LD (Organization, LocalBusiness, WebSite, Article, BlogPosting, Service, WebPage, FAQPage, BreadcrumbList, Event, ItemList, Product, ProductGroup), editable in the admin.

## Workspace links

- **Spec:** `D:\agent-os\docs\superpowers\specs\2026-10-07-payload-plugin-structured-data-design.md`
- **Plan:** `D:\agent-os\docs\superpowers\plans\2026-10-07-payload-plugin-structured-data.md`
- **SDD working files:** `D:\agent-os\.superpowers\sdd\2026-10-07-payload-plugin-structured-data\`

## Commands

```bash
pnpm test:int --run   # Vitest over src/**/*.spec.ts and dev/**/*.spec.ts (SQLite)
pnpm typecheck        # tsc --noEmit
pnpm lint             # eslint
pnpm build            # copyfiles + tsc types + swc into dist/
pnpm dev              # Next dev app in dev/
```

Rules data (Schema.org vocabulary subset, Google rules, checkers) lives in `dev/rules/`. Regenerate the Schema.org subset with `node dev/rules/generate-schemaorg.mjs`.

On Windows, `pnpm build` may need `SWC_NATIVE_BINDING_CACHE` pointing at a directory whose ancestors have no broad write ACLs (e.g. `C:\Users\steve\.swc-cache`).

## Global constraints

- Package name: `@lavinedev/payload-plugin-structured-data`. Branch `main`. Licence MIT, copyright Lavine Web & AI Solutions Ltd.
- Peer dependencies: `payload` `^3.82.1`, `next` `^15.0.0 || ^16.0.0`, `react` `^19.0.0`. `engines.node` `>=20.9.0`.
- Bad data never breaks the page: nothing in the render path throws. Skips produce warnings, logged only when `process.env.NODE_ENV !== 'production'`.
- Output is one `<script type="application/ld+json">` per call, holding `{ "@context": "https://schema.org", "@graph": [...] }`.
- Serialised JSON escapes every `<` as `\u003c` (six ASCII characters, not a literal `<`; verify bytes).
- Every URL in the output is absolute.
- Types: Organization, LocalBusiness, WebSite, Article, BlogPosting, Service, WebPage, FAQPage, BreadcrumbList, Event, ItemList, Product, ProductGroup.
- `@id` values: `<siteUrl>/#organization`, `<siteUrl>/#website`, `<pageUrl>#webpage` / `#article` / `#service` / `#faq` / `#breadcrumb`, plus `<pageUrl>#event`, `#event-<start>` (one per date), `<listUrl>#itemlist`, for shops `<pageUrl>#product` plus `<siteUrl>/#shipping` and `<siteUrl>/#returns` on the Organization, and for a provider Person `<siteUrl><profilePath>#<name-slug>` or `<siteUrl>/#person-<name-slug>`.
- UK English in README and admin labels.
- Single site only for now. Keep every settings read inside `getSettings` and every `siteUrl` use behind `ResolvedOptions.siteUrl` so multi-tenant (v2) can swap both.
- Dev/test database is SQLite. No Playwright e2e.
- No secrets in the repo.

## Shop types and files (0.4)

- Types in `src/types.ts`: `ShopOptions` (`currency`, `currencies`), `ProductOptions` (per-collection `product` mapping), `ReviewInput` / `ReviewsInput` (the `reviews` prop), `ShopSettings` (settings global shop group), `CurrencyInfo`.
- `src/build/products.ts` builds `Product` / `ProductGroup`; `productValues.ts` holds price, availability and condition readers; `shopNodes.ts` builds the Organization's `hasShippingService` and `hasMerchantReturnPolicy`.
- `src/currencies.ts` discovers currency decimals from the eCommerce plugin's `priceIn<CODE>` fields (plugin order matters) and falls back to Intl.
- `src/categoryBreadcrumbs.ts` is the exported helper for product category trails.
- `src/fields/shopFields.ts` adds the settings `shop` group only when the `shop` option is set. No `shop` option means no database change.
- Rules: one currency per page; made to order outputs `BackOrder` (Google rejects `MadeToOrder`); ratings are never computed; at most 10 reviews.
- Hand-check samples: `dev/rules/hand-checks/`. The dev app uses `@payloadcms/plugin-ecommerce` (dev dependency only).

## Publishing

Steve publishes with `pnpm publish`; never publish from an agent. Do not use `npm publish`: the top-level `exports`/`main`/`types` point at `src/*.ts` and only pnpm swaps in the `publishConfig` dist paths. `prepublishOnly` fails under npm on purpose.

On Windows, set `$env:SWC_NATIVE_BINDING_CACHE="C:\Users\steve\.swc-cache"` in PowerShell first, or the build fails.

## Things to avoid

- No `any`; use `unknown` and narrow.
- Do not commit `.env` files or secrets.
- Tests are authoritative; the plan's inline code has never been run.
