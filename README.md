# Hamza Tanveer — 3D portfolio (Tanveer Gulch)

A frontend-only, Red-Dead-flavoured portfolio: saddle up and ride a horse through a sunset desert town.
Every building is a section of the résumé. Built with React, Three.js (React Three Fiber) and Rapier physics.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve the production build
```

Live: **https://ht-eml.github.io/hamza-tanveer-portfolio/**

Hosted on GitHub Pages from the `gh-pages` branch. To ship a new version:

```bash
npm run deploy
```

That builds with `BASE_PATH=/hamza-tanveer-portfolio/` and force-pushes `dist/` to `gh-pages`. To host at a domain root instead, build without `BASE_PATH`. There is no backend — `dist/` is plain static files.

## Controls

| Key | Action |
| --- | --- |
| W A S D / arrows | ride |
| Shift | gallop |
| Space | jump |
| E / Enter | reopen the current place |
| R | back to the trailhead |
| M | mute |
| Esc | close panel |

On phones a joystick plus Gallop / Jump buttons appear. The 🗺 Places menu teleports anywhere. 📜 Plain switches to a normal scrollable page.

## Where things are

| Place | Section |
| --- | --- |
| Saloon | About me |
| Sheriff's office | Experience |
| Bank | Awards & certificates |
| School house | Education |
| Telegraph office | Contact |
| Wanted board | Projects (one poster each) |
| Shootin' range | Skills (ride through the bottles) |
| Campfire | Recommendations |

## Editing content

All text, links, jobs, projects, skills and awards live in **`src/data/profile.ts`**. Change that file and nothing else.

- `profile.photo` → `public/img/hamza.jpg`
- Project screenshots → `public/img/projects/`
- Experience dates were partly inferred from public profiles — double-check `experience[].period`.

## Code map

```
src/
  App.tsx              Canvas + overlays
  store.ts             zustand state, input, teleport targets
  audio.ts             synthesised hoofbeats / wind / clinks (no audio files)
  data/profile.ts      ALL CONTENT
  three/
    Experience.tsx     lights, fog, scene composition
    Sky.tsx            gradient sky shader, sun, clouds
    Ground.tsx         desert terrain (vertex colours + trails), trimesh collider
    Rider.tsx          horse + cowboy, controls, gallop animation, dust, hoof sounds
    FollowCamera.tsx   third-person camera with wall avoidance
    Building.tsx       false-front western storefront + zone trigger
    props.tsx          cacti, rocks, barrels, bottles, tumbleweeds, campfire, signs…
    World.tsx          town layout
  ui/
    Intro.tsx HUD.tsx Panel.tsx Plain.tsx Joystick.tsx styles.css
```

Everything in the scene is procedural geometry — no 3D model files, no textures beyond the photo and screenshots.

## License

MIT © Hamza Tanveer
