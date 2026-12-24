# Floor −100

A lift that goes down as you scroll. Built with Vite, GSAP ScrollTrigger and Lenis. Everything on screen is drawn on a 2D canvas and all sound is generated in the browser, so there are no media files.

## Run it

    npm install
    npm run dev

## Where things are

| File | What it holds |
|---|---|
| `src/story.js` | The whole script: 100 floors, the opening, the ending, and which lift goes where |
| `src/kit.js` | The set kit: 17 colour schemes, 12 skies and about 90 props that build most floors |
| `src/scenes.js` | Four floors drawn by hand: −16, −47, −72 and −100 |
| `src/lift.js` | The seven lift designs, gates, floor indicators, film grain |
| `src/main.js` | Scroll timeline, automatic ride, floor directory, render loop |
| `src/sound.js` | Motor, drone, arrival bell, floor clunk |

## Change a floor

Each floor is one entry in `story.js`:

    ['Radio room', 'g', room('amber', { d: 7, w: 2 }), 'table 0 5; radio 0 5; chair -.9 5', 'Caption one.', 'Caption two.']

That is: name, mode, set, props, captions. Modes are `g` (look from inside the lift), `l` (step out for a moment) and `w` (walk through to a different lift). Each prop is `name x z`, in metres: x is right of centre, z is away from you.

If you move a `w` floor, change the matching `from` number in `rides`.

## Deploy

Import this repo in Vercel and keep the default settings. Vercel recognises Vite and rebuilds on every push to `main`.

## Embed

The page works inside an iframe. Give the frame these permissions, or the scripts and saved progress won't load:

    <iframe src="https://<address>/" sandbox="allow-scripts allow-same-origin allow-pointer-lock" allow="fullscreen"></iframe>

`npm run build:single` writes the whole piece to one HTML file in `dist-single/`.
