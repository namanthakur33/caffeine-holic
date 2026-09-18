# Caffeine Holic — standalone version (no Base44)

This version has its own backend (Firebase Firestore) instead of Base44's. Admin,
menu, business hours, and orders are all stored here and work independently.

## 1. How to use this with your existing project (no separate re-deploy step)

You do **not** need to create a new Vercel project or change your domain. Just
replace files inside your existing local `Caffeine Holic` folder, then push —
Vercel is already connected to your GitHub repo and will redeploy automatically.

1. In your existing local project folder, **delete these** (they're being replaced):
   `src/`, `api/` (if it exists), `.env.local`
2. Copy everything from this zip's `src/`, `api/`, `package.json`, `vite.config.js`,
   `vercel.json`, and `index.html` into your project folder (overwrite existing ones).
3. Keep your existing `.git` folder as-is — don't touch it.
4. Create a new `.env.local` (see step 3 below) with your real Firebase keys.
5. Run `npm install` (new dependencies were added: `firebase`).
6. `git add .`, `git commit -m "switch to Firebase backend"`, `git push`.

Vercel will pick up the push and redeploy automatically — no manual "Redeploy"
click, no separate project, no new domain.

## 2. Create a free Firebase project (5 minutes)

1. Go to https://console.firebase.google.com and sign in with any Google account.
2. Click **Add project**, name it (e.g. "caffeine-holic"), skip Google Analytics if asked.
3. Once created, click the **</> (web) icon** to register a web app. Name it anything.
4. Firebase shows a `firebaseConfig` object — copy those values into `.env.local`
   (see `.env.example` in this zip for the exact variable names).
5. In the left sidebar, go to **Build > Firestore Database > Create database**.
   Choose **Start in production mode**, pick any region close to India.
6. After it's created, go to the **Rules** tab and paste this (allows the app to
   read/write its own data — fine for a small single-business app):

   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /{document=**} {
         allow read, write: if true;
       }
     }
   }
   ```

   Click **Publish**. (This is intentionally open so the app works without a
   login system for customers. If you later add real authentication, tighten
   these rules.)

## 3. Add environment variables

Copy `.env.example` to `.env.local` and fill in your Firebase values. Then add
the **same** variables in Vercel: Project → Settings → Environment Variables →
Production. At minimum you need the six `VITE_FIREBASE_*` ones.

## 4. WhatsApp & email order notifications (optional)

These are optional — the app works fully without them. If you want automatic
alerts the moment an order comes in:

**WhatsApp** (official Meta Cloud API — free, but requires a Meta developer
account and business verification, same process as before):
- Set `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `NOTIFY_WHATSAPP_TO`
  in Vercel's Environment Variables (no `VITE_` prefix — these stay server-side).

**Email** (via Resend, resend.com — free tier, just an email signup, no card):
- Sign up at resend.com, get an API key.
- Set `RESEND_API_KEY`, `NOTIFY_EMAIL_TO`, `NOTIFY_EMAIL_FROM` in Vercel.

Leave any of these blank and that notification channel is simply skipped —
nothing breaks.

## 5. Admin access

Go to `/` and click **Admin** in the footer. Default passcode: `holic2026`
(change it immediately from Settings once logged in). This is a simple shared
passcode, not a full authentication system — fine for a small trusted team,
not for storing sensitive data.

## What changed from the Base44 version

- All data (products, business hours, payment settings, admin passcode, orders)
  now lives in your own Firestore database — nothing calls Base44 anymore.
- Orders update in real time across devices (the admin dashboard sees new
  orders within a second, no polling/refresh needed).
- Notifications are wired up but off by default until you add the optional
  keys above.
