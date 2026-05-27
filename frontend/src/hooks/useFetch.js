import { useState, useEffect, useCallback } from 'react'

export function useFetch(fetcher, deps = []) {
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await fetcher()
      setData(result)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, deps) // eslint-disable-line

  useEffect(() => { load() }, [load])

  return { data, loading, error, refetch: load }
}

export function usePolling(fetcher, intervalMs = 5000, deps = []) {
  const { data, loading, error, refetch } = useFetch(fetcher, deps)

  useEffect(() => {
    const timer = setInterval(refetch, intervalMs)
    return () => clearInterval(timer)
  }, [refetch, intervalMs])

  return { data, loading, error, refetch }
}
