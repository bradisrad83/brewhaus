# Brewhaus — Project Walkthrough

Reference document for discussing this project in a coding challenge review.

---

## The Brief

Build a brewery browser using the Open Brewery DB API with:
- Brewery listing page
- Search / filtering
- Pagination or lazy loading
- Brewery detail page

Everything beyond that was an embellishment opportunity.

---

## High-Level Architecture

```
src/
├── pages/        → Route-level components (one per route)
├── components/   → Reusable UI pieces
├── services/     → All API communication
├── stores/       → Global shared state (Pinia)
├── types/        → TypeScript interfaces
└── router/       → Route definitions
```

The app follows a clear separation of concerns:
- **Pages** own layout and orchestration logic
- **Components** are dumb/presentational where possible
- **Services** are the only place that talks to the API
- **Stores** hold cross-component state (favorites, toasts)

---

## Key Architectural Decisions

### 1. Plain CSS over Tailwind
The PRD suggested Tailwind. We chose plain CSS with custom properties (design tokens) instead. Reasoning: Tailwind adds build complexity and a learning curve for reviewers. Custom properties gave us a consistent design system (`--color-amber`, `--radius`, etc.) without any dependency. Every component uses `<style scoped>` so styles are isolated by default.

### 2. Pinia scoped narrowly
Pinia was added only where cross-component shared state was genuinely needed — favorites (shared between the card list and detail page) and toasts (fired from anywhere, rendered in one place). Everything else is local `ref` state inside the component that owns it. This keeps the stores small and purposeful.

### 3. No Axios — native fetch
The project uses a thin `apiClient.ts` wrapper around the native `fetch` API. It handles the base URL and throws on non-2xx responses. No external HTTP library needed — the API is simple GET requests only.

### 4. Infinite scroll over pagination
Used `IntersectionObserver` to detect when the user reaches the bottom of the list and automatically load the next page. This is more modern and feels better than numbered pagination for a browse-style UI.

### 5. Filters synced to the URL
All filter state (name, city, state, type, favorites toggle) is reflected in the URL as query params (e.g. `/?state=florida&type=micro`). This gives three benefits for free: the browser back button restores your search, links are shareable, and page refresh preserves state.

---

## The API Layer

**File:** `src/services/breweryService.ts`

The Open Brewery DB exposes several endpoints. We use three:

| Function | Endpoint | Used for |
|----------|----------|----------|
| `getBreweries(params)` | `GET /breweries` | Listing with filters + pagination |
| `getBreweryById(id)` | `GET /breweries/:id` | Detail page |
| `getRandomBrewery()` | `GET /breweries/random` | "Feeling Lucky?" |

**Key decision on filters:** The API has two filter surfaces — `GET /breweries` (supports `by_name`, `by_city`, `by_state`, `by_type`, `by_dist`) and `GET /breweries/search` (full-text `query` param). We chose to use only the list endpoint with explicit filter params because:
- All four filters compose together on one request
- `by_dist` for Near Me also composes with the other filters
- The search endpoint doesn't support `by_type`, making it incompatible

**`buildQuery` helper:** Strips `undefined`/empty values before building URLSearchParams, so only active filters appear in the request.

**Random brewery fix:** The `/breweries/random` endpoint always returns an array, even when fetching one. We unwrap `results[0]` in the service so callers get a single `Brewery` object.

---

## State Management

### Favorites Store (`src/stores/favorites.ts`)
- Stores a `Set<string>` of favorited brewery IDs
- Hydrates from `localStorage` on initialization
- `toggle(id)` adds or removes, then serializes back to localStorage
- `isFavorite(id)` is called per-card to determine heart fill state
- Both `BreweryCard` and `BreweryDetailPage` read from the same store — they stay in sync automatically

### Toast Store (`src/stores/toast.ts`)
- `add(message, type)` pushes a toast and sets a 3-second auto-dismiss timer
- `remove(id)` removes it immediately (also wired to click)
- `ToastStack.vue` is mounted once in `App.vue` and reads from this store — any component can fire a toast without prop drilling

---

## Infinite Scroll

**File:** `src/pages/HomePage.vue`

Uses the browser's `IntersectionObserver` API to watch a 1px sentinel `<div>` at the bottom of the list. When it enters the viewport (with a 200px lookahead margin), the next page is fetched and appended to the list.

**Race condition protection:** Every fetch call increments a `requestId` counter. When results come back, we check if the ID still matches before updating state. This prevents stale responses from overwriting newer ones when filters change quickly.

**Debouncing:** Text input filters (name, city, state) are debounced at 350ms so we don't fire an API call on every keystroke. The type dropdown fires immediately since it's a deliberate selection.

---

## Component Breakdown

### `BreweryCard.vue`
The most feature-rich component. Handles:
- Color band at the top keyed by `brewery_type`
- `TypeBadge` pill with type-specific color
- Heart button wired to `useFavoritesStore` — fills red when favorited, persists on reload
- "Visit website" link with `@click.stop` to prevent card navigation
- `tabindex="0"` + `role="button"` + `@keydown.enter` for keyboard accessibility (since it's a `<div>` with nested interactive elements, a native `<button>` would cause invalid nested HTML)

### `MapEmbed.vue`
- If lat/lng are present: embeds a Google Maps iframe using coordinates
- If only address is available: embeds using the address as a search query
- Falls back gracefully — no broken iframe states

### `NavBar.vue`
- "Brewhaus" brand uses `router.back()` (not `router.push('/')`) when on a non-home page — this preserves the filter query params in history
- "Feeling Lucky?" calls `getRandomBrewery()`, shows a spinner during fetch, navigates on success, toasts on error

### `ToastStack.vue`
Fixed-position overlay in the top-right corner. Reads directly from the toast store. Toasts slide in via CSS animation, auto-dismiss after 3 seconds, or dismiss on click.

---

## Routing

Two routes, both using HTML5 history mode (clean URLs, no `#`):

```
/              → HomePage
/brewery/:id   → BreweryDetailPage
```

The detail page watches `route.params.id` so that navigating from one detail page to another (e.g. repeated "Feeling Lucky?" clicks) reloads the content without remounting the component.

---

## Accessibility Decisions

- `:focus-visible` ring in amber applied globally — keyboard users always know where focus is, mouse users never see a distracting ring
- Visually-hidden `<label>` for the type `<select>` — screen readers announce the field correctly
- `BreweryCard` is keyboard-reachable via `tabindex="0"` with `@keydown.enter` for activation
- `LoadingSpinner` has `role="status"` and `aria-label="Loading"` for screen reader announcements
- `aria-label` on the heart button describes the current state ("Add to favorites" / "Remove from favorites")

---

## Things Worth Mentioning in a Review

1. **Filter URL persistence** — most candidates don't think about back-button UX. Syncing state to query params solves it cleanly.
2. **Race condition protection** — the `requestId` pattern prevents stale API responses from corrupting state when filters change mid-flight.
3. **Two-endpoint tradeoff** — consciously chose the list endpoint over the search endpoint for composability, and can explain why.
4. **Pinia used deliberately** — not added as a default, only where cross-component state was genuinely needed.
5. **No external UI libraries** — CSS custom properties give a consistent design system with zero dependency overhead.
6. **Keyboard accessibility** — went beyond the obvious and caught that clickable `<div>` cards are invisible to keyboard users.
