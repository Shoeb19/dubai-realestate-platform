
import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from 'react'

import {
  loginUser,
  getCurrentUser,
  getRefreshToken,
  setTokens,
  clearAccessToken,
  hasAccessToken,
  default as api,
} from '../api/client'


interface User {
  id: number
  full_name: string
  email: string
  role: string
  is_active: boolean
}


interface AuthContextType {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}


const AuthContext = createContext<AuthContextType | undefined>(
  undefined
)


export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)


  // Restore session when application starts
  useEffect(() => {
    async function restoreSession() {
      if (!hasAccessToken()) {
        setIsLoading(false)
        return
      }

      try {
        const currentUser = await getCurrentUser()
        setUser(currentUser)

      } catch (error) {
        console.error('Session restoration failed:', error)

        clearAccessToken()
        setUser(null)

      } finally {
        setIsLoading(false)
      }
    }

    restoreSession()
  }, [])


  // Login function
  async function login(email: string, password: string) {
    const response = await loginUser(email, password)

    setTokens(
      response.access_token,
      response.refresh_token
    )

    setUser(response.user)
  }


  // Logout function
  async function logout() {
    const refreshToken = getRefreshToken()

    try {
      if (refreshToken) {
        await api.post('/api/auth/logout', {
          refresh_token: refreshToken,
        })
      }

    } catch (error) {
      console.error('Backend logout failed:', error)

    } finally {
      clearAccessToken()
      setUser(null)
    }
  }


  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}


// Custom hook to access authentication
export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error(
      'useAuth must be used inside AuthProvider'
    )
  }

  return context
}
