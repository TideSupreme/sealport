'use client'

import Link from 'next/link'
import { useCallback } from 'react'
import { useTideCloak } from '@tidecloak/nextjs'

const features = [
  { href: '/01-release', title: '1. Create release', copy: 'Bind container, carrier, consignee, driver, window, and expiry into an encrypted release packet.' },
  { href: '/02-approvals', title: '2. Simulate approvals', copy: 'Collect carrier, consignee, and customs slices so no one party can move the box alone.' },
  { href: '/03-delegate', title: '3. Delegate truck visit', copy: 'Issue a one-use, Doken-shaped authority for exactly one truck, lane, and visit.' },
  { href: '/04-gate', title: '4. Gate decision', copy: 'Unlock only when the stored release, approvals, delegation, identity, and window line up.' },
  { href: '/05-audit', title: '5. Audit proof', copy: 'Decrypt the latest decision and verify the Tide-authenticated operator with the server.' },
]

function AnchorIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v14" /><path d="M8 7h8" /><path d="M5 17c2.3 3 4.6 4 7 4s4.7-1 7-4" /><circle cx="12" cy="5" r="2" />
    </svg>
  )
}

export default function HomePage() {
  const { logout, getValueFromIdToken, authenticated } = useTideCloak()
  const username = getValueFromIdToken('preferred_username') || 'operator'
  const vuid = getValueFromIdToken('vuid') || 'pending Tide vuid'
  const onLogout = useCallback(() => logout(), [logout])

  return (
    <main className="shell">
      <nav className="navbar">
        <Link href="/home" className="brandLockup">
          <span className="logoMark"><AnchorIcon /></span>
          <span>SealPort</span>
        </Link>
        <div className="navLinks">
          {features.map((feature) => <Link href={feature.href} key={feature.href}>{feature.title.split('.')[0]}</Link>)}
          <button className="button secondary" onClick={onLogout}>Log out</button>
        </div>
      </nav>

      <section className="panel">
        <div className="heroCard">
          <p className="kicker">Operations console</p>
          <h1 className="h1">Move the box only when every authority slice lines up.</h1>
          <p className="lede">
            Welcome, {username}. Your Tide session gates the demo, and each core packet is sealed client-side before it is stored.
          </p>
          <div className="actions">
            <Link className="button" href="/01-release">Start a container release</Link>
            <span className="chip">{authenticated ? 'Tide session active' : 'Waiting for Tide'}</span>
            <span className="small">vuid: {vuid}</span>
          </div>
        </div>

        <div className="grid" style={{ marginTop: 16 }}>
          <div className="metric"><span className="small">Reusable PINs stored</span><strong>0</strong><span>No clerk or dispatcher holds the magic code.</span></div>
          <div className="metric"><span className="small">Authority lifetime</span><strong>1 visit</strong><span>Delegation dies after the gate decision.</span></div>
          <div className="metric"><span className="small">Server plaintext</span><strong>Never</strong><span>Release packets are Tide-sealed on the client.</span></div>
        </div>

        <div className="grid" style={{ marginTop: 16 }}>
          {features.map((feature) => (
            <Link className="card" href={feature.href} key={feature.href}>
              <p className="kicker">{feature.title}</p>
              <h2 className="h2">{feature.copy.split('.')[0]}.</h2>
              <p className="small">{feature.copy}</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  )
}
