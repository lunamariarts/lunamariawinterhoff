# LUNAMARIA portfolio

Three pages: `index.html` (work, also the home page), `cv.html`, `contact.html`. Plain HTML, CSS and a little JavaScript. Upload the whole folder to any static host, except `references/`, `PRODUCT.md`, `DESIGN.md` and `.impeccable/`, which are working files.

## For Lunamaria: adding work

1. Put the pictures in the `work` folder.
2. Open `work/projects.txt` and add a block:

   ```
   Title: the project title
   Year: 2026
   Text: an optional short description
   Images: poster.jpg, detail.jpg
   ```

3. Leave an empty line between projects. The first block in the file is shown first.

Pictures are never cropped. Pictures of one project sit side by side at the same height; with exactly four, the first two are stacked, as in the mockup. The title, year and text go under the widest picture. On a phone they run one under another.

## Still to come (placeholders are in place)

| What | Where it goes |
| --- | --- |
| Project pictures and texts | `work/` and `work/projects.txt` (delete the made-up `example-…svg` pictures and their blocks in `projects.txt`) |
| Introduction and CV text | `cv.html`, marked with comments |
| CV as a PDF | `cv/lunamaria-cv.pdf` (this exact name) |
| Email, number, details | `contact.html`, marked with a comment |
| Handwritten "contact me" | `assets/handwriting/contact-me.png` |
| Pen cursor on the home page drawing board | `assets/illustration/pen-cursor.svg` (20 px; the tip that clicks is 2 px in from the top-left corner) |
| Handwritten "download cv" | `assets/handwriting/download-cv.png` |
| Final illustration | `assets/illustration/`, then update the file name in `cv.html` |

The handwriting and the face sketch in place now are cut out of the mockup screenshots, so they are soft at the edges.

Handwriting can be a PNG with a white or transparent background: it is uncovered from left to right. If "contact me" is exported as an SVG of drawn lines (strokes, not filled outlines) and the file name in `contact.html` is changed to `.svg`, each line is traced in the order it appears in the file, which looks most like writing.

## For the developer

- Preview locally with `python3 -m http.server 8931` in this folder, then open `http://127.0.0.1:8931/`. Opening the files directly shows everything except the work list, which the browser will not load from disk.
- The home page's first screen shows the logo large in the middle and the navigation small and pale at the top edge. Scrolling carries the logo up until it stops under the navigation. The first screen is also a drawing board with a pen tool like Illustrator's: click to place points, press and pull for a curve, click the first point again to close and fill the shape; a double click, Enter or Escape leaves the line open. Drawings last until the page is reloaded. The fill colours are the `fills` list in `assets/js/site.js`.
- The logo intro (the letters rise into place one after another, then the rest fades in) plays when the site is opened or refreshed and is skipped when moving between its pages.
- The logo and navigation stay at the top of the screen while scrolling, on every page.
- On the contact page the handwritten lettering is a button: pressing it shows the mail, number and details centred under it. Without JavaScript the details are simply shown.
- Fonts are self-hosted in `assets/fonts/`: Sligoil (Velvetyne, SIL Open Font License, licence file alongside) and Montserrat.
- Not built, because she has not decided: a contact form, and a looping animation for the illustration.
