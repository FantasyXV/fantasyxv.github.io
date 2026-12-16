# Kuan-Ting Lu · 呂冠廷

[English](https://fantasyxv.github.io/) · [繁體中文](https://fantasyxv.github.io/zh/) · [Studio film](https://fantasyxv.github.io/#tour) · [Research](https://fantasyxv.github.io/research/)

This is a static bilingual portfolio. TypeScript generates the pages. The demonstrations run in the browser. Three.js, instrument samples and full-size media load as needed. The text, contact details, project routes, photographs and CVs are available with JavaScript disabled. GitHub Pages serves the built files.

## Local preview

Use Node.js 22 and npm. From the repository root, run

```sh
npm ci
npm start
```

Open [127.0.0.1:4377](http://127.0.0.1:4377/). The preview listens on loopback. After edits, run `npm run build` again in another terminal and refresh the page. Stop the server with Ctrl+C. Edit the sources below. Each build replaces `dist/`.

## What to edit

Translations stay together in `bi('English', '繁體中文')`. The generator trusts the author of the content modules, including links and some HTML. Review the text, source and publication rights of anything you add.

| Update | File or directory |
| --- | --- |
| Name, degree, school, email addresses, GitHub, education, skills | `content/profile.ts` |
| Awards, team or individual credit and sources | `content/recognition.ts` |
| Current research and public references | `content/research.ts`, `public/papers/` |
| Project copy, card, role and optional CV entry | `content/projects/` |
| Side projects, route data and speech comparisons | `content/experiments.ts`, `content/route-map.ts`, `content/demos.ts` |
| Film cuts, caption text and destinations | `content/film.ts` |
| Home, gallery and article layouts | `src/home.ts`, `src/work.ts`, `src/articles.ts`, `src/cases/` |
| Opening illustration, controls and drawings | `src/window.ts`, `src/tableau.ts`, `src/dawn.ts`, `src/prints.ts` |
| Shared styles, type and colour | `src/styles/tokens.css`, `src/styles/fonts.css` |
| Photos, audio and movies | `public/images/`, `public/media/` |
| A4 CVs and 1200 × 630 link previews | `scripts/cv.ts`, `scripts/cards.ts` |

**Affiliation and email.** Set the current degree and university in the profile, then update the education record and any references to the previous institution in the current research text. The academic address appears in the introduction. The primary contact comes first in the footer and CV. Keep the name, affiliation and registration email visible as text on the homepage for [OpenReview](https://docs.openreview.net/getting-started/creating-an-openreview-profile/signing-up-for-openreview).

**Add an award.** Add an entry to `awards`, most recent first. Include a year, translated title and note, with an optional public source in `href`. Keep personal recognition for a team result distinct from the underlying award. Check the homepage and both CVs.

**Add a paper.** Insert a record in `publications`. Supply the title, authors, venue, year, public URL and publication type. Use the correct status for a preprint, technical report or accepted paper. Add `pdf`, `code`, `supplement` and `bibtex` links when available. A local bibliography file can use a path such as `/papers/language-learning-system.bib`. Only use material cleared for public release.

### Add a project

1. Add an approved WebP cover in `public/images/`. Aim for a 2:1 landscape with the subject near the middle. Keep the existing page slugs stable.
2. Create a module such as `content/projects/routes.ts`. The sample below illustrates a written case study. Replace its content and cover before publication.

```ts
import { bi } from '../profile'
import type { Project } from './index'

export const routes: Project = {
  slug: 'a-delivery-route',
  art: 'drawing-table',
  title: bi('A delivery route', '一條送貨路線'),
  area: bi('Optimization', '最佳化'),
  short: bi('A morning round on paper.', '把早上的路線畫在紙上。'),
  intro: bi('What happens when the van leaves ten minutes late?', '貨車晚十分鐘出發，會怎麼樣？'),
  role: bi('I compared two departure times.', '我比較了兩個出發時間。'),
  tools: 'Python',
  story: [
    {
      heading: bi('The first stop', '第一站'),
      text: bi('I wrote each arrival time next to its delivery window.', '我把抵達時間寫在各站的收貨時段旁。'),
    },
  ],
}
```

3. Import the project in `content/projects/index.ts` and append it to `projects`. For example, add `import { routes } from './routes'` and include `routes` after `town`. Use a unique slug made of lowercase letters, digits and hyphens. The homepage shows two lead projects and three opening panels, followed by additional projects. The page, language pair, index, next links and sitemap come from the same record.
4. Add as many story sections as the project needs. For a photograph beside a section, add `image` to that section with `file` relative to `public/images/`, translated `alt` text and the actual pixel `width` and `height`. To include a CV entry, supply `cv: bi(...)` on the project. Omit it to leave the one-page résumé alone.
5. Run `npm run build`, then `npm run cv -- --social-only` to create both new social previews. Inspect the images, then build again and run the checks below. The checks expect unique, reviewed preview files.

For a custom interactive project, use an existing demo as a guide. Its `demo` value selects a renderer and a specialized story in `src/articles.ts`. Add the matching cover actions in `src/cases/cover.ts` and a `preview` action that points to the page's `#demo`. Keep calculations separate from controls and add tests for the model and its browser interactions. The five current demos live in `src/voice/`, `src/line/`, `src/reach/`, `src/plan/` and `src/town/`.

## Media and downloads

The published site uses committed, reviewed assets. A normal Pages build needs only Node and npm. Local browser tests, printing and artwork scripts use Chrome. Set `CHROME_PATH` to a local executable if the standard Chrome channel is unavailable.

- **CV and sharing cards.** Run `npm run build` followed by `npm run cv`. Review both A4 pages and each link preview under `public/`. Use `-- --cv-only` or `-- --social-only` for just one group. Rendering the link previews also refreshes the medal badge and the four illustrated strips in `menu.webp`. Keep their order in `scripts/cards.ts` aligned with `header()` in `src/html.ts`. The script stops on a page that is too long. Curate the entries or design a second page before publishing. To supply your own CVs, retain both filenames under `public/documents/` and generate only social cards.
- **Chinese characters.** For new Chinese text, rebuild once and run `npm run fonts` with Python, fonttools, brotli and the variable files `NotoSansTC-VF.ttf` and `NotoSerifTC-VF.ttf`. Set `NOTO_TC_DIR` to their directory outside the default Windows fonts folder. Build again to pick up the refreshed subsets. The optional `npm run cv -- --compact --cv-only` uses fonttools and brotli with the bundled web fonts to produce small, searchable PDFs.
- **Photography.** Use approved copies with private metadata removed. Give new photographs meaningful descriptions in both languages and check their crops on phones. The medal badge is a small rendering of the actual photograph `geneva-gold.jpg`. After changing it, adjust the crop in `scripts/cards.ts`, regenerate social cards and inspect the full photograph in both viewers.
- **Studio.** Both sky paintings use the same object positions. Keep the controls in `src/styles/window.css` and ink overlays aligned. After changing model geometry, run `npm run art -- --models` for the studio stills, or `npm run art` to include the robot study and generated covers. Check the stills with WebGL off.
- **Film.** After a build, `npm run film` makes a storyboard in `.review/film/`. Run `npm run film -- --render` with FFmpeg on PATH for the full film. Inspect the sound, cuts, titles and links before copying only `studio.mp4`, `studio.jpg` and `chapters.jpg` from that folder to `public/media/`. The build generates both WebVTT tracks. The separate recorded shift uses `shift.mp4`, `shift-en.vtt`, `shift-zh.vtt` and `shiftChapters` in the factory content module.

## Check and publish

```sh
npm run build
npm test
npm run browser
```

Static tests check every local route, file reference, public contact, CV signature and model. Browser tests cover English and Traditional Chinese on desktop and phone layouts, touch, keyboard, reduced motion, WebGL fallback, audio, captions, downloads and axe accessibility. Check a physical phone when available, particularly after changing the studio or a gesture.

Only commit public material. Review staged files and any changes to binary files. Verify photo metadata and check screenshots, PDFs, filenames and recording frames for private details. Keep personal records, unpublished research, private drawings, developer configuration and recordings made by visitors out of the repository.

Push reviewed commits to `main` in `FantasyXV/fantasyxv.github.io`. **Actions → Publish portfolio** builds on Node 22, runs the static and model tests and deploys `dist/`. A pure README change also triggers the workflow. The local browser suite runs separately. Check the live English and Chinese pages, videos and both PDF downloads after publication. For a rollback, revert the relevant commit and push the revert.

For a new setup, choose **Settings → Pages → GitHub Actions**. The repository includes the [Pages workflow](.github/workflows/). See [GitHub’s workflow guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

To move to a custom domain, verify domain ownership, save it in Pages settings and configure DNS using [GitHub’s domain instructions](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site). Enable HTTPS when the certificate is ready. Change `profile.site` to the new origin without a trailing slash. Rebuild and refresh the CVs, social cards and film credits. Verify the old URL redirects, and check each canonical URL, language pair and sitemap entry.

## How the demonstrations work

| Experience | Source and scope |
| --- | --- |
| [Mandarin](https://fantasyxv.github.io/projects/chinese-pronunciation-master/#demo) | A browser pitch exercise with optional local microphone input. The decoder paths illustrate the idea with sample weights. The transcript scores and spectrograms come from the [NTPU report](https://www.csie.ntpu.edu.tw/uploads/file/f1_202506041557593346.pdf). |
| [Production line](https://fantasyxv.github.io/projects/digital-twin-factory/#demo) | A deterministic browser model of the workshop examples. Layout, playback, timing plots and CSV use one schedule. A share link contains the bounded line settings, selection and clock. The separate [32-second recording](https://fantasyxv.github.io/projects/digital-twin-factory/#film) shows the desktop simulator running a fictional shift. |
| [Robot](https://fantasyxv.github.io/research/#demo) | A geometric illustration of two stopping decisions. The demo uses the known position of the block. The research model and unpublished results remain private. |
| [Layout](https://fantasyxv.github.io/projects/factory-layout/#demo) | Fixed rules, a fictional room, editable machines, cart clearance and a browser-generated DXF in millimetres. |
| [AI Town](https://fantasyxv.github.io/projects/ai-town/#demo) | A scripted three-day story. The separate retention figures describe a local playtest with a test dialogue service. |
| [Go](https://fantasyxv.github.io/#about) and [piano](https://fantasyxv.github.io/#piano) | Four original capture problems, a 37-key instrument and MIDI export. The instrument records note events in the page. The score for *Taipei in Four Tones* was created for this site. |

The Taipei scenes, project landscapes, lake, Go table and night skyline are illustrations created with OpenAI image generation. The ink drawings, interactive models and film are built in code. The Geneva medal and diploma, the booth award and the hardware are photographs. The individual New Taipei City commendation recognizes the team’s Geneva result.

Grand piano samples come from the [Versilian Community Sample Library](https://versilian-studios.com/vcsl/) under CC0. [Sample notes](public/media/keys/CREDITS.txt) record the source version and conversions. The film and piano use the same score.

The four spoken tones in `public/media/ma.mp3` come from [FourMandarinTones.ogg](https://commons.wikimedia.org/wiki/File:FourMandarinTones.ogg) by Wolfdog. The source was converted to 44.1 kHz mono MP3 at 96 kb/s with a 1 dB gain. The original and this audio adaptation are licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Retain the credit in the audio, on the project page and in the homepage player. The drawn pitch guides and generated tones are separate teaching aids.

Newsreader, Manrope and the Noto Traditional Chinese subsets are served locally. The build includes their licenses in `dist/fonts/` and the Three.js license in `dist/`.
