'use client'
import { SessionProvider } from 'next-auth/react'
import React from 'react'
import { UserDataProvider } from './context/UserContext'

function ClientProvider({children}:{children:React.ReactNode}) {
  return (
    <SessionProvider>
      <UserDataProvider>{children}</UserDataProvider>
    </SessionProvider>
  )
}

export default ClientProvider
