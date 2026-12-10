KIM / STARLIGHT — BIRTHDAY SITE
A small, static birthday universe. Before midnight it is only a countdown; at
midnight it opens into the full experience.

HOW IT WORKS
- The birthday moment is a single absolute timestamp:
  2026-12-11T00:00:00+02:00 (midnight in Harare, CAT / UTC+2).
- Before that moment, the page shows the countdown gate only. The birthday
  content lives in an inert <template> and its photos have no src yet, so
  nothing is loaded, rendered, or announced to screen readers.
- At the moment itself, an open page fades the gate into the full experience
  without a reload. A visit after midnight opens directly into the experience.
- The timestamp is absolute, so it behaves correctly in any visitor timezone.

FILES
- index.html        markup: gate, <template> holding the whole birthday page,
                    and the lightbox dialog.
- css/style.css     all styling and responsive rules.
- js/state.js       the authoritative birthday-state check. Runs in <head>
                    before first paint. Exposes window.STARLIGHT.
- js/main.js        countdown, starfield, midnight transition, nav, reveals,
                    gallery/lightbox, constellation, letter, final star.
- images/           the four photos used in the gallery. All paths are relative.
- README.txt        this file.

LOCAL PREVIEW
Serve the folder over http rather than opening the file directly:
  python -m http.server 8000
  then visit http://localhost:8000/

On file://, localhost, or 127.0.0.1 only, these query parameters simulate states:
  ?state=gate       force the countdown view
  ?state=birthday   force the unlocked experience
  ?in=10            start in the gate, reach midnight 10 seconds after load
They are ignored on the deployed GitHub Pages site.

TO CHANGE PHOTOS
Each gallery photo is a <figure class="shot"> block in index.html. Update the
img data-src, alt text, and the .shot__cap caption. Keep relative paths and
URL-encode spaces (spaces are written as %20). Rectangular JPEGs work best;
portrait images are cropped with object-fit: cover. All four images are lazy
loaded, and none are requested before the birthday unlock.

GITHUB PAGES DEPLOYMENT
1. Create a repository (for example: starlight-birthday).
2. Upload index.html, css/, js/, images/, and README.txt to the repository root.
3. Repository Settings -> Pages -> Build and deployment -> Deploy from a branch.
4. Choose the main branch and / (root), then Save.
5. The site will publish at https://USERNAME.github.io/REPO/.
All links are relative, so the site works from a repository subpath. The page
is marked noindex/nofollow.

CHANGING THE DATE
Edit BIRTHDAY_ISO near the top of js/state.js. Keep the +02:00 offset for
Harare time (CAT). Do not use a relative delay; the absolute timestamp is what
keeps the countdown correct across timezones and tabs.

PRIVACY — PLEASE READ
GitHub Pages serves the repository publicly on free plans. The countdown gate
hides the birthday content visually and avoids loading it early, but it is not
access control: anyone who knows the asset or repository URLs could still open
them directly before midnight. Do not treat this site as private storage. The
page loads Google Fonts from fonts.googleapis.com; there is no backend, no
analytics, and no other third-party service.

ACCESSIBILITY & PERFORMANCE
The experience uses semantic landmarks, visible focus styles, a skip link,
aria-live messages, real buttons for all interactions, and a native <dialog>
lightbox. Motion is disabled or reduced under prefers-reduced-motion. The
gallery images total roughly 550 KB, the starfield canvas is capped for high-DPI
screens, and the animation loop pauses while the tab is hidden.
