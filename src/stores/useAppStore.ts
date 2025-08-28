import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Tool, User, ToastMessage } from '../types'

interface AppStore {
  // User state
  user: User | null
  setUser: (user: User) => void
  clearUser: () => void
  
  // UI state
  activeTool: Tool
  setActiveTool: (tool: Tool) => void
  sidebarOpen: boolean
  setSidebarOpen: (open: boolean) => void
  sidebarHidden: boolean
  setSidebarHidden: (hidden: boolean) => void
  
  // Toast state
  toasts: ToastMessage[]
  addToast: (toast: Omit<ToastMessage, 'id'>) => void
  removeToast: (id: string) => void
  
  // Theme state
  theme: 'dark' | 'light' | 'system'
  setTheme: (theme: 'dark' | 'light' | 'system') => void
}

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      // User state
      user: null,
      setUser: (user) => set({ user }),
      clearUser: () => set({ user: null }),
      
      // UI state
      activeTool: 'chat',
      setActiveTool: (tool) => set({ activeTool: tool }),
      sidebarOpen: false,
      setSidebarOpen: (open) => set({ sidebarOpen: open }),
      sidebarHidden: false,
      setSidebarHidden: (hidden) => set({ sidebarHidden: hidden }),
      
      // Toast state
      toasts: [],
      addToast: (toast) => {
        const id = Math.random().toString(36).substr(2, 9)
        const newToast = { ...toast, id }
        set({ toasts: [...get().toasts, newToast] })
        
        // Auto remove toast after duration
        setTimeout(() => {
          get().removeToast(id)
        }, toast.duration || 5000)
      },
      removeToast: (id) => {
        set({ toasts: get().toasts.filter(t => t.id !== id) })
      },
      
      // Theme state
      theme: 'dark',
      setTheme: (theme) => set({ theme }),
    }),
    {
      name: 'alpha001-app-store',
      partialize: (state) => ({
        user: state.user,
        activeTool: state.activeTool,
        sidebarHidden: state.sidebarHidden,
        theme: state.theme,
      }),
    }
  )
)
