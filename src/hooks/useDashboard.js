import { useEffect, useState } from 'react'
import { getDashboard } from '../services/dashboardService.js'

export default function useDashboard({ range, region }) {
  const [state, setState] = useState({ data: null, loading: true })
  useEffect(() => {
    let live = true
    setState((s) => ({ ...s, loading: true }))
    getDashboard({ range, region }).then((data) => live && setState({ data, loading: false }))
    return () => { live = false }
  }, [range, region])
  return state
}
