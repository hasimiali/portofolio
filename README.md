# Ali Hasyimi Assegaf — Portfolio

A bilingual (English / Indonesian) portfolio built with Next.js, React, TypeScript, and Tailwind CSS. Includes an interactive full-width underwater Three.js hero, project case studies, experience, awards, contact links, and a downloadable CV.

## Development

Requires Node.js 20.10 or later.

```sh
npm install
npm run illustration
npm run dev
```

Visit http://localhost:3000.

## Production

```sh
npm run build
```

The static website is generated in `out/`. Deploy that directory to any static host. The configuration targets a root-domain deployment; a GitHub Pages repository subpath needs a matching Next.js `basePath` and asset URL adjustments.

## Update content

- `app/content.ts`: bilingual copy, projects, and additional work.
- `app/page.tsx`: layout, experience, awards, and interactions.
- `app/globals.css`: responsive visual system.
- `app/underwater-hero.tsx`: bilingual scene UI, motion preferences, visibility tracking, and WebGL fallback.
- `app/underwater-scene.tsx`: procedural 3D workbench, equipment, swimming ROV, tether, particles, and lighting using React Three Fiber.
- `app/underwater.css`: full-section underwater theme and responsive overlay layout.
- `scripts/build-workbench.mjs`: custom isometric illustration, built using the actual Anatomy geometry kit.
- `Ali Hasyimi Assegaf-CV.pdf`: original CV, copied into `public/` by the illustration build.

Language preference is stored locally. Project dialogs support Escape, native focus trapping, and focus restoration. Motion respects reduced-motion preferences. Contact does not rely on a backend: email opens the visitor’s email client.

### Underwater interactions

Click open water to give the ROV a waypoint. Click the ROV (or **Inspect ROV**) to hold its position and open information. Click the monitor, signal instrument, or controller board to select Software, Intelligence, or Embedded; equivalent HTML buttons support keyboard access. Pause/resume and reset buttons are available. The scene uses gentle pointer parallax, allows normal touch scrolling, caps rendering resolution, and stops continuous rendering when paused, offscreen, or reduced motion is requested. Without WebGL2, the original Anatomy SVG serves as the fallback.

The ROV is an original illustrative model, not an exact reproduction of a competition robot. Scene telemetry describes interaction state, not real underwater measurements.

## Illustration attribution

The workbench uses [Anatomy](https://github.com/wheresryan22/anatomy), MIT licensed, © 2026 Ryan. The upstream source and license are retained in `vendor/anatomy/`. Project artwork is illustrative concept art, not actual product screenshots. All project claims are sourced from the supplied CV; no fabricated metrics or demo links are included.

Google Fonts supplies DM Sans, IBM Plex Mono, and Instrument Serif, with system fallbacks if unavailable.
