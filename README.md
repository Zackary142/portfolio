# Zackary Boudekak · Portfolio

The source for my personal portfolio. I'm a software and cloud engineer in Reading, UK, in my final year of BSc Computer Science (Hons) at the University of Reading, co-founder of [VoQuota](https://www.voquota.com/), and formerly a Cloud Engineer Intern at Virgin Media O2.

## What's in it

A single, dependency-free static page: a big name up top and the work shown as large tiles, with violet as the one bold colour.

- **Projects:** VoQuota (with an animated walkthrough of the quote, invoice and card payment flow, built in HTML and played like a video), a serverless Job Application Tracker on AWS (with Cognito sign-in and AI job-ad auto-fill on Bedrock), Patchwick, and a Google Cloud migration from my Virgin Media O2 placement
- **Live previews:** the Job Application Tracker and Patchwick cards each hold a small browser window you can click into and use. The tracker runs its real frontend on example data (`demos/job-tracker/`), and Patchwick shows the live site in its sample-data preview mode, so it always matches the current version
- **Experience:** placement and degree
- **Skills** and **Contact**

It works down to phone width, and respects reduced-motion settings (the walkthrough waits for a press of play instead of starting on its own).

## Structure

```
index.html                   the page
assets/styles.css            all styling (colour tokens at the top)
assets/main.js               VoQuota walkthrough player, scroll reveals, copy-email button
assets/preview.js            live previews inside the project cards (lazy loading, scaling, no page jumps)
assets/favicon-32.png        site icon (browser tab)
assets/favicon-192.png       larger site icon (search results, Android)
assets/apple-touch-icon.png  icon for iPhone home screens
demos/job-tracker/           copy of the Job Application Tracker frontend; demo.js stands in for
                             the API with example data, so there's no sign-in and nothing is saved
```

To refresh the tracker demo after changing the real app, copy `index.html`, `app.js`, `auth.js` and `styles.css` from its `frontend/` folder, then in `index.html` swap `config.js` for `demo.js` and keep the demo note.

## Running locally

No build step. Open `index.html` in a browser, or serve the folder:

```sh
python3 -m http.server 8000
```

then visit http://localhost:8000.

## Deployment

Hosted on GitHub Pages from the `main` branch root. To use a custom domain, add a `CNAME` file containing the domain and point the domain's DNS at GitHub Pages.

## Licence

© Zackary Boudekak. All rights reserved. The code is public so it can be viewed; it is not licensed for reuse.
