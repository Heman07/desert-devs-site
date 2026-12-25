# desertdevs.ae

A static site for GitHub Pages. Firebase supplies sign-in, chat, posts and registrations.
Until `config.json` is filled in, the site runs as a preview: everything works, but posts stay in the visitor's own browser.

## Connect Firebase (about 10 minutes, free plan)

1. Go to console.firebase.google.com and create a project.
2. **Authentication > Sign-in method**: enable Google.
3. **Authentication > Settings > Authorized domains**: add `desertdevs.ae`, and `localhost` for testing.
4. **Firestore Database**: create one in production mode. Choose a region close to the UAE, such as `me-central1`.
5. **Firestore > Rules**: paste all of `firestore.rules` and publish.
6. **Project settings > Your apps > Web**: register an app and copy `apiKey`, `authDomain`, `projectId` and `appId` into `config.json`. These values are meant to be public. The rules protect the data.
7. Sign in on the site once. In **Authentication > Users** copy your User UID, then in Firestore add a document to a collection named `admins` with that UID as its ID. You can now delete any post and download event registrations.

## Everyday edits

| To change | Edit |
| --- | --- |
| Challenges | `data/challenges.json`. Update `checked` when you verify them. |
| Your meetups and hackathons | `community` in `data/events.json`. Set `start` and `end` as `2027-02-14`, and `registration` to `open`, `interest` or `closed`. |
| Other UAE events | `around` in `data/events.json` |
| News | Refreshes itself three times a day through `.github/workflows/news.yml` |

Reports from members arrive in the `reports` collection in Firestore.

## Change the code

    npm install
    npm run build

Source is in `src/`. The build writes to `assets/`.

## Design

The look is based on the free "Phosphor" design from MotionSites. The 3D computer (`assets/pc.glb`) is the model that design supplies, from github.com/MahumSamar/crt-dive-studio-model. `src/pc.js` holds the 3D scene, `src/screens.js` what its screen shows, `src/home.js` the scroll story and `src/motion.js` smooth scrolling and page transitions.

## Admin, feedback and search

- `desertdevs7@gmail.com` is the admin. It is set in `config.json` (`adminEmail`) and enforced in `firestore.rules`; change both together, then publish the rules in the Firebase console.
- Signed in as the admin: registrations download from Events, the feedback inbox and reported posts are on `/feedback/`, and any post or message can be deleted.
- Feedback is saved in Firestore and emailed to `feedbackTo` through FormSubmit. The first message triggers a one-time confirmation email.
- Every section is a real page, written by `scripts/prerender.mjs` from `data/` and `src/pages.js`, with `sitemap.xml` and `llms.txt`. Run `npm run build` after changes. The news job reruns it.
- `.github/workflows/indexnow.yml` tells Bing and other IndexNow search engines when pages change.
