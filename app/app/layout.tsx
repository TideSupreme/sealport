import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { TideCloakProvider } from '@tidecloak/nextjs'
import tcConfig from '../tidecloak.json'
import './globals.css'

export const metadata: Metadata = {
  title: 'SealPort — No Code, No Cargo Theft',
  description: 'Tide-powered conditional container release authority for port gates.',
}

interface RootLayoutProps {
  children: ReactNode
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      <body>
        <TideCloakProvider config={{ ...(tcConfig as any), useDPoP: false }}>
          {children}
        </TideCloakProvider>
      </body>
    </html>
  )
}
