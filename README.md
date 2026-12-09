# Sliceline 🍕

An online pizza ordering app. Browse the menu, customize items (toppings for
pizzas, a choice for drinks), log in with Google, and check out. Each order is
saved to Firebase Realtime Database, and a Cloud Function emails the customer
a receipt.

Built with React 19, Vite, styled-components and the Firebase JS SDK.

## Requirements

- Node.js 22.12 or newer
- A Firebase project on the **Blaze** plan (Cloud Functions and secrets need it)
- The Firebase CLI: `npm install -g firebase-tools`

## Run it locally

```sh
npm install
npm run dev        # http://localhost:5173
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run the app tests (Vitest + Testing Library) |
| `npm run lint` | Lint with ESLint |
| `cd functions && npm test` | Run the email function's tests |

## Firebase setup

1. In the Firebase console, make sure **Realtime Database** is enabled and
   **Authentication → Sign-in method → Google** is turned on. Add your hosting
   domain under **Authentication → Settings → Authorized domains**.
2. Create a Gmail [app password](https://myaccount.google.com/apppasswords) for
   the account that sends receipts, then store both values as secrets:

   ```sh
   firebase functions:secrets:set GMAIL_EMAIL
   firebase functions:secrets:set GMAIL_APP_PASSWORD
   ```

3. Install the function's dependencies and deploy everything:

   ```sh
   cd functions && npm install && cd ..
   npm run build
   firebase deploy
   ```

The web config in `src/firebase.js` is public by design. Access is controlled
by `database.rules.json`: only a signed-in user can create an order, only
under their own user ID and email address, and nobody can read orders from
the browser.
