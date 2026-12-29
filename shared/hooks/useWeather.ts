import { useEffect, useState } from 'react'
import type { ProfileContent } from '../content'

export interface WeatherSnapshot {
  temperature: number
  label: string
  isDay: boolean
}

export type WeatherState =
  | { status: 'unconfigured' }
  | { status: 'loading' }
  | { status: 'ready'; data: WeatherSnapshot }
  | { status: 'error' }

const CACHE_TTL = 15 * 60 * 1000

function weatherLabel(code: number): string {
  if (code === 0) return 'Clear'
  if (code === 1) return 'Mainly clear'
  if (code === 2) return 'Partly cloudy'
  if (code === 3) return 'Overcast'
  if (code === 45 || code === 48) return 'Fog'
  if (code >= 51 && code <= 57) return 'Drizzle'
  if (code >= 61 && code <= 67) return 'Rain'
  if (code >= 71 && code <= 77) return 'Snow'
  if (code >= 80 && code <= 82) return 'Showers'
  if (code === 85 || code === 86) return 'Snow showers'
  if (code >= 95) return 'Thunderstorm'
  return 'Unsettled'
}

function cacheKey(latitude: number, longitude: number): string {
  return `main-weather-v1:${latitude.toFixed(2)},${longitude.toFixed(2)}`
}

function readCache(key: string): WeatherSnapshot | null {
  try {
    const raw = window.sessionStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { savedAt: number; data: WeatherSnapshot }
    if (!parsed || Date.now() - parsed.savedAt > CACHE_TTL) return null
    if (typeof parsed.data?.temperature !== 'number' || typeof parsed.data?.label !== 'string') return null
    return parsed.data
  } catch {
    return null
  }
}

export function useWeather(location: ProfileContent['location']) {
  const latitude = location.latitude
  const longitude = location.longitude
  const configured =
    typeof latitude === 'number' &&
    typeof longitude === 'number' &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    Math.abs(latitude) <= 90 &&
    Math.abs(longitude) <= 180

  const [nonce, setNonce] = useState(0)
  const [state, setState] = useState<WeatherState>(() => (configured ? { status: 'loading' } : { status: 'unconfigured' }))

  useEffect(() => {
    if (!configured) {
      setState({ status: 'unconfigured' })
      return
    }

    const key = cacheKey(latitude, longitude)
    if (nonce === 0) {
      const cached = readCache(key)
      if (cached) {
        setState({ status: 'ready', data: cached })
        return
      }
    }

    const controller = new AbortController()
    setState({ status: 'loading' })

    const params = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      current: 'temperature_2m,weather_code,is_day',
      timezone: 'auto',
    })

    fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`Weather request failed with ${response.status}`)
        return (await response.json()) as {
          current?: { temperature_2m?: number; weather_code?: number; is_day?: number }
        }
      })
      .then((payload) => {
        const current = payload.current
        if (!current || typeof current.temperature_2m !== 'number' || typeof current.weather_code !== 'number') {
          throw new Error('Weather response is incomplete')
        }
        const snapshot: WeatherSnapshot = {
          temperature: Math.round(current.temperature_2m),
          label: weatherLabel(current.weather_code),
          isDay: current.is_day !== 0,
        }
        setState({ status: 'ready', data: snapshot })
        try {
          window.sessionStorage.setItem(key, JSON.stringify({ savedAt: Date.now(), data: snapshot }))
        } catch {
          // Caching is optional.
        }
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        setState({ status: 'error' })
      })

    return () => controller.abort()
  }, [configured, latitude, longitude, nonce])

  return {
    state,
    retry: () => setNonce((value) => value + 1),
  }
}
