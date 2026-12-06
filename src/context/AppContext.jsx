import { createContext, useContext, useState, useMemo, useCallback } from 'react'
import { NOTIFICATIONS } from '../services/mockData.js'

const AppContext = createContext(null)
export const useApp = () => useContext(AppContext)

export function AppProvider({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [notifications, setNotifications] = useState(NOTIFICATIONS)
  const markRead = useCallback((id) => setNotifications((n) => n.map((x) => (x.id === id ? { ...x, read: true } : x))), [])
  const markAllRead = useCallback(() => setNotifications((n) => n.map((x) => ({ ...x, read: true }))), [])
  const value = useMemo(() => ({ sidebarOpen, setSidebarOpen, notifications, markRead, markAllRead }), [sidebarOpen, notifications, markRead, markAllRead])
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
