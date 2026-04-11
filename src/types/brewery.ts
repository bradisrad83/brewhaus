export interface Brewery {
  id: string
  name: string
  brewery_type: string
  address_1: string | null
  address_2: string | null
  address_3: string | null
  city: string
  state_province: string
  postal_code: string | null
  country: string
  phone: string | null
  website_url: string | null
  longitude: number | null
  latitude: number | null

  // Deprecated — still returned by API for backwards compatibility
  street: string | null
  state: string
}
