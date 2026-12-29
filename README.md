# PaseoWork Website

Vite, React and TypeScript. The production build pre-renders English and Simplified Chinese versions of the home, Code, Mobile and getting started pages. All fonts, the illustration and sample screenshots are served locally. The browser demo is an isolated simulation with no host connection.

## Local development

Use Node.js 24 and npm. Run these commands from this folder.

```sh
npm ci
npm run dev
```

Edit the routes, external links and metadata in `src/pages.ts`. Page content and navigation live in `src/App.tsx`. The interactive terminal is in `src/TerminalDemo.tsx`. The Fieldnotes transcript in `src/components/DeviceShowcase.tsx` is a simulated example accompanying real Android screenshots. The site opens in Graphite unless the reader has selected Daylight. The footer contains the language and theme controls. The theme variables in `src/design/tokens.css` and the material styles in `src/design/glass.css` work without JavaScript. After hydration, `src/components/GlassLayer.tsx` uses [liquid-glass-react](https://github.com/rdev/liquid-glass-react) for the segmented controls in the project galleries and device preview. Reduced motion, reduced transparency and forced colors keep the CSS fallback. No external image service runs in the client. Run `npm run art` to regenerate the four responsive character landscapes. The script uses Playwright and Sharp offline. The browser loads a WebP image without recomputing the terrain.

## Production and tests

```sh
npm run build
npm test
npm run preview
```

Playwright uses local Chrome by default. For a machine without Chrome, install Chromium with `npx playwright install chromium` and set `PW_CHANNEL=chromium` in the test environment. Tests use a preview server on port 4173.

## Deployment

The Vercel project `paseowork` tracks [PaseoWork/paseowork-website](https://github.com/PaseoWork/paseowork-website). Pushes to `main` trigger a production deployment to [paseo.kevinzonda.com](https://paseo.kevinzonda.com/). Check the Vercel status on the GitHub commit to see the deployment result.

Vercel builds the site from the repository root. The root `vercel.json` runs `npm ci` and `npm run build`, then publishes `dist/`. It also configures trailing slashes, redirects from the previous Mobile URLs and long-lived caching for hashed assets.

The target hostname is `paseo.kevinzonda.com`. Keep DNS on Cloudflare and use the CNAME target supplied by the Vercel project. To change the hostname, update both `src/pages.ts` and `public/robots.txt`. No runtime server, API keys or GitHub tokens are needed.

## Product materials

- The character landscape is drawn by `scripts/ridge.mjs`. The previous mountain lake photograph archived as `mist*.webp` is [Fabrizio Conti on Unsplash](https://unsplash.com/photos/iazY5hwAmUY) ([Unsplash License](https://unsplash.com/license)).

- Paseo Code screenshots are from the sample sessions in `PaseoTUI/docs/screenshots`. The public repository is [KevinZonda/paseo-code](https://github.com/KevinZonda/paseo-code).
- Paseo Mobile screenshots and icon come from the [Android project's docs directory](https://github.com/PaseoWork/PaseoNative-Android/tree/main/docs). Both the Mobile page and the pairing guide link to the [latest GitHub release](https://github.com/PaseoWork/PaseoNative-Android/releases/latest) for the APK and checksum.
- The generated `dist/notices.txt` includes licenses for the bundled libraries and fonts.
