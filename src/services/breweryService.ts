import apiClient from './apiClient'
import type { Brewery } from '../types/brewery'

const buildQuery = (params: Record<string, any>) => {
  // Filter out undefined/null so they don't serialize as literal "undefined"/"null"
  const clean = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v != null)
  )
  const query = new URLSearchParams(clean)
  return query.toString() ? `?${query.toString()}` : ''
}

export const getBreweries = (params: {
  page?: number
  per_page?: number
  by_name?: string
} = {}): Promise<Brewery[]> => {
  return apiClient.get<Brewery[]>(`/breweries${buildQuery(params)}`)
}

export const getBreweryById = (id: string): Promise<Brewery> => {
  return apiClient.get<Brewery>(`/breweries/${id}`)
}

export const searchBreweries = (query: string, per_page = 10): Promise<Brewery[]> => {
  return apiClient.get<Brewery[]>(`/breweries/search${buildQuery({ query, per_page })}`)
}