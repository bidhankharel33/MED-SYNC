# Connect this dashboard to the COPY Firebase project

This dashboard now uses the same Firebase project as `C:\Users\rijan\OneDrive\MED-SYNC_codes\COPY`:

- Project: `med-sync-5ae95`
- Live database root: `/medsync`
- Realtime nodes: `schedules`, `stock`, `deviceStatus`, and `events`
- Sign-in: Firebase Email/Password for guardians and patients
- Access: the existing COPY owner UID remains read/write; new accounts need manual approval

The dashboard adapts those records for this page's UI. It displays up to four schedules per compartment; schedule entries beyond those displayed remain in Firebase and are not changed when another slot is saved. Each schedule can list multiple medicines with the amount of that medicine in one pouch (`medications: [{name, quantityPerPouch}]`).

Medication stock is a separate shared inventory at `/medsync/medicationInventory`. Each medicine has one unit, remaining quantity, and low-stock threshold, shared across every slot that names it. The stock panel only manages those medicine records; pouch counts and pouch consumption are not managed there. A confirmed `dose_accessed` or `pouch_removed` event must include its `scheduleId`. An authenticated guardian dashboard client processes the event once using the inventory's `processedEventIds` ledger, deducts each configured amount, and writes the consumption summary to the activity event. Since this site does not deploy a trusted Cloud Function, inventory deductions wait until an authorized dashboard client is connected and has loaded the live data. The ESP32 firmware remains responsible for its device-side one-pouch-per-access behavior. Schedule saves preserve repeat days.

The inventory node has this shape:

```json
{
  "version": 1,
  "createdAtMs": 0,
  "medications": [
    { "id": "med_example", "name": "Example medicine", "unit": "tablets", "quantity": 30, "lowStockThreshold": 5 }
  ],
  "processedEventIds": {}
}
```

## What is configured

- `firebase-config.js` contains the public Web App settings from the COPY project.
- `.firebaserc` selects `med-sync-5ae95`.
- `database.rules.json` preserves the existing COPY owner and allows manually approved guardian (read/write) and patient (read-only) accounts through `/medsyncAccess/{uid}/role`.
- `firebase.json` assigns this website a separate Hosting site target so deploying it does not replace the COPY website.

## Enable sign-up and approve accounts

1. In Firebase Console, open **Authentication → Sign-in method** and enable **Email/Password**.
2. Deploy the site to its separate Hosting target as described below. Users can then choose **Sign in** or **Sign up**, and choose guardian or patient. Both roles use Firebase email/password; new accounts cannot read shared medicine data until approved.
3. Before allowing newly created accounts to access data, review and deploy the updated database rules from this folder:

   ```powershell
   firebase deploy --only database
   ```

   These rules keep `/medsyncAccess` private. Do not replace them with public rules or `auth != null` access.
4. In Firebase Console, open **Authentication → Users** and copy the new account's UID. In **Realtime Database → Data**, add:

   ```text
   medsyncAccess
     <account-UID>
       role: "guardian"
   ```

   Use `"patient"` for a patient account. Guardians can read and write `/medsync`; patients can read it only. Only a trusted project owner should edit this access list in the Firebase Console. The website itself cannot approve accounts.
   Each Firebase UID can have only one role. Use separate Firebase accounts for the guardian and patient.
5. Have the user sign in again. The dashboard reports permission errors persistently when the account is not approved; it also reports when the expected `/medsync` data is empty.

The app and this configuration do not contain a guardian password or admin/service-account key. Guardian and patient accounts use Firebase Email/Password. Patient accounts are read-only after manual approval; PIN-based login is not used.

## Deploy this website without replacing COPY

Use Node.js and the Firebase CLI from PowerShell:

```powershell
Set-Location C:\Users\rijan\Downloads\MED-SYNC
npm install -g firebase-tools
firebase login
firebase use med-sync-5ae95
firebase hosting:sites:create med-sync-5ae95-dashboard
firebase target:apply hosting medsync-website med-sync-5ae95-dashboard
firebase deploy --only hosting:medsync-website
```

If the Hosting site already exists, skip `firebase hosting:sites:create`. The last command deploys this page to a separate URL, usually `https://med-sync-5ae95-dashboard.web.app`, and leaves the COPY site's default Hosting content untouched. It does not deploy Realtime Database rules or Cloud Functions.

Open the deployed URL over HTTPS and sign in with the existing COPY account or a manually approved account. The dashboard reads `medsync/schedules`, `medsync/stock`, `medsync/medicationInventory`, `medsync/deviceStatus`, and the latest 150 `medsync/events` live. If reads fail, check Authentication → Email/Password, the account's `/medsyncAccess/{uid}/role`, and that the live rules were deployed.

## Important

- The database rule update changes access for the shared COPY project. Review it before deploying; the existing COPY owner's access is preserved.
- Never approve an account based only on a user-supplied email. Verify its UID in Firebase Authentication first.
- This Spark-compatible website does not deploy Cloud Functions.
- The dashboard is a viewer/editor for the `medsync` data schema. Keep the ESP32 and COPY dashboard as the authoritative source for device-specific behavior.
- `file://` is useful for a basic page preview, but Firebase Authentication should be tested through the HTTPS Hosting URL.
