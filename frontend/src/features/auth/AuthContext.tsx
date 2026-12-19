import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { apiFetch, clearTokens, getOrgId, getTokens, setOrgId, setTokens } from '@/lib/api'
import type { Membership, User } from '@/lib/types'

type AuthContextValue = {
  user: User | null
  activeMembership: Membership | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  switchOrganization: (orgId: string) => void
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const loadMe = async () => {
    if (!getTokens()) {
      setUser(null)
      setLoading(false)
      return
    }
    try {
      const me = await apiFetch<User>('/auth/me/')
      setUser(me)
      const existing = getOrgId()
      const valid = me.memberships.find((m) => m.organization === existing)
      if (!valid && me.memberships[0]) setOrgId(me.memberships[0].organization)
    } catch {
      clearTokens()
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadMe()
  }, [])

  const login = async (email: string, password: string) => {
    const tokens = await apiFetch<{ access: string; refresh: string }>('/auth/token/', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    setTokens(tokens)
    setLoading(true)
    await loadMe()
  }

  const logout = () => {
    clearTokens()
    setUser(null)
    window.location.href = '/login'
  }

  const switchOrganization = (orgId: string) => {
    setOrgId(orgId)
    window.location.reload()
  }

  const activeMembership = useMemo(() => {
    if (!user) return null
    const orgId = getOrgId()
    return user.memberships.find((m) => m.organization === orgId) || user.memberships[0] || null
  }, [user])

  return (
    <AuthContext.Provider value={{ user, activeMembership, loading, login, logout, switchOrganization }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
