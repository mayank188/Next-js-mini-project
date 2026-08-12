'use client'

import axios from 'axios'
import { useSession } from 'next-auth/react'
import { createContext, type Dispatch, type ReactNode, type SetStateAction, useEffect, useState } from 'react'

export interface User {
  id?: string
  name?: string | null
  email?: string | null
  image?: string | null
}

interface UserContextType {
  user: User | null
  setUser: Dispatch<SetStateAction<User | null>>
}

export const userDataContext = createContext<UserContextType | null>(null)

export function UserDataProvider({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession()
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    if (status !== 'authenticated' || !session?.user?.email) {
      queueMicrotask(() => setUser(null))
      return
    }

    let active = true
    axios.get<User>('/api/user')
      .then((response) => {
        if (active) setUser(response.data)
      })
      .catch((error) => {
        console.error('Unable to load the current profile.', error)
        if (active) setUser(null)
      })

    return () => { active = false }
  }, [session?.user?.email, status])

  return <userDataContext.Provider value={{ user, setUser }}>{children}</userDataContext.Provider>
}
