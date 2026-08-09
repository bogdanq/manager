import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth'
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { auth } from '../lib/firebase'

type AuthContextValue = {
  user: User | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let settled = false

    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      settled = true
      setUser(nextUser)
      setLoading(false)
    })

    // iOS Safari иногда не отдаёт callback IndexedDB — не держим спиннер вечно
    const timeout = window.setTimeout(() => {
      if (!settled) setLoading(false)
    }, 8000)

    return () => {
      unsubscribe()
      window.clearTimeout(timeout)
    }
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      async login(email, password) {
        await signInWithEmailAndPassword(auth, email.trim(), password)
      },
      async register(email, password) {
        await createUserWithEmailAndPassword(auth, email.trim(), password)
      },
      async logout() {
        await signOut(auth)
      },
    }),
    [user, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth должен использоваться внутри AuthProvider')
  }
  return context
}
