# Australian Tax Estimate Calculator

Static HTML/CSS/JS — no build step. Estimates Australian individual income tax from published ATO rates.

**Live:** [lachlanallison.github.io/tax-estimate-calculator](https://lachlanallison.github.io/tax-estimate-calculator/)

## Run locally

Open `index.html` in your browser (double-click or drag into a tab).

If something does not load or update, use a simple local server instead — some browsers restrict scripts on `file://` URLs.

## GitHub Pages

Repo → **Settings** → **Pages** → deploy branch `main`, folder **`/ (root)`**. `.nojekyll` is included.

## Rates & scope

Income year tables live in `js/rates.js` — check against the ATO when updating.

The on-page disclaimer applies: estimate only, simplified assumptions (taxable income, MLS/HELP income, no prior losses, etc.). Not tax advice.
