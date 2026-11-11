import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import type { AdminUser } from '../types'
import { cmsStorage } from '../services/cmsStorageService'

interface AdminAuthContextType {
  user: AdminUser | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (assertionToken?: string) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  checkSession: () => Promise<void>
}

const AdminAuthContext = createContext<AdminAuthContextType | undefined>(undefined)

export const AdminAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AdminUser | null>(() => cmsStorage.getCurrentUser())
  const [isLoading, setIsLoading] = useState(false)

  const checkSession = useCallback(async () => {
    try {
      const res = await cmsStorage.checkSession()
      if (res.authenticated && res.user) {
        setUser(res.user)
      } else {
        setUser(cmsStorage.getCurrentUser())
      }
    } catch {
      setUser(cmsStorage.getCurrentUser())
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    checkSession()
  }, [checkSession])

  const login = async (assertionToken?: string) => {
    setIsLoading(true)
    try {
      const result = await cmsStorage.login(assertionToken)
      if (result.success && result.user) {
        setUser(result.user)
        return { success: true }
      }
      return { success: false, error: result.error || 'Authentication failed' }
    } finally {
      setIsLoading(false)
    }
  }

  const logout = () => {
    cmsStorage.logout()
    setUser(null)
  }

  return (
    <AdminAuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        checkSession,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  )
}

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext)
  if (!context) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider')
  }
  return context
}
