# 3D Laptop Portfolio (Three.js)

A 3D scene: glowing laptop + RGB keyboard, your portfolio running on the screen,
camera flies in as you scroll. Floating red embers. Works with plain HTML/JS, no build step.

## Run
Three.js is bundled in `js/`, so no internet needed.
- Easiest: VS Code -> "Live Server", or run `npx serve .` / `python3 -m http.server` in this folder and open the URL.
- Double-clicking index.html works too, BUT custom photos (portrait / project images) are blocked by the
  browser on file:// - use a local server (or deploy) as soon as you add your own images.

## Customise (all in js/config.js)
- linkedin + github URLs (shown on the screen and as corner icons; set "" to hide)
- name, role, tagline, email, about text, toolkit, projects, certificates, skills, tools
- `portrait: "assets/me.png"` and project `img: "assets/p1.png"` (put files in /assets; cut-out PNG looks best)
- `accent`: glow colour (e.g. "#38bdf8" for blue). Keyboard colour: search `0x6a2dd8` / `col.setRGB` in js/main.js

## Deploy free
Drag the folder to app.netlify.com/drop (or GitHub Pages / Vercel).

## How it works (js/main.js)
1. Your sections are drawn on a 2D canvas, which is used as the laptop screen texture.
2. Scroll progress drives the camera path (`path` array): wide shot -> zoom on screen -> pull back.
3. Keyboard = instanced keycaps + animated purple underglow. Embers = additive Points.

## Resume download
The resume is `assets/Harshitha_Resume.pdf`. To update it, replace that file (keep the same name). Buttons: bottom menu, hero and contact section on the laptop screen.

## Talking photo (js/greeting.js)
Your photo says "Hello, I'm Harshitha. Welcome to my portfolio!" with lip-sync, blinking and head movement.
- Browsers only allow sound after a tap/click/key press. The site tries to speak on load; if the browser blocks it, the "Hear my greeting" button pulses and the greeting plays on the first tap.
- Change the sentence, speed, pitch or accent at the top of `js/greeting.js` (`SETTINGS`).
- The voice comes from the visitor's device, so it sounds best in Chrome/Edge (natural voices) and Safari.
