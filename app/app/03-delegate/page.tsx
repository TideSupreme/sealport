'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useTideCloak } from '@tidecloak/nextjs'

const TAG = 'message'
const DELEGATION_KEY = 'sealport.delegation.ciphertext'

const initialDelegation = {
  driverBadge: 'DRV-1842',
  tractorPlate: 'LA-PORT-72',
  terminalLane: 'Pier 6 / Lane B',
  scope: 'single pickup attempt for the active release',
}

type Delegation = typeof initialDelegation & { nonce: string; spent: boolean; issuedAt: string; model: string }

function textFrom(value: unknown) {
  return value instanceof Uint8Array ? new TextDecoder().decode(value) : String(value)
}

export default function DelegatePage() {
  const { doEncrypt, doDecrypt } = useTideCloak()
  const [form, setForm] = useState(initialDelegation)
  const [delegation, setDelegation] = useState<Delegation | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const stored = window.localStorage.getItem(DELEGATION_KEY)
    if (!stored) return
    doDecrypt([{ encrypted: stored, tags: [TAG] }])
      .then(([plain]) => setDelegation(JSON.parse(textFrom(plain))))
      .catch(() => undefined)
  }, [doDecrypt])

  const update = (key: keyof typeof initialDelegation, value: string) => setForm((current) => ({ ...current, [key]: value }))

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const packet: Delegation = {
        ...form,
        nonce: `doken-demo-${Date.now().toString(36)}`,
        spent: false,
        issuedAt: new Date().toISOString(),
        model: 'Doken-shaped scoped capability; production uses Tide Doken + Forseti policy.',
      }
      const [ciphertext] = await doEncrypt([{ data: JSON.stringify(packet), tags: [TAG] }])
      window.localStorage.setItem(DELEGATION_KEY, String(ciphertext))
      const [opened] = await doDecrypt([{ encrypted: String(ciphertext), tags: [TAG] }])
      setDelegation(JSON.parse(textFrom(opened)))
    } catch (err: any) {
      setError(err?.message || 'Could not issue delegation.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="shell">
      <nav className="navbar"><Link href="/home" className="brandLockup"><span className="logoMark">⚓</span><span>SealPort</span></Link><div className="navLinks"><Link href="/02-approvals">Approvals</Link><Link href="/04-gate">Next: gate</Link></div></nav>
      <section className="featurePage twoCol">
        <form className="formCard" onSubmit={onSubmit}>
          <p className="kicker">Step 3 · scoped delegation</p>
          <h1 className="h1">Lend pickup authority, not credentials.</h1>
          <p className="lede">This MVP stores a Doken-shaped proof locally; production swaps it for a Tide Doken authorizing exactly one gate operation.</p>
          <div className="fieldGrid">
            <label className="field">Driver badge<input value={form.driverBadge} onChange={(e) => update('driverBadge', e.target.value)} /></label>
            <label className="field">Tractor plate<input value={form.tractorPlate} onChange={(e) => update('tractorPlate', e.target.value)} /></label>
            <label className="field">Terminal lane<input value={form.terminalLane} onChange={(e) => update('terminalLane', e.target.value)} /></label>
            <label className="field">Delegation scope<input value={form.scope} onChange={(e) => update('scope', e.target.value)} /></label>
          </div>
          <div className="actions"><button className="button" type="submit" disabled={busy}>{busy ? 'Issuing…' : 'Create delegation'}</button></div>
          {error && <div className="status danger">{error}</div>}
        </form>
        <aside className="resultCard">
          <p className="kicker">Visible result</p>
          <h2 className="h2">One-use authority</h2>
          {delegation ? (
            <div className="timeline">
              <div className="status success">Delegation ready for one gate decision.</div>
              <div className="code">doken-demo:{delegation.nonce}:{delegation.driverBadge}:{delegation.tractorPlate}</div>
              <div className="step"><span className="dot">1</span><div><strong>Driver</strong><br /><span className="small">{delegation.driverBadge}</span></div></div>
              <div className="step"><span className="dot">2</span><div><strong>Lane</strong><br /><span className="small">{delegation.terminalLane}</span></div></div>
              <div className="step"><span className="dot">3</span><div><strong>Replay state</strong><br /><span className="small">{delegation.spent ? 'Already spent' : 'Fresh and unspent'}</span></div></div>
            </div>
          ) : <div className="empty">No delegated authority yet. Create one for the assigned trucker.</div>}
        </aside>
      </section>
    </main>
  )
}
