# Kuan-Ting Lu · 呂冠廷

Personal portfolio, research notes and interactive demonstrations. The English homepage is at [fantasyxv.github.io](https://fantasyxv.github.io/) and the [Traditional Chinese edition](https://fantasyxv.github.io/zh/) has matching project URLs.

## Preview

Use Node.js 22 and npm. From this folder, run the following commands.

```sh
npm ci
npm start
```

Open [the local preview](http://127.0.0.1:4377/). The server is loopback-only. Run `npm run build` again after an edit and refresh the browser. Stop a foreground server with Ctrl+C. The generated site lives in `dist/` and needs no production server code, database, API key or paid service.

The static generator in `scripts/build.ts` emits HTML for both languages, the sitemap, styles and JavaScript modules. A content hash refreshes the CSS and script URLs when the interface changes. The homepage opens on an illustrated Taipei sunset. The night image loads on request, and opening a model loads Three.js. Without WebGL, the selector opens rendered stills and project links. The writing, pictures, links and CVs are available without JavaScript. All fonts and media are served locally.

## Maintain the content

English comes first in `bi('English', '繁體中文')`. Content modules contain author-controlled text. Review any external material before inserting it, particularly URLs, markup and media.

| Change | Where to edit |
| --- | --- |
| Name, degree, academic email, primary contact, GitHub, city, education, skills | `content/profile.ts` |
| Recognition, awards and source links | `content/recognition.ts` |
| Current research and publications | `content/research.ts` |
| Full project stories | `content/projects/` |
| Shorter experiments | `content/experiments.ts` |
| Tone contours, comparison groups and example memories | `content/demos.ts` |
| Route diagram | `content/route-map.ts` |
| Images, recordings and captions | `public/images/` and `public/media/` |
| CV and sharing-card layout | `scripts/cv.ts` |
| Palette, fonts, layout and motion | `src/styles/` |
| Homepage and case study markup | `src/home.ts`, `src/articles.ts` and `src/html.ts` |
| Studio objects and keyboard | `src/window.ts`, `src/browser/window.ts` and `src/styles/window.css` |

**Add a project.** Copy an existing project module, choose a unique lower-case slug, change both versions of its story and set `art` to the base name of a WebP cover. A 1400 × 720 image with the subject near the middle works well. Omit `demo` for a text and image case study. Import the project in `content/projects/index.ts` and append it to `projects`. The build creates both pages and inserts them in the gallery, next-project navigation and sitemap. Keep existing slugs stable. The first four featured projects have corresponding 3D models. If you change their order, also check the scene links in `src/home.ts` and the interaction tests.

**Add a paper.** Add a `Publication` record to `publications` with the correct type, authors, year, venue, title and public URL. Optional links are `pdf`, `code`, `bibtex` and `supplement`. Local files use site-root paths like `/documents/paper.bib`. Label a preprint as a preprint. Keep drafts and confidential evaluations offline.

**Update contacts or awards.** Change the profile or recognition module, rebuild and refresh the PDFs. Make sure the institution and registration email are visible on the rendered homepage. See [OpenReview’s signup guidance](https://docs.openreview.net/getting-started/creating-an-openreview-profile/signing-up-for-openreview). An award received by a team should stay credited to that team.

**Update the studio.** The two 2:1 paintings use the same object positions. The buttons for speech, factory, town, robot, Go and piano are positioned as percentages of this canvas in `window.css`. If you change the artwork, recheck those positions and touch targets in both languages. Run `npm run cv -- --social-only` to refresh just the bilingual link previews. The circular medal detail on the homepage uses CSS to frame the real photograph. If you replace `geneva-gold.jpg`, adjust `.medal-crop img` and inspect the full photo in both viewers.

**Refresh CVs and social images.** Run `npm run build`, then `npm run cv` on a system with Chrome and a Traditional Chinese font such as Noto Sans TC or Microsoft JhengHei. If needed, point `CHROME_PATH` at Chrome. The script prints one A4 page per language, checks the content height and refreshes both link-preview images. If a longer career history exceeds a page, curate `scripts/cv.ts` or give it a designed second page before publishing. Inspect both PDFs and commit the refreshed files in `public/`. GitHub Actions uses these reviewed files. To supply a custom PDF, use the same public filename and skip regeneration.

**Add a demo or photograph.** Use small, cleared assets with no personal metadata. Add translated descriptions, a poster and caption tracks for video. Put the UI in `src/demos.ts` and its events in `src/browser/demos.ts`. Keep calculations in `src/models.ts` and test their boundary values. For changes to 3D geometry or generated covers run `npm run art`, inspect the resulting images, then rebuild and refresh the social cards. The arm is parameterized in `src/browser/arm.ts` and the other exhibits in `objects.ts` and `exhibit.ts` in that folder.

## Check and publish

```sh
npm run build
npm test
npm run browser
```

The static checks cover page links, identifiers, email addresses, CV headers and simulation rules. Browser checks need Chrome. They include desktop and mobile layouts, language switching, keyboard and touch, WebGL fallback, reduced motion, media playback and captions, PDF downloads and axe accessibility checks. Inspect a real phone before major visual releases.

Only add public material to this repository. Review staged files with `git diff --cached --stat`. Pushing a reviewed commit to `main` starts the Pages workflow. See **Actions → Publish portfolio** for its status. The build deploys only `dist/`. To undo a bad update, revert the offending commit and push the revert. No change of repository or address is needed for routine updates.

For a new installation, use the account site repository `FantasyXV/fantasyxv.github.io`, select **Settings → Pages → GitHub Actions**, and run the workflow. See [GitHub’s Pages workflow guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

For a custom domain, verify ownership on GitHub, save the domain in Pages settings, configure the DNS records with the domain provider, and enable HTTPS after the certificate is ready. Change `profile.site` to the new origin without a trailing slash. Refresh the CVs, rebuild, test both languages and verify redirects, canonicals and the sitemap. Follow [GitHub’s custom-domain instructions](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).

## Evidence and scope

The Taipei studio and five project covers are illustrations created with OpenAI image generation. The projects use original interactive Three.js models. The medal next to the diploma and the special award at the exhibition booth are separate photographs from Geneva. The New Taipei City commendation is listed as individual recognition for the team's gold medal.

The examples of pitch, placement, production timing, aisle clearance and resident memory are authored illustrations. The shift video is a screen recording of a fictional factory scenario. The route graphic shows a coursework benchmark solution. The speech comparison is the read-aloud study in the [NTPU project report](https://www.csie.ntpu.edu.tw/uploads/file/f1_202506041557593346.pdf). Its comparison groups are distinct from the overall audio collection. The recognition section links to the university announcements and public patent record.

The four spoken examples in `public/media/ma.mp3` come from [FourMandarinTones.ogg](https://commons.wikimedia.org/wiki/File:FourMandarinTones.ogg) by Wolfdog. The source was converted to 44.1 kHz mono MP3 at 96 kb/s with a 1 dB gain. The player selects four short excerpts. Both the original and this audio adaptation are licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Retain the credit in the audio, on the project page and in the homepage player. The drawn pitch guides and generated tones are separate teaching aids.
