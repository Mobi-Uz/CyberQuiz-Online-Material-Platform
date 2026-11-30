import { useCallback, useEffect, useState } from "react"

export function useLoad<T>(fn: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(true)
  const load = useCallback(() => {
    setLoading(true)
    fn().then((d) => { setData(d); setError("") })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(load, [load])
  return { data, error, loading, reload: load }
}