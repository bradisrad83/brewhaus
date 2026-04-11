# Brewhaus — Full PRD Implementation Plan

## Context
The challenge requires: brewery listing, pagination/lazy loading, search, and a detail page — with room to embellish. A detailed PRD was provided specifying Pinia, Tailwind, and a full feature set. After discussion, we agreed to: keep plain CSS + CSS custom properties (no Tailwind), keep infinite scroll (not paginate), add Pinia scoped to favorites and toast, and build all embellishments iteratively piece by piece.

---

## Where We Stand Today

**Done:**
- Vue 3 Composition API throughout ✓
- Vue Router (home `/` + detail `/brewery/:id`) ✓
- Brewery listing with infinite scroll (IntersectionObserver) ✓
- Filters: name, city, state, type ✓
- `getBreweries` + `getBreweryById` in service layer ✓
- `BreweryCard` + `AppContainer` components ✓
- `BreweryDetailPage` (basic: name, type, address, phone, website) ✓
- Loading and error states (inline) ✓

**Missing / To Build:**
- Pinia (needed for favorites + toast)
- NavBar component
- TypeBadge component
- MapEmbed on detail page
- Favorites (heart icon, localStorage, filter chip)
- Near Me (Geolocation → `by_dist`)
- Random brewery ("Feeling Lucky?")
- Share button + Toast notification system
- CSS design tokens (variables for consistent palette)
- Updated `Brewery` type (API has `address_1`, `state_province`, `longitude/latitude` as number)

---

## Implementation Phases

> Execute one phase at a time. Verify before moving on.

---

### Phase 1 — Foundation
**Goal:** Install Pinia, add CSS design tokens, update types and service. No visible UI change.

- [ ] `npm install pinia` + wire into `main.ts`
- [ ] Add CSS custom properties to `src/style.css`
- [ ] Update `src/types/brewery.ts` to match live API (`address_1`, `state_province`, numeric coords)
- [ ] Add `getRandomBrewery()` to `src/services/breweryService.ts`
- [ ] Add `by_dist?: string` param to `getBreweries()`

**Verify:** App compiles and runs. No regressions.

---

### Phase 2 — Pinia Stores
**Goal:** Create shared stores for favorites and toasts.

- [ ] `src/stores/favorites.ts` — toggle + localStorage persistence
- [ ] `src/stores/toast.ts` — add/remove with 3s auto-dismiss

**Verify:** Pinia devtools tab visible. Stores callable.

---

### Phase 3 — Shared UI Components
**Goal:** Build reusable components used across pages.

- [ ] `src/components/NavBar.vue` — sticky amber bar, "Feeling Lucky?" stub
- [ ] `src/components/TypeBadge.vue` — pill badge with type color mapping
- [ ] `src/components/LoadingSpinner.vue` — accessible CSS spinner
- [ ] `src/components/ErrorState.vue` — message + retry button
- [ ] `src/components/EmptyState.vue` — zero results message
- [ ] `src/components/ToastStack.vue` — fixed top-right toast renderer
- [ ] Mount `<NavBar />` + `<ToastStack />` in `App.vue`

**Verify:** NavBar renders sticky. Toast fires from devtools.

---

### Phase 4 — BreweryCard Refactor
**Goal:** Enrich card with TypeBadge, favorites heart, colored top band, website link.

- [ ] 6px top color band by `brewery_type`
- [ ] `<TypeBadge>` replacing inline type text
- [ ] Heart icon — toggles `favoritesStore`, fills when favorited
- [ ] "Visit website" link with `@click.stop`
- [ ] Show `address_1` (replacing deprecated `street`)

**Verify:** Color bands render. Heart toggles and persists on reload. Website link doesn't trigger card nav.

---

### Phase 5 — HomePage Refactor
**Goal:** Add new components, Near Me, active filter chips, favorites filter.

- [ ] Remove `<h1>` (NavBar covers this)
- [ ] Replace inline states with `<LoadingSpinner>`, `<ErrorState>`, `<EmptyState>`
- [ ] "Near Me" button → geolocation → `by_dist` API call
- [ ] "Favorites" toggle chip — client-side filters to favorited IDs
- [ ] Active filter chips (dismissible) + "Clear all" button

**Verify:** Near Me prompts GPS. Favorites chip works. Filter chips dismiss.

---

### Phase 6 — Detail Page Refactor
**Goal:** Full field display, map embed, share button.

- [ ] Two-column layout (info left, map right; stacks on mobile)
- [ ] `<dl>` info panel: all fields, formatted phone, TypeBadge, coordinates
- [ ] `src/components/MapEmbed.vue` — iframe when coords present, text link otherwise
- [ ] Share button → clipboard → toast
- [ ] Page title: `Brewhaus — {brewery name}`

**Verify:** Map renders for breweries with coordinates. Share toast fires.

---

### Phase 7 — "Feeling Lucky?" Random Brewery
**Goal:** Wire NavBar button to navigate to a random brewery.

- [ ] `getRandomBrewery()` call on click
- [ ] Loading state on button while fetching
- [ ] Navigate to `/brewery/{id}` on success
- [ ] Toast on error

**Verify:** Each click navigates to a different brewery.

---

### Phase 8 — Polish & Accessibility
**Goal:** Final quality pass.

- [ ] `document.title` set on HomePage mount
- [ ] Visually-hidden `<label>` for all `<select>` elements
- [ ] `:focus-visible` ring styles on all interactive elements
- [ ] Confirm infinite scroll works end-to-end with all new filters

---

## Critical Files

| File | Status | Role |
|------|--------|------|
| `src/main.ts` | Exists | Add Pinia |
| `src/style.css` | Exists | CSS custom properties |
| `src/types/brewery.ts` | Exists | Update to live API shape |
| `src/services/breweryService.ts` | Exists | Add `getRandomBrewery`, `by_dist` |
| `src/stores/favorites.ts` | New | Favorites Pinia store |
| `src/stores/toast.ts` | New | Toast Pinia store |
| `src/components/NavBar.vue` | New | Sticky nav bar |
| `src/components/TypeBadge.vue` | New | Type pill badge |
| `src/components/LoadingSpinner.vue` | New | Accessible spinner |
| `src/components/ErrorState.vue` | New | Error display + retry |
| `src/components/EmptyState.vue` | New | Zero results message |
| `src/components/ToastStack.vue` | New | Toast renderer |
| `src/components/MapEmbed.vue` | New | Google Maps iframe |
| `src/components/BreweryCard.vue` | Refactor | Add badge, heart, band |
| `src/pages/HomePage.vue` | Refactor | New components + features |
| `src/pages/BreweryDetailPage.vue` | Refactor | Info panel + map |
| `src/App.vue` | Refactor | Add NavBar + ToastStack |
