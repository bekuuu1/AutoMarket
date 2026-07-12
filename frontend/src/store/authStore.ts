import { create } from 'zustand'

interface User {
  id: string
  email: string
  full_name: string
  avatar_url?: string
  role: string
  is_verified: boolean
}

interface AuthState {
  user: User | null
  token: string | null
  setAuth: (user: User, token: string) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  setAuth: (user, token) => {
    // Save to localStorage manually
    localStorage.setItem('auth_token', token)
    localStorage.setItem('auth_user', JSON.stringify(user))
    set({ user, token })
  },
  logout: () => {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')
    set({ user: null, token: null })
  },
}))

// Rehydrate from localStorage on app load
const savedToken = localStorage.getItem('auth_token')
const savedUser = localStorage.getItem('auth_user')
if (savedToken && savedUser) {
  useAuthStore.setState({
    token: savedToken,
    user: JSON.parse(savedUser),
  })
}