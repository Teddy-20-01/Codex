# Repository Guidelines

## Project Structure & Module Organization

`server.js` assembles the Express app and serves `public/`. API endpoints live in `routes/`; business logic is split across `lib/` (orders, inventory, pricing, tax, coupons, Khata ledger, reporting, invoices, dates, and JSON storage). `config.js` contains shop, tax, coupon, and inventory settings. `data/db.json` is the local application database. Browser assets are in `public/index.html`, `public/js/`, and `public/css/`. Architecture documentation is in `docs/`. There is no separate test directory in the repository.

## Build, Test, and Development Commands

- `npm install` installs the dependencies declared in `package.json`.
- `npm start` runs `node server.js`; the app listens on port 3000 unless `PORT` is set.
- `node server.js` starts the same server directly.
- `npm test` currently exits with “Error: no test specified”; no test framework or build step is configured.

## Coding Style & Naming Conventions

Follow the existing JavaScript style: two-space indentation, CommonJS `require`/`module.exports`, semicolon-terminated statements, and single-quoted strings. Use `camelCase` for functions and variables, descriptive filenames such as `inventory.js`, and Express routers in `routes/`. Keep route handlers focused on request handling and put reusable business rules in `lib/`. No formatter or linter is configured; match the surrounding file style.

## Testing Guidelines

There are no project tests or coverage requirements currently configured. For changes, manually exercise the affected UI or API path and inspect its persisted effects in a disposable/local database copy. Do not use real customer data for manual checks. Add automated tests when introducing a test framework, using names that describe the behavior being checked.

## Commit & Pull Request Guidelines

Git history was not available in the working environment, so no established commit convention could be confirmed. Use a short imperative commit subject (for example, `Fix order stock check`). Pull requests should explain the behavior change, note relevant routes/modules, include reproduction or verification steps, and add screenshots for visible UI changes. Call out any changes to the JSON data shape.

## Security & Data Handling

Do not commit real customer data, credentials, or production database contents. Keep secrets out of `config.js`; its current admin key is a development-time hard-coded value. Changes to `data/db.json` affect the whole local app state, so use a backup or disposable copy when validating write paths.
