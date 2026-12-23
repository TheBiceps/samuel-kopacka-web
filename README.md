# Samuel Kopačka, portfolio

A one page website. Plain HTML, CSS and JavaScript, with nothing to install or build. Edit a file, save, refresh.

## Where things are

| What you want to change | File |
| --- | --- |
| Selected work, archive, reel, contact form address | `content.js` |
| Headings, sentences, Retronaut credits | `index.html` |
| Colours, fonts, spacing | `style.css` |
| Animations | `main.js` |
| Photos and video | `photos/`, `video/` |

## Common changes

**Swap a photo.** Put the new file in `photos/work/` and change its line in `content.js`: `src`, `w` and `h` (pixel size), `title`, `info`, `alt`. Set `wall` to a colour picked from the edge of the photo that touches the wall, so the photo melts into the background. Use files about 2400 px wide, saved as WebP or JPG, under 800 KB.

**Change the opening photo.** Replace `photos/work/jaguar.webp`. In `index.html`, `data-focus="0.68,0.57"` says which point stays visible when the photo is cropped (0,0 is top left, 1,1 is bottom right).

**Change the reel.** Replace `video/reel.mp4` and `video/reel-poster.webp`. The best shape is 2.39:1, for example 1920 x 804, H.264, under 15 MB.

**Change the archive.** Each photo needs a full version in `photos/archive/` and a small one (400 x 500 px) with the same name in `photos/archive/thumbs/`. List it in `content.js`. The sheet looks best with 72 photos.

**Connect the contact form.** Create a form on a service such as formspree.io and paste its address into `formEndpoint` in `content.js`. Until then the form copies the message and points the visitor to Instagram.

## What is a placeholder now

* All photos come from Instagram. Replace them with the originals.
* The reel is a montage made from still photos.
* The Retronaut frames are 1440 px wide. Replace them with full resolution stills.
* The contact form has no address yet.

## See it on your computer

```
node tools/serve.mjs
```

Then open http://localhost:4321

## Publishing

The site is live at https://samokopacka.com. Every push to the `main` branch goes live by itself in about a minute. To try something first, push it to another branch: Vercel builds a separate preview of it and the live site stays the same.

## Notes for an AI assistant

* Keep it dependency free. The only library is Lenis (smooth scroll), stored in `vendor/`.
* Everything tied to scrolling is drawn in `render()` in `main.js`. Each section has a progress value from 0 to 1.
* The idea of the site: one frame that changes its aspect ratio (4:5 for photography, 2.39:1 for film, full screen for aerial), and letters that widen with it (`font-stretch`, 62% to 125%).
* Check changes at 390 px and 1512 px wide, and with reduced motion turned on.
* Do not use long dashes in the text.
