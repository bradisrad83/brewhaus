---
name: brewery-api
description: Load full Open Brewery DB API reference into context. Use when building features against the brewery API, adding new endpoints, extending the Brewery type, or checking available filters and params.
---

# Open Brewery DB API Reference

**Base URL:** `https://api.openbrewerydb.org/v1` — no authentication required.

---

## Endpoints

### `GET /breweries`
List breweries. Supports filtering, pagination, and sorting.

```
GET /breweries?by_name=dog&page=1&per_page=10
```

Returns: `Brewery[]`

---

### `GET /breweries/{id}`
Fetch a single brewery by its OBDB ID.

```
GET /breweries/b54b16e1-ac3b-4bff-a11f-f7ae4ddc27e7
```

Returns: `Brewery`

---

### `GET /breweries/search`
Full-text search by name. Uses `query` param (not `by_name`). Partial, case-insensitive matching.

```
GET /breweries/search?query=dog+fish&per_page=5
```

Returns: `Brewery[]` (empty array if no matches)

> **Distinct from `by_name`:** `/breweries/search` is a dedicated search endpoint with broader full-text matching. `by_name` on `/breweries` is a filter on the list endpoint.

---

### `GET /breweries/random`
Fetch one or more random breweries.

```
GET /breweries/random?size=3
```

| Param | Type    | Default | Max |
|-------|---------|---------|-----|
| size  | integer | 1       | 50  |

Returns: `Brewery` when size=1, `Brewery[]` when size>1

---

### `GET /breweries/meta`
Aggregate counts. Accepts the same filter params as `GET /breweries`.

```
GET /breweries/meta?by_state=california&by_type=micro
```

Returns:
```json
{ "total": 142, "page": 1, "per_page": 50 }
```

---

## Query Parameters (`/breweries` and `/breweries/meta`)

### Filters

| Param        | Type   | Description                                                                   |
|--------------|--------|-------------------------------------------------------------------------------|
| `by_city`    | string | Filter by city name. Case-insensitive; spaces or underscores accepted.        |
| `by_state`   | string | Filter by full state name (e.g. `new_york`). No abbreviations.                |
| `by_country` | string | Filter by country. Case-insensitive.                                          |
| `by_postal`  | string | Filter by ZIP/postal code. Supports 5-digit or postal+4 format.               |
| `by_name`    | string | Filter by brewery name. Partial matching.                                     |
| `by_ids`     | string | Filter by multiple IDs. Comma-separated list.                                 |
| `by_type`    | string | Filter by brewery type. See valid types below.                                |
| `by_dist`    | string | Sort by distance from coordinates. Format: `lat,lng`. Mutually exclusive with `sort`. |

### Pagination

| Param      | Type    | Default | Max |
|------------|---------|---------|-----|
| `page`     | integer | 1       | —   |
| `per_page` | integer | 50      | 200 |

### Sorting

| Param  | Type   | Description                                                                    |
|--------|--------|--------------------------------------------------------------------------------|
| `sort` | string | Sort by field with direction. Example: `name asc`, `city desc`. Mutually exclusive with `by_dist`. |

---

## Brewery Object Schema (live API)

```typescript
{
  id:             string
  name:           string
  brewery_type:   string          // see valid types below
  address_1:      string | null   // primary street address
  address_2:      string | null   // apartment / suite
  address_3:      string | null   // tertiary address line
  city:           string
  state_province: string          // full state or province name
  postal_code:    string | null
  country:        string
  phone:          string | null
  website_url:    string | null
  longitude:      number | null
  latitude:       number | null

  // Deprecated — still returned by API for backwards compatibility
  street:         string | null   // use address_1 instead
  state:          string          // use state_province instead
}
```

---

## Valid `brewery_type` Values

| Value        | Description                              |
|--------------|------------------------------------------|
| `micro`      | Small brewery producing < 15,000 barrels |
| `nano`       | Very small brewery                       |
| `regional`   | Regional craft brewery                   |
| `brewpub`    | Brewery with on-site restaurant          |
| `planning`   | Brewery in planning phase                |
| `contract`   | Contract brewery                         |
| `proprietor` | Proprietor brewery                       |
| `closed`     | Permanently closed                       |

> Deprecated (may still appear in data): `large`, `bar`

---

## Type Drift — `src/types/brewery.ts` vs Live API

The current TypeScript type does not fully match the API response. Known gaps:

| Issue          | Project (`brewery.ts`)      | Live API                              |
|----------------|-----------------------------|---------------------------------------|
| Street address | `street: string \| null`    | Deprecated. API uses `address_1`      |
| State field    | `state: string`             | Deprecated. API uses `state_province` |
| Coordinates    | `longitude: string \| null` | API returns `number \| null`          |
| Coordinates    | `latitude: string \| null`  | API returns `number \| null`          |
| Missing fields | —                           | `address_2`, `address_3`, `state_province` not in type |

When extending the type or adding new features, prefer the live API field names.

---

## Current Service Coverage (`src/services/breweryService.ts`)

| Endpoint                | Implemented | Function                              |
|-------------------------|-------------|---------------------------------------|
| `GET /breweries`        | Yes         | `getBreweries({ page, per_page, by_name })` |
| `GET /breweries/{id}`   | Yes         | `getBreweryById(id)`                  |
| `GET /breweries/search` | Yes         | `searchBreweries(query, per_page)`    |
| `GET /breweries/random` | No          | —                                     |
| `GET /breweries/meta`   | No          | —                                     |
| Full filter params      | No          | Only `by_name` wired up on list endpoint |

The `buildQuery` helper already handles arbitrary params — adding new service functions only requires passing additional keys to it.
