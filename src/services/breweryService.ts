import apiClient from './apiClient'
import type { Brewery } from '../types/brewery'

const buildQuery = (params: Record<string, any>) => {
  const query = new URLSearchParams(params)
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