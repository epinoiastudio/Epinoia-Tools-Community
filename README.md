# Epinoia Tools Community

**Seven free, open-source browser tools for freelancers and small businesses.**

Create quotes, calculate prices, generate QR codes, edit images, build brand kits, plan projects and organise your work locally — without creating an account or configuring a backend.

[**Try the live demo (English)**](https://epinoia-tools-community.pages.dev/en/) · [Italiano](https://epinoia-tools-community.pages.dev/) · [Report a bug or suggest an improvement](https://github.com/epinoiastudio/Epinoia-Tools-Community/issues) · [Contribute](CONTRIBUTING.md) · [MIT license](LICENSE) · [Roadmap](ROADMAP.md) · [Changelog](CHANGELOG.md)

[![Epinoia Tools Community homepage in dark mode](docs/screenshots/homepage-370.png)](https://epinoia-tools-community.pages.dev/en/)

*Actual screenshot of the Community edition. Open the live demo to try all seven tools.*

## Why Community?

- **Local-first:** work content is processed in your browser, with explicit saving and export.
- **No account or API key:** open the demo and start using the tools.
- **Open source:** inspect the code, contribute improvements or build your own instance.
- **Bilingual:** English and Italian interface and locale-aware document exports.

This independent community edition is derived from Epinoia Tools v3.4.1 and is separate from the hosted commercial site.

## 3.7.0-community.2 · Hosted demo

The operator’s VAT number appears only on the official Community demo. Self-hosted copies keep their own identity.

## 3.7.0-community.1 · Explore the projects

The homepage links to the [Epidrop Mac beta](https://tools.epinoiastudio.it/en/apps/epidrop/) and includes a local Epimind walkthrough. The [main website](https://tools.epinoiastudio.it/en/) hosts the app download. Neither product is required for the seven tools. No document or local work is included in outgoing links or social previews.

The MIT license covers the Community source code. Epidrop and Epimind are separate products. Their branding, including the Cometa and Crescenti illustrations, belongs to Epinoia and is not licensed under MIT.

## 3.6.1-community.1 · Navigation

Mobile navigation now includes totals and PDF export. Theme and language controls are in the header. The tools menu is more compact, favourites no longer appear twice and secondary archive actions share one menu. A local script restores the theme before first paint.

## 3.6.0-community.1 · From quote to project
Turn a completed quote into an editable local plan. Each line becomes a phase. The total including discounts and tax is allocated proportionally, down to the cent. Dates start at today and can be edited. Check before replacing the current plan. No automatic save or remote transfer.

## 3.5.2-community.1 · Epimind
The eighth catalogue entry is a bilingual local walkthrough of [Epimind](https://epimind.epinoiastudio.it/?lang=en), a separate hosted service. Opening the service is optional and requires a ChatGPT account to use memory. No local work is transferred. The seven built-in tools still work independently. Epimind branding belongs to Epinoia and is not included in the MIT code license.

## What's new in 3.4.1-community.1

- Redesigned catalogue with original illustrations and a pausable animated tool stack.
- Local favourites and recent tools, with controls to clear them.
- Optional locally saved business profile, reusable in documents and brand kits.
- Improved document previews, interface motion and accessibility.
- Refreshed English copy and privacy information for the independent Community edition.

## What it includes

- Quotes and non-fiscal pro forma documents: five layouts, local PDF and JSON exports.
- Price and margin calculator with decimal arithmetic and scenario comparison.
- Static QR codes: PNG/SVG export and local decoding checks.
- Image Studio: resize, compress and convert supported images locally.
- Brand Studio: palettes, contrast checks, reusable design kits.
- Project Planner: milestones, budget, payments and exports.
- Local archive using IndexedDB, with explicit saving and import/export.

The interface is available in English and Italian. Language is selected automatically from browser preferences, and can be changed manually. PDF labels and number/date formatting follow the selected language. The project is intended to be useful and maintainable as open source, with no paid service required for development.

## Interface previews

The screenshots below show the published Community interface in dark mode, with no customer data.

| Pro forma invoice editor and live preview | Brand Studio and contrast checks |
| --- | --- |
| ![Pro forma invoice editor with an empty document preview](docs/screenshots/pro-forma.webp) | ![Brand Studio with brand settings, live preview and readability checks](docs/screenshots/brand-studio.webp) |

**Explore all seven tools from the navigation menu.**

![The Community navigation menu groups seven tools into documents, business, and design and web](docs/screenshots/tool-navigation.webp)

## Development

Use Node.js 22 (latest patched release within that major) and npm. Use the committed lockfile for reproducible installs.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm run build
npm run dev
```

Open the local address printed by Vite. The development server is bound to loopback by default. `npm run preview` serves the built application locally. This edition does not deploy automatically or advertise a production sitemap. Hosting is the operator's responsibility. The private hosted edition is not an upstream remote of this repository.

## Privacy and limitations

Work content is processed in the browser. Saving is explicit. IndexedDB, preferences, PDFs and exported JSON are not application-encrypted: do not treat them as a secure vault. Do not share real customer data in issues, screenshots or fixtures. A deployed site's operator may process technical request metadata. Quotes and pro forma documents are not tax invoices; confirm applicable requirements independently. Test actual PDFs, image outputs and QR scans before relying on them.

## Contributing and security

Real-world feedback is welcome. Try a tool with sample data, [report a bug or suggest an improvement](https://github.com/epinoiastudio/Epinoia-Tools-Community/issues/new/choose), and see the [roadmap](ROADMAP.md). Contributions to documentation, translations, accessibility and tests are welcome.

See [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) and [SECURITY.md](SECURITY.md). Use synthetic data for all examples and tests. Security issues should not be disclosed in public issues before coordinated remediation.

## License

Original source code and documentation are MIT licensed. See [LICENSE](LICENSE). Third-party software, fonts, and assets retain their respective licenses; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). The Epinoia name is used to identify the project; the license does not grant rights to the official Studio marks, logos or endorsement. The original hosted service is separate.
