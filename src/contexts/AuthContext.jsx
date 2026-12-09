import React, { createContext, useContext, useEffect, useState } from 'react'
import { supabase, supabaseConfigured } from '../lib/supabase'

const AuthContext = createContext(null)

function normalizeSession(raw) {
  if (!raw) return null
  if (typeof raw === 'string') {
    return {
      role: 'admin',
      shopId: null,
      shopName: null,
      user: { email: raw, id: 'admin', role: 'admin' }
    }
  }
  const role = raw.role || raw.user?.role || (raw.shopId ? 'shop' : 'admin')
  const shopId = raw.shopId || raw.user?.shopId || null
  const shopName = raw.shopName || raw.user?.shopName || null
  const email = raw.user?.email || raw.email || ''
  return {
    ...raw,
    role,
    shopId,
    shopName,
    user: {
      ...(raw.user || {}),
      email,
      id: raw.user?.id || (role === 'shop' ? shopId : 'admin'),
      role,
      shopId,
      shopName
    }
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(undefined) // undefined = loading
  const [isDemoUser, setIsDemoUser] = useState(false)

  useEffect(() => {
    // 1. Check structured auth session (supports both admin and shop owner)
    const savedAuth = localStorage.getItem('nfc_auth_session')
    if (savedAuth) {
      try {
        const parsed = normalizeSession(JSON.parse(savedAuth))
        if (parsed?.user?.email) {
          setSession(parsed)
          return
        }
      } catch {
        localStorage.removeItem('nfc_auth_session')
      }
    }

    // 2. Legacy admin session fallback
    const savedAdmin = localStorage.getItem('nfc_admin_session')
    if (savedAdmin) {
      setSession(normalizeSession(savedAdmin))
      return
    }

    const savedDemo = localStorage.getItem('nfc_demo_session')
    if (savedDemo === 'true') {
      setIsDemoUser(true)
      setSession(normalizeSession('muhammedshafik9544@gmail.com'))
      return
    }

    if (!supabaseConfigured) {
      setSession(null)
      return
    }

    try {
      supabase.auth.getSession()
        .then(({ data }) => {
          if (data?.session) {
            setSession(normalizeSession({ ...data.session, role: 'admin' }))
          } else {
            setSession(null)
          }
        })
        .catch(() => setSession(null))

      const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, newSession) => {
        if (newSession) {
          setSession(normalizeSession({ ...newSession, role: 'admin' }))
        } else if (!localStorage.getItem('nfc_auth_session') && !localStorage.getItem('nfc_admin_session')) {
          setSession(null)
        }
      })

      return () => subscription?.unsubscribe()
    } catch {
      setSession(null)
    }
  }, [])

  const signIn = (userOrSession) => {
    const normalized = normalizeSession(userOrSession)
    localStorage.setItem('nfc_auth_session', JSON.stringify(normalized))
    if (normalized.role === 'admin' && normalized.user?.email) {
      localStorage.setItem('nfc_admin_session', normalized.user.email)
    } else {
      localStorage.removeItem('nfc_admin_session')
    }
    setSession(normalized)
  }

  const signOut = () => {
    localStorage.removeItem('nfc_auth_session')
    localStorage.removeItem('nfc_admin_session')
    localStorage.removeItem('nfc_demo_session')
    setIsDemoUser(false)
    if (supabaseConfigured) {
      try { supabase.auth.signOut() } catch {}
    }
    setSession(null)
  }

  const role = session ? (session.role || 'admin') : null
  const isAdmin = role === 'admin'
  const isShopUser = role === 'shop'
  const shopId = isShopUser ? (session?.shopId || null) : null
  const shopName = isShopUser ? (session?.shopName || null) : null

  return (
    <AuthContext.Provider value={{
      session,
      role,
      isAdmin,
      isShopUser,
      shopId,
      shopName,
      isDemoUser,
      loading: session === undefined,
      signIn,
      signOut,
      demoSignOut: signOut,
      supabaseConfigured
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
