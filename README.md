# Kuan-Ting Lu · 呂冠廷

[English](https://fantasyxv.github.io/) · [繁體中文](https://fantasyxv.github.io/zh/) · [Ride all 15 stops](https://fantasyxv.github.io/tram/#tour) · [Research](https://fantasyxv.github.io/research/) · [Contact card](https://fantasyxv.github.io/#card)

[![My desk at sunset in Taipei, with a microphone, robot arm, Go board and piano](public/images/social-en.jpg)](https://fantasyxv.github.io/)

I build tools for Mandarin learners and simulate what happens on a factory floor. Pick a question below to try one of the experiments in your browser. The [code guide](https://fantasyxv.github.io/code/) includes setup instructions, 18 examples and the outputs to look for. [繁體中文操作指南](https://fantasyxv.github.io/zh/code/)

Take five selected experiments with you on one page. [English PDF](https://fantasyxv.github.io/documents/Kuan-Ting-Lu-Projects.pdf) · [繁體中文 PDF](https://fantasyxv.github.io/documents/Kuan-Ting-Lu-Projects-zh.pdf)

| Experiment | What I found | Source |
| --- | --- | --- |
| [Can one more guess hurt?](https://fantasyxv.github.io/projects/chinese-pronunciation-master/?phrase=ticket&letters=2&syllables=1#decoder) | Keeping a second syllable candidate changes the decoder’s choice for 票 from `piao` to `gao`. | [Python decoder replay](https://github.com/FantasyXV/pinyin-decoder-lab) |
| [Where do eight parts get stuck?](https://fantasyxv.github.io/projects/digital-twin-factory/#compare-line) | Doubling the waiting space still takes 29 seconds. Speeding up the mill cuts the simulated batch to 13 seconds. | [TypeScript simulator](https://github.com/FantasyXV/factory-flow-simulator) |
| [How far should I move M02?](https://fantasyxv.github.io/projects/factory-layout/?plan=blocked#demo) | Moving the machine 10 cm lets the cart squeeze through in the model. It takes 40 cm to clear the whole aisle. | [Layout checker and DXF export](https://github.com/FantasyXV/factory-layout-checker) |
| [What if I call this 4 a 9?](https://fantasyxv.github.io/projects/digits/?digit=4&label=9#impact) | One update causes 715 new errors and fixes 26 old ones on the same 10,000 test images. | [NumPy trainer and reader](https://github.com/FantasyXV/numpy-digit-reader) |
| [Why lose credit for a correct answer?](https://fantasyxv.github.io/projects/memory-benchmark/#scores) | Of 600 replies, 572 got the content right. Of those, 37 failed the stricter checks. | [Scorer and anonymized decisions](https://github.com/FantasyXV/memory-evidence-bench) |
| [Can 21 wins still lose on average?](https://fantasyxv.github.io/projects/relative-dpasa/#trials) | On F24 in 10 dimensions, four large wins gave our original optimizer a lower mean error over 25 runs. | [Relative DPASA, joint project](https://github.com/FantasyXV/Relative-DPASA) |

The speech and factory repositories isolate the parts you can run from public examples. They exclude learner recordings, trained speech models and factory data. The [results page](https://fantasyxv.github.io/#results) ties each finding to its inputs.

[See all 15 examples](https://fantasyxv.github.io/#examples) at a specific decision. Try the [three positions of M02](https://fantasyxv.github.io/code/#layout) or [check the last stop](https://fantasyxv.github.io/projects/delivery/?delay=1&truck=1&stop=13#demo) to see how a truck misses a delivery yet returns to the depot on time.

[A first sentence](https://fantasyxv.github.io/projects/chinese-pronunciation-master/#story) follows one Mandarin recording through two speech models in 45 seconds. Open the transcript to jump to any step. [Try the same sentence](https://fantasyxv.github.io/projects/chinese-pronunciation-master/?phrase=mandarin#demo) and compare the two readings of 中.

The [index](https://fantasyxv.github.io/#index) links directly to all 15 projects. The [20-second film](https://fantasyxv.github.io/#tour) introduces five of them. Take the tram through [Taipei](https://fantasyxv.github.io/tram/#ride), the [harbor](https://fantasyxv.github.io/tram/harbor/#ride) or the [mountains](https://fantasyxv.github.io/tram/mountain/#ride) in 42 seconds each. The [full ride](https://fantasyxv.github.io/tram/#tour) takes 2 minutes 6 seconds. Open the line name for a timetable, or step off at any stop to try an experiment and take that example into the project.

Every project has an example you can share. Try [the lamp drawing](https://fantasyxv.github.io/projects/work-instructions/?part=arm&base=checked&arm=drawing#demo), [a corrected ferry notice](https://fantasyxv.github.io/projects/fieldnotes/?claim=pier&source=noon&draft=open#demo) or [the late delivery](https://fantasyxv.github.io/projects/delivery/?delay=1&truck=1&stop=13&table=1#demo). A shared fleet includes the order of the stops. The browser checks each route again without rerunning the search. Only preset drawings get a link in the digit reader. Freehand strokes and microphone recordings stay out of the links.

To reproduce an edit, open the Python or Node.js command below the [speech candidates](https://fantasyxv.github.io/projects/chinese-pronunciation-master/#decoder), [digit lesson](https://fantasyxv.github.io/projects/digits/#impact), [memory results](https://fantasyxv.github.io/projects/memory-benchmark/#scores) or [floor plan](https://fantasyxv.github.io/projects/factory-layout/#demo). For the [production line](https://fantasyxv.github.io/projects/digital-twin-factory/#demo), open the run sheet. Copy the command and follow **Setup and tests** in a separate tab. The command updates as you change the example.

## Local preview

TypeScript generates static pages for GitHub Pages. The demonstrations run in the browser. Three.js, instruments and full-size media load as needed. Visitors can read the projects, navigate, view photographs and download CVs with JavaScript disabled.

Use Node.js 22 and npm. From the repository root, run

```sh
npm ci
npm start
```

Open [127.0.0.1:4377](http://127.0.0.1:4377/). The preview listens on loopback. After edits, run `npm run build` again in another terminal and refresh the page. Stop the server with Ctrl+C. Edit the sources below. Each build replaces `dist/`.

For a talk, run `npm run build -- --presentation` and `npm run preview`. The demos stay on the laptop. Copying a demo link or a tram ticket uses the public address from `content/profile.ts` so visitors can open the same example on their phones. Only use this for a version that matches the live site. Check this build with `npm run browser -- --presentation`. A regular build restores local links for development.

## What to edit

Translations stay together in `bi('English', '繁體中文')`. The generator trusts the author of the content modules, including links and some HTML. Review the text, source and publication rights of anything you add.

| Update | File or directory |
| --- | --- |
| Name, degree, school, email addresses, GitHub, education, skills | `content/profile.ts` |
| Awards, team or individual credit and sources | `content/recognition.ts` |
| Current research and public references | `content/research.ts`, `public/papers/` |
| Project copy, card, role and optional CV entry | `content/projects/` |
| Harbor and Mountain projects, their covers and demos | `content/studios.ts`, `src/branch.ts`, `src/studies/`, one directory per demo in `src/` |
| Speech examples, frame alignment, alternative readings and scores | `content/mandarin.ts`, `content/ctc.ts`, `content/recognition-runs.ts`, `content/shortlist.ts`, `src/voice/` |
| Search, filters, results and worked examples | `content/catalog.ts`, `src/work.ts`, `src/browser/catalog.ts`, `src/findings.ts`, `src/examples.ts` |
| Repository links, setup steps and commands | `content/repositories.ts`, `src/code/`, `tests/code-browser.ts` |
| Archived optimizer ranks and paired trials | `content/ranks.ts`, `src/search/`, `scripts/trials.ts` |
| Sketchbook, delivery routes and speech comparisons | `content/experiments.ts`, `content/route-map.ts`, `content/demos.ts` |
| Portfolio film cuts, captions and destinations | `content/film.ts` |
| Speech film, music, transcript and captions | `scripts/reel/sentence.ts`, `scripts/reel/sentence-score.ts`, `src/voice/story.ts`, `public/media/sentence-*.vtt` |
| Home, gallery and article layouts | `src/home.ts`, `src/work.ts`, `src/articles.ts`, `src/cases/` |
| Opening illustration, controls and drawings | `src/window.ts`, `src/tableau.ts`, `src/dawn.ts`, `src/prints.ts` |
| Shared styles, type and colour | `src/styles/tokens.css`, `src/styles/fonts.css` |
| Project directory, chapter navigation and language links | `src/guide.ts`, `src/browser/guide.ts`, `src/browser/demo-link.ts` |
| Bilingual 404 page and its list of tram stops | `src/lost.ts`, `src/styles/lost.css`, `src/onward.ts` |
| Tram route, scenes, camera, sound and printable ticket | `src/tram/`, `scripts/window-music.ts`, `scripts/excursions.ts` |
| Go problems, piano score and sheet music | `content/problems.ts`, `src/go/`, `src/piano/`, `scripts/music.ts` |
| Lake animation, river crossing and train | `src/browser/lake.ts`, `src/pass.ts`, `src/browser/river.ts`, `scripts/river.ts` |
| Photos, audio and movies | `public/images/`, `public/media/` |
| A4 CVs and 1200 × 630 link previews | `scripts/cv.ts`, `scripts/cards.ts`, `scripts/study-posters.ts` |
| Project summaries and A4 sheets | `content/sheet.ts`, `src/findings.ts`, `scripts/project-sheet.ts`, `scripts/project-sheet.css` |
| Contact card and address book entry | `scripts/contact.ts`, `scripts/card_code.py`, `scripts/build.ts` |

**Affiliation and email.** Set the current degree and university in the profile, then update the education record and any references to the previous institution in the current research text. The academic address appears in the introduction. The primary contact comes first in the footer and CV. Keep the name, affiliation and registration email visible as text on the homepage for [OpenReview](https://docs.openreview.net/getting-started/creating-an-openreview-profile/signing-up-for-openreview). A build refreshes the vCard. After a change to the address, name, school or degree, regenerate the CVs and contact images as well.

**Add an award.** Add an entry to `awards`, most recent first. Include a year, translated title and note, with an optional public source in `href`. Keep personal recognition for a team result distinct from the underlying award. Check the homepage and both CVs. The optional `photo` keys identify the two framed Geneva photographs even when a new award appears above them.

**Add a paper.** Insert a record in `publications`. Supply the title, authors, venue, year, public URL and publication type. Use the correct status for a preprint, technical report or accepted paper. Add `pdf`, `code`, `supplement` and `bibtex` links when available. A local bibliography file can use a path such as `/papers/language-learning-system.bib`. Only use material cleared for public release.

### Edit a project

The first five stops come from `work` in `content/projects/index.ts`. Robotics links to the research page. The other four have a project record with a cover, role, story and an optional CV entry. The story layouts are in `src/cases/`. Keep existing slugs stable. Cover actions should land on a useful part of the page with or without JavaScript.

The two other lines each have five projects in `content/studios.ts`. The project ID ties together the directory, case study, demo code and train station. `src/studies/page.ts` connects the page and the controls. Register a new interactive chapter and its CSS in `scripts/build.ts`. Test the calculation separately, then test interaction, deep links and language switching in the browser. Only the records with a `cv` field in `projects` appear on the one-page CV.

The article footers in `src/onward.ts` link all 15 stops in index order. Each footer links to the same stop on the train and back to the full index. A standalone essay links into the sequence at its first stop.

Search works in either language on either index. Titles, route names, stop IDs and the text on each card are searchable. Add extra terms to `content/catalog.ts` when a visitor might remember a tool or a detail from the demo. Enter focuses the first result. If only another topic matches, Enter focuses the option to search all topics. The Back button restores the search in this tab. Shared links include only the topic.

A line has five stops. To replace one, update both the case study and the route below. Check the order of the neighboring projects, public links, translated captions, preview images and preserved URLs before publishing. For a smaller standalone experiment, see `content/experiments.ts` and `src/sketchbook/`.

### Change navigation or styling

The build groups CSS files and sets the page entry points in `scripts/build.ts`. Shared navigation, the contact card and photo controls start in `src/browser/frame.ts`. The homepage starts in `src/browser/home.ts`, the project pages in `src/browser/app.ts` and the tram in `src/tram/controller.ts`. Add new styles to the relevant page group. Keep the gallery loading rules in `src/browser/opening.ts` in sync with the first screen. Check both a direct link into a section and the same section reached by scrolling.

### Change a tram line

1. Review the three lines in `src/tram/lines.ts`. Edit names, captions, choices, outcomes and project links in `src/tram/route.ts` and `src/tram/exhibits.ts`. The controller reads this information from the generated pages. Update `src/tram/window.ts` if timings change.
2. The model is assembled in `src/tram/world.ts` with camera paths from `src/tram/camera.ts`. Each district loads its own geometry.
3. Test each option with WebGL enabled and disabled. Check the printed stamp, the project it opens, and the language switch. The current line’s five choices and lighting are encoded in shared ticket links. A visitor can collect stamps across all three lines in one tab and save a postcard. A storage restriction can prevent stamps from carrying across pages.
4. Run `npm run build`, `npm run railway`, `npm run shopfronts` and `npm run posters` in order. These render the illustrated fallback, route previews, homepage miniatures and 20 project previews for the additional lines. Rebuild before testing. To regenerate just one district’s fallback pictures, use a route key, for example `npm run railway -- mountain`.

### Refresh a result or command

1. Check the source revision and repeat the command from a clean checkout. Compare the output in both languages, then follow its demonstration link and verify the same inputs. The code guide keeps each command, result and destination together in `src/code/tours.ts`.
2. Keep the public data small and traceable. The memory explorer reads `public/documents/memory-verdicts.csv`. Use only categorical decisions, keeping prompts and model replies private. To rebuild the optimizer pairs, run `npm run trials -- ../Relative-DPASA` from the site root, pointing to a checkout containing the revision in `content/ranks.ts`. The script pairs the two variants by seed and checks their evaluation budgets.
3. If the 3D computer or its camera changes, run `npm run terminal` after a build. The static image on the code page comes from the M01 tram stop. Verify the overlay for each repository with both the keyboard and mouse, then rebuild and test.

## Media and downloads

The published site uses committed, reviewed assets. A normal Pages build needs only Node and npm. Local browser tests, printing and artwork scripts use Chrome. Set `CHROME_PATH` to a local executable if the standard Chrome channel is unavailable.

- **CV and sharing cards.** Run `npm run build` followed by `npm run cv`. Review both A4 pages and each link preview under `public/`. Use `-- --cv-only` or `-- --social-only` for just one group. Rendering the link previews also refreshes the medal badge and the five illustrated strips in `menu.webp`. Keep their order in `scripts/cards.ts` aligned with `header()` in `src/html.ts`. The script stops on a page that is too long. Curate the entries or design a second page before publishing. To supply your own CVs, retain both filenames under `public/documents/` and generate only social cards.
- **Chinese characters.** For new Chinese text, rebuild once and run `npm run fonts` with Python, fonttools, brotli and the variable files `NotoSansTC-VF.ttf` and `NotoSerifTC-VF.ttf`. Set `NOTO_TC_DIR` to their directory outside the default Windows fonts folder. Build again to pick up the refreshed subsets. The optional `npm run cv -- --compact --cv-only` uses fonttools and brotli with the bundled web fonts to produce small, searchable PDFs.
- **Project sheets.** After a build, `npm run project-sheet` creates the two one-page PDFs linked from Results and Code. This uses Chrome and Python with fonttools, brotli, OpenCV and NumPy. The diagrams and experiment links come from the Results view. The five choices in `sheetProjects` stay fixed when you add another code example. Check the summaries against the latest runs, open each PDF and scan its QR code to reach the results in the matching language.
- **Contact details.** `npm run contact` creates both shareable prints. This optional command needs Python with OpenCV and NumPy, plus a local Chrome. Both QR codes are created offline. The script reads each code back from the exported image at four widths. Run it after regenerating the train landscape or medal badge, too. The `#card` view also offers a vCard with the approved addresses. To change its fields, review the `Kuan-Ting-Lu.vcf` block in `scripts/build.ts` and the readback checks in `tests/check.ts`.
- **Scenery.** `npm run crossing` draws the river, the two-car tram and the foreground branches. The painting under the Geneva animation has a fixed crop and 2172 × 724 coordinate system. If the painting changes, check the fountain and shore coordinates in `src/browser/lake.ts`.
- **Music.** `npm run music` typesets the printable score from the same notes as the piano. `npm run window-score` renders three 42-second tram arrangements using Chrome and FFmpeg. The first arrangement includes both synthetic readings of 我要買票. The sound is opt-in. Keep the soundtrack aligned with the radio using `src/tram/broadcast.ts`. Preview both pieces before committing.
- **Film editor.** After modifying `src/cinema/shots.ts`, regenerate the stills with `npm run negatives`. The three source scenes are drawn in the browser. Video export depends on the browser’s available encoders.
- **Photography.** Use approved copies with private metadata removed. Give new photographs meaningful descriptions in both languages and check their crops on phones. The medal badge is a small rendering of the actual photograph `geneva-gold.jpg`. After changing it, adjust the crop in `scripts/cards.ts`, regenerate social cards and inspect the full photograph in both viewers.
- **Project previews.** After replacing project covers, the Taipei sunset or tram views, run `npm run thumbnails` to refresh the smaller copies. Rebuild and check the desk, the square phone crops and the taller gallery windows.
- **Studio.** Both sky paintings use the same object positions. Keep the controls in `src/styles/window.css` and ink overlays aligned. After changing model geometry, run `npm run art -- --models` for the studio stills, or `npm run art` to include the robot study and generated covers. Check the stills with WebGL off.
- **Speech film.** After a build, `npm run film -- --sentence` renders a proof in `.review/sentence/`. Review the frames, then run `npm run film -- --sentence --render` with FFmpeg on PATH. The `--full` flag renders a separate 1080p presentation copy if you set `REEL_DIR` to a new folder. Use the 720p `sentence.mp4` and `sentence.jpg` for `public/media/`. Keep the transcript and both WebVTT files in sync. The examples, word timings, predictions and scores come from the same stored run as the [interactive decoder](https://fantasyxv.github.io/projects/chinese-pronunciation-master/?phrase=mandarin#decoder).
- **Portfolio film.** After a build, `npm run film` makes a storyboard in `.review/film/`. Run `npm run film -- --render` with FFmpeg on PATH for the full film. Inspect the sound, cuts, titles and links before copying only `studio.mp4`, `studio.jpg` and `chapters.jpg` from that folder to `public/media/`. The build generates both WebVTT tracks. The separate recorded shift uses `shift.mp4`, `shift-en.vtt`, `shift-zh.vtt` and `shiftChapters` in the factory content module.

## Check and publish

```sh
npm run build
npm test
npm run browser
```

Static tests check every local route, file reference, public contact, CV signature and model. Browser tests cover English and Traditional Chinese on desktop and phone layouts, touch, keyboard, reduced motion, WebGL fallback, audio, captions, downloads and axe accessibility. Check a physical phone when available, particularly after changing the studio or a gesture.

Only commit public material. Review staged files and any changes to binary files. Verify photo metadata and check screenshots, PDFs, filenames and recording frames for private details. Keep personal records, unpublished research, private drawings, developer configuration and recordings made by visitors out of the repository.

Push reviewed commits to `main` in `FantasyXV/fantasyxv.github.io`. **Actions → Publish portfolio** builds on Node 22, runs the static and model tests and deploys `dist/`. A pure README change also triggers the workflow. The local browser suite runs separately. It uses synthetic microphone input and tests a denied permission, silence, interruption and replay. Check the live English and Chinese pages, videos and both PDF downloads after publication. For a rollback, revert the relevant commit and push the revert.

For a new setup, choose **Settings → Pages → GitHub Actions**. The repository includes the [Pages workflow](.github/workflows/). See [GitHub’s workflow guide](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

To move to a custom domain, verify domain ownership, save it in Pages settings and configure DNS using [GitHub’s domain instructions](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site). Enable HTTPS when the certificate is ready. Change `profile.site` to the new origin without a trailing slash. Rebuild and refresh the CVs, QR codes, score, social cards and film credits. Verify the old URL redirects, and check each canonical URL, language pair and sitemap entry.

## How the demonstrations work

| Experience | Source and scope |
| --- | --- |
| [Mandarin](https://fantasyxv.github.io/projects/chinese-pronunciation-master/#demo) | Hear how a one-sound edit changes the pinyin, inspect frame timing, repair a spelling and compare the letter and syllable recognizers. See the model notes below. |
| [Production line](https://fantasyxv.github.io/projects/digital-twin-factory/#demo) | Layout, playback, timing, run sheets and CSV use one schedule. The reference line always runs the same batch size. Select a row on the run sheet to jump to its first wait or its admission time. The separate [32-second recording](https://fantasyxv.github.io/projects/digital-twin-factory/#film) shows the desktop simulator running a fictional shift. |
| [Robot](https://fantasyxv.github.io/research/#demo) | A geometric illustration of two stopping decisions. The demo uses the known position of the block. The [angle plot](https://fantasyxv.github.io/research/#method) and the CSV use that same geometry at 91 angles. The research model and unpublished results remain private. |
| [Layout](https://fantasyxv.github.io/projects/factory-layout/#demo) | Fixed rules, a fictional room, editable machines, cart clearance and a browser-generated DXF in millimetres. |
| [AI Town](https://fantasyxv.github.io/projects/ai-town/#demo) | A scripted three-day story. The separate retention figures describe a local playtest with a test dialogue service. |
| [Work instructions](https://fantasyxv.github.io/projects/work-instructions/#demo) | Compare lamp components with their source rows. Review and print a fictional instruction sheet. |
| [Lot ledger](https://fantasyxv.github.io/projects/ledger/#demo) | Change the lots closed by a sale. The fictional transaction ledger and CSV share the same arithmetic. |
| [Fieldnotes](https://fantasyxv.github.io/projects/fieldnotes/#demo) | Check the claims in a fictional news story against the original passages and revisions. The demo uses local documents. |
| [Hikari](https://fantasyxv.github.io/projects/hikari/#demo) | Simulate approval, interruption and recovery. The example leaves a receipt without sending any messages. |
| [AI Video Studio](https://fantasyxv.github.io/projects/video-studio/#demo) | Edit three original animated scenes, trim shots, change their order and save a cut. The site uses WebCodecs with Mediabunny for MP4 or WebM when supported. A still image is also available. |
| [Handwritten digits](https://fantasyxv.github.io/projects/digits/#demo) | Draw, classify, correct and compare. A fresh 784 → 128 → 10 network trained with NumPy runs locally. The [training script](scripts/mnist.py) accepts a separate MNIST archive. The deployed quantized weights scored 9,871/10,000 on the MNIST test set. The visitor’s drawings are a separate task. |
| [PiGuardian](https://fantasyxv.github.io/projects/piguardian/#demo) | A hardware photograph and an interactive simulation of the alert logic. The visitor’s camera is never accessed. |
| [LLM memory](https://fantasyxv.github.io/projects/memory-benchmark/#demo) | Review an invented exchange under two grading rules. The reported aggregates cover 30 scenarios, two languages, two runs and five models. |
| [Relative DPASA](https://fantasyxv.github.io/projects/relative-dpasa/#demo) | Translate an objective and its starting points together. The visual experiment is separate from the benchmark results with Yen-Cheng Liao in the [project repository](https://github.com/FantasyXV/Relative-DPASA). |
| [Delivery windows](https://fantasyxv.github.io/projects/delivery/#demo) | Examine a 100-customer route plan, try delays, and run a bounded search on the page. |
| [Sketchbook](https://fantasyxv.github.io/#experiments) | Individual links open the [lens](https://fantasyxv.github.io/#fisheye), [PiGuardian](https://fantasyxv.github.io/#piguardian), [work instructions](https://fantasyxv.github.io/#esop) or [delivery routes](https://fantasyxv.github.io/#routes). The route viewer follows the recorded benchmark paths and recalculates arrival times when the visitor delays a truck. |
| [Go](https://fantasyxv.github.io/#about) and [piano](https://fantasyxv.github.io/#piano) | Four original capture problems with replay, a 37-key instrument and MIDI export. The instrument records key presses in the page. The [interactive score](https://fantasyxv.github.io/#score) for *Taipei at Dusk* was created for this site. |

Project links can carry a selected example and, where supported, the visitor’s edits. Keep their URL parsers limited to valid editor choices. Test them alongside the language switch and include malformed input in `tests/continuity.ts`. Microphone input, audio recordings and custom text stay out of these links.

### Speech model notes

[Chinese Pronunciation Master](https://fantasyxv.github.io/projects/chinese-pronunciation-master/) distinguishes three experiences.

1. **Recognition replay.** The clips use synthetic Mandarin from [Kokoro 82M v1.1 zh](https://huggingface.co/hexgrad/Kokoro-82M-v1.1-zh). The two trained speech recognizers ran offline. `content/ctc.ts` stores frame alignments. `content/recognition-runs.ts` and `content/shortlist.ts` store hypotheses and scores. The browser can recompute context rankings, compare two paths, or show the whole list of valid readings. A higher context score can select the wrong word. The original report describes the full tutor, including segmentation and beam search. Its [read-aloud results](https://fantasyxv.github.io/projects/chinese-pronunciation-master/#evidence) are separate from these synthetic examples. No learner audio or original speech model weights are included.
2. **[Say it in pinyin](https://fantasyxv.github.io/projects/chinese-pronunciation-master/#practice).** This smaller browser exercise has four possible phrases. It compares mel-frequency cepstral coefficients using dynamic time warping against 96 synthetic references. A close tie or poor match can produce an uncertain result. It can mishear speech, particularly outside these four phrases. It does not measure accent quality. The four sample recordings use synthetic voices held out from the reference set. Microphone capture is opt-in, stops after six seconds and stays in memory in the current tab. Closing the exercise clears the take.
3. **[Pitch practice](https://fantasyxv.github.io/projects/chinese-pronunciation-master/#pitch).** Draw a pitch curve, try the optional microphone or play the [listening exercise](https://fantasyxv.github.io/projects/chinese-pronunciation-master/#listen). The plots in the article and the comparison table come from the [NTPU report](https://www.csie.ntpu.edu.tw/uploads/file/f1_202506041557593346.pdf).

The [buy or sell comparison](https://fantasyxv.github.io/projects/chinese-pronunciation-master/#books) follows two synthetic takes from the same voice. Both trained pinyin systems produced `wo yao mai shu` twice. Text alone preferred 買 in both. The alignment model selected 买 and 卖 at the third position, and 说 at the fourth in both takes. The separate tone network returned 3 twice for `mai`. Characters on the page use traditional forms. The small lines are pitch measurements. The larger images show the first 26 of the 44 mel frames sent to the classifier.

To redraw the spectrograms from the committed WAV files, run `npm run spectra`. Include the book pair with `npm run spectra -- --books` and a Python installation with librosa 0.10.2, NumPy and SoundFile. For an optional local rebuild of the four-phrase exercise, set `KOKORO_SOURCE` to a local copy of the [ONNX model](https://huggingface.co/onnx-community/Kokoro-82M-v1.1-zh-ONNX/tree/6cc0f0d2ebe369a68b0df87c2b65c1af8c0ac3e3) with its tokenizer and voices. Run `python scripts/phrasebook.py`, then `npm run phrasebook`. It uses seed 604 on CPU with ONNX Runtime 1.22.0, NumPy 1.26.4, SciPy 1.14.1 and SoundFile 0.13.1. The intermediate recordings default to `.review/phrases/`. The build only needs the reviewed reference file and sample clips in `public/media/pinyin/`.

### Media credits

The Taipei scenes, project landscapes, lake, Go table and night skyline are illustrations created with OpenAI image generation. The ink drawings, interactive models and film are built in code. The Geneva medal and diploma, the booth award and the hardware are photographs. The individual New Taipei City commendation recognizes the team’s Geneva result.

Grand piano samples come from the [Versilian Community Sample Library](https://versilian-studios.com/vcsl/) under CC0. [Sample notes](public/media/keys/CREDITS.txt) record the source version and conversions. The 20-second portfolio film and piano use the same score. The Mandarin walkthrough has a separate piano arrangement.

The four spoken tones in `public/media/ma.mp3` come from [FourMandarinTones.ogg](https://commons.wikimedia.org/wiki/File:FourMandarinTones.ogg) by Wolfdog. The source was converted to 44.1 kHz mono MP3 at 96 kb/s with a 1 dB gain. The original and this audio adaptation are licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Retain the credit in the audio and the pitch exercise. The drawn pitch guides and generated tones are separate teaching aids.

Newsreader, Manrope and the Noto Traditional Chinese subsets are served locally. The build includes their licenses in `dist/fonts/` and the Three.js and Mediabunny license notices in `dist/`.
