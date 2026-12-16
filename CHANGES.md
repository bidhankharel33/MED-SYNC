# Changes

## Bug fix: login redirected to a file that does not exist
- `MED-SYNC-login.html`: after a successful sign-in the page went to `MED-SYNC.html` (no such file). It now goes to `index.html` via a single `DASHBOARD_URL` constant (`finishLogin()`), using `location.replace()` so Back does not return to the login page.
- `MED-SYNC-login.html`: the logo link also pointed to `MED-SYNC.html`; now `index.html`.

## Improvements
- Login page skips itself when a valid Firebase session already exists. It is suppressed while a sign-in/sign-up is running (`authBusy`) so the role is saved first and sign-up is not interrupted.
- `index.html`: when it rejects a session it redirects to `MED-SYNC-login.html?reason=session-error`, which prevents a redirect loop.
- Removed the public demo sign-in option and the `?demo=1` authentication bypass. The local sample-data fallback remains available only when Firebase is not configured.
- `firebase.json`: `rule.json` and `*.md` are no longer published by Hosting; added basic security headers and `no-cache` for HTML so users do not get stale pages after a deploy.

## Left unchanged — please review
- `rule.json` is a different rule set (`/users/...`) that does not match the `/medsync` path this dashboard uses. Deploy `database.rules.json`, not `rule.json`.
- The role (guardian/patient) shown in the UI is read from `sessionStorage`, so it is per-tab. Database rules still enforce real permissions.
- `.firebaserc` maps target `medsync-website` to site `med-sync-5ae95-dashboard`; make sure that Hosting site exists in your Firebase project.
