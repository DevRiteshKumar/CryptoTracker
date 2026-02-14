# CryptoTracker – Crypto / Metals Portfolio Tracker

A React Native (Expo) app where users can **sign up**, **search for crypto assets**, and maintain a **personal watchlist** with **live price updates** from the CoinGecko API.

---

## Table of contents

- [Features](#features)
- [Setup and installation](#setup-and-installation)
- [Tech stack](#tech-stack)
- [App screens](#app-screens)
- [Architecture decisions](#architecture-decisions)
- [Trade-offs](#trade-offs)
- [What I would improve with more time](#what-i-would-improve-with-more-time)
- [Screen recording checklist](#screen-recording-checklist)

---

## Features

| Area | Description |
|------|-------------|
| **Authentication** | Email/password signup and login; secure token storage (`expo-secure-store`); auth state persists across app restarts; protected routes (main app only when logged in); logout clears sensitive data. |
| **API** | [CoinGecko API](https://www.coingecko.com/en/api) for cryptocurrency prices (no API key required). |
| **Search** | Search assets by name or symbol (e.g. `bitcoin`, `btc`) in the Explore tab. |
| **Watchlist** | Add/remove assets from a personal watchlist; list persists locally (`AsyncStorage`). |
| **Live prices** | Current price and 24h change with visual indicators (↑ green / ↓ red). |
| **Pull-to-refresh** | Refresh watchlist prices from the API on the Watchlist tab. |

---

## Setup and installation

**Requirements:** Node 18+, npm, Expo CLI (or `npx expo`). Android/iOS simulator or [Expo Go](https://expo.dev/go) for running on device.

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Start the app**

   ```bash
   npx expo start
   ```

3. **Run on a device or simulator**

   - Scan the QR code with **Expo Go** (Android / iOS), or  
   - Press `a` for Android emulator, `i` for iOS simulator, `w` for web.

No environment variables or API keys are needed; the app uses the public CoinGecko API.

---

## Tech stack

| Category | Choice |
|----------|--------|
| Framework | **Expo** (SDK 54) with **Expo Router** (file-based routing) |
| UI | React Native core components, themed text/view, Safe Area |
| Auth storage | **expo-secure-store** (token and demo user) |
| Watchlist storage | **@react-native-async-storage/async-storage** |
| API | CoinGecko public API (`/coins/markets`) |
| Navigation | Expo Router stacks and tabs; redirects for protected routes |

---

## App screens

| Screen | Purpose |
|--------|--------|
| **Login** | Email/password sign in; link to Sign up. |
| **Sign up** | Email, password, confirm password; link to Login. |
| **Watchlist (tab)** | List of watched coins with live price and 24h % change; pull-to-refresh; logout. |
| **Explore (tab)** | Search bar + list of top market cap coins; add/remove from watchlist. |

After login, the app shows the tab navigator (Watchlist + Explore). Unauthenticated users are redirected to the Login screen.

---

## Architecture decisions

- **Expo Router + file-based routing**  
  Routes are defined by the `app/` directory: `(auth)` for login/signup, `(tabs)` for the main app. Protected access is enforced by redirecting unauthenticated users in the tabs layout.

- **Local demo auth (no backend)**  
  For this take-home, auth is simulated in `services/auth.ts`: credentials and token are stored locally with `expo-secure-store`. The same interface (`signIn`, `signUp`, `signOut`, `getStoredToken`) can later be replaced with a real backend.

- **Auth context**  
  `contexts/AuthContext.tsx` holds auth state (`user`, `token`, `status`) and actions. The root layout wraps the app in `AuthProvider` and shows a loading state until stored auth is restored.

- **Watchlist Context & Hook**  
  `contexts/WatchlistContext.tsx` provides global state for the watchlist, ensuring instant updates across the app. `hooks/useWatchlist.ts` consumes this context to expose `add`, `remove`, `toggle`, and `isInWatchlist`.

- **API layer**  
  `services/coingecko.ts` provides typed functions: `fetchTopMarketCoins()` for Explore and `fetchMarketCoinsByIds(ids)` for Watchlist. This keeps fetch logic out of components and makes it easy to mock in tests.

---

## Trade-offs

- **Local-only auth vs real backend**  
  Chose local-only for simplicity and so the app runs without a server. Trade-off: not suitable for production (e.g. no password hashing, no multi-device sync).

- **Client-side search**  
  Top ~100 coins are fetched once and filtered by name/symbol in memory. Simple and fast for this scope; not a full search over all coins.

- **Minimal design system**  
  Themed components and shared colors; no full design library. Keeps the app light and focused on the assignment requirements.

---

## What I would improve with more time

- **Production auth**  
  Real backend with JWTs, password hashing, validation, and flows like forgot password / email verification.

- **Portfolio value**  
  Let users enter holdings per asset and show total portfolio value and basic PnL.

- **Offline and resilience**  
  Cache last prices for offline viewing, offline banner, retry logic, and optimistic updates for watchlist with rollback on failure.

- **Tests**  
  Unit tests for `useWatchlist` and the CoinGecko service (mocked fetch); simple flow tests for login and watchlist.

- **Polish**  
  Small animations (e.g. when adding/removing from watchlist), skeleton loaders, and smoother auth ↔ main app transitions.

---

## Screen recording checklist

Use this when recording the demo:

1. **Auth** – Open app → Sign up with email/password → land on Watchlist tab.
2. **Persistence** – Close app, reopen → still logged in, watchlist unchanged.
3. **Explore** – Go to Explore tab → search e.g. `bitcoin` or `btc` → add a few coins to watchlist.
4. **Watchlist** – Open Watchlist tab → show live prices and 24h % (green ↑ / red ↓) → pull to refresh.
5. **Logout** – Tap Logout → redirect to Login → confirm tabs are not accessible until logged in again.

---

## License

Private / take-home assignment. Not for production use as-is.
