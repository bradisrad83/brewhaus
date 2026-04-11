import apiClient from './apiClient'
import type { Brewery } from '../types/brewery'

const buildQuery = (params: Record<string, string | number | undefined>) => {
  const clean = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value != null && value !== '')
  )

  const query = new URLSearchParams(
    Object.entries(clean).map(([key, value]) => [key, String(value)])
  )

  return query.toString() ? `?${query.toString()}` : ''
}

export const getBreweries = (params: {
  page?: number
  per_page?: number
  by_name?: string
  by_city?: string
  by_state?: string
  by_type?: string
  by_dist?: string
} = {}): Promise<Brewery[]> => {
  return apiClient.get<Brewery[]>(`/breweries${buildQuery(params)}`)
}

export const getBreweryById = (id: string): Promise<Brewery> => {
  return apiClient.get<Brewery>(`/breweries/${id}`)
}

export const getRandomBrewery = async (): Promise<Brewery> => {
  const results = await apiClient.get<Brewery[]>('/breweries/random')
  return results[0]
}