'use client'

import { useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useTideCloak } from '@tidecloak/nextjs'

function AnchorIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v14" />
      <path d="M8 7h8" />
      <path d="M5 17c2.3 3 4.6 4 7 4s4.7-1 7-4" />
      <path d="M7 14l-2 3h4" />
      <path d="M17 14l2 3h-4" />
      <circle cx="12" cy="5" r="2" />
    </svg>
  )
}

export default function LoginPage() {
  const { login, authenticated, isInitializing } = useTideCloak()
  const router = useRouter()

  const onLogin = useCallback(() => {
    login()
  }, [login])

  useEffect(() => {
    if (authenticated) router.push('/home')
  }, [authenticated, router])

  return (
    <main className="shell">
      <nav className="navbar">
        <div className="brandLockup">
          <span className="logoMark"><AnchorIcon /></span>
          <span>SealPort</span>
        </div>
        <span className="chip">No code. No cargo theft.</span>
      </nav>

      <section className="hero">
        <div className="heroCard">
          <p className="kicker">Tide-powered container release</p>
          <h1 className="h1">End stolen pickups by deleting the pickup PIN.</h1>
          <p className="lede">
            SealPort turns container release into a cryptographic gate decision:
            carrier release, consignee consent, customs status, driver identity,
            terminal slot, and expiry must all line up before the box moves.
          </p>
          <div className="actions">
            <button className="button" onClick={onLogin} disabled={isInitializing}>
              {isInitializing ? 'Preparing Tide…' : 'Continue with Tide'}
            </button>
            <span className="small">Threshold login. No reusable release secret.</span>
          </div>
        </div>

        <div className="card mockup" aria-label="SealPort gate decision preview">
          <svg className="containerSvg" viewBox="0 0 560 360" role="img" aria-label="Conditional port gate release graphic">
            <rect x="24" y="52" width="512" height="220" rx="22" fill="#092238" />
            <rect x="48" y="80" width="464" height="158" rx="14" fill="#006d77" />
            {Array.from({ length: 10 }).map((_, i) => (
              <line key={i} x1={70 + i * 44} y1="84" x2={70 + i * 44} y2="234" stroke="#d7fff7" strokeOpacity="0.28" strokeWidth="4" />
            ))}
            <rect x="92" y="274" width="146" height="28" rx="14" fill="#07111f" />
            <rect x="322" y="274" width="146" height="28" rx="14" fill="#07111f" />
            <circle cx="154" cy="288" r="26" fill="#ffb703" />
            <circle cx="384" cy="288" r="26" fill="#ffb703" />
            <path d="M198 164h164" stroke="#ffb703" strokeWidth="10" strokeLinecap="round" />
            <path d="M330 132l38 32-38 32" stroke="#ffb703" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            <g fill="#fff">
              <text x="76" y="126" fontSize="22" fontWeight="800">Carrier</text>
              <text x="76" y="164" fontSize="22" fontWeight="800">Consignee</text>
              <text x="76" y="202" fontSize="22" fontWeight="800">Customs</text>
              <text x="354" y="126" fontSize="22" fontWeight="800">Driver</text>
              <text x="354" y="164" fontSize="22" fontWeight="800">Window</text>
              <text x="354" y="202" fontSize="22" fontWeight="800">Expiry</text>
            </g>
          </svg>
          <div className="status success">Gate unlocks only when every slice matches.</div>
        </div>
      </section>
    </main>
  )
}
