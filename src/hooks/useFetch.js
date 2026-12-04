import { useCallback, useEffect, useState } from 'react'

// `fetcher` must be referentially stable: a module-level function,
// or an inline function wrapped in useCallback at the call site.
export default function useFetch(fetcher) {
  const [state, setState] = useState({ data: null, loading: true, error: null })

  const refetch = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: null }))
    try {
      const data = await fetcher()
      setState({ data, loading: false, error: null })
    } catch (error) {
      setState((s) => ({ ...s, loading: false, error }))
    }
  }, [fetcher])

  useEffect(() => {
    refetch()
  }, [refetch])

  return { ...state, refetch }
}
