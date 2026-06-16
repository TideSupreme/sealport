'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useTideCloak } from '@tidecloak/nextjs'

const TAG = 'message'
const RELEASE_KEY = 'sealport.release.ciphertext'

const initialRelease = {
  containerId: 'MSCU-772041-9',
  carrier: 'North Star Ocean',
  consignee: 'Raven Foods BV',
  truckerId: 'DRV-1842',
  pickupWindow: 'Today 14:00-16:00, Pier 6',
  expiry: 'Dies after one gate attempt',
}

type Release = typeof initialRelease & { createdAt: string; status: string }

function textFrom(value: unknown) {
  return value instanceof Uint8Array ? new TextDecoder().decode(value) : String(value)
}

export default function ReleasePage() {
  const { doEncrypt, doDecrypt } = useTideCloak()
  const [form, setForm] = useState(initialRelease)
  const [busy, setBusy] = useState(false)
  const [release, setRelease] = useState<Release | null>(null)
  const [cipherPreview, setCipherPreview] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const stored = window.localStorage.getItem(RELEASE_KEY)
    if (stored) setCipherPreview(`${stored.slice(0, 96)}…`)
    if (!stored) return
    doDecrypt([{ encrypted: stored, tags: [TAG] }])
      .then(([plain]) => setRelease(JSON.parse(textFrom(plain))))
      .catch(() => setError('A release packet exists, but this Tide user cannot open it.'))
  }, [doDecrypt])

  const update = (key: keyof typeof initialRelease, value: string) => setForm((current) => ({ ...current, [key]: value }))

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const packet: Release = { ...form, createdAt: new Date().toISOString(), status: 'release-created' }
      const [ciphertext] = await doEncrypt([{ data: JSON.stringify(packet), tags: [TAG] }])
      window.localStorage.setItem(RELEASE_KEY, String(ciphertext))
      setCipherPreview(`${String(ciphertext).slice(0, 96)}…`)
      const [opened] = await doDecrypt([{ encrypted: String(ciphertext), tags: [TAG] }])
      setRelease(JSON.parse(textFrom(opened)))
    } catch (err: any) {
      setError(err?.message || 'Could not seal the release packet.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="shell">
      <nav className="navbar">
        <Link href="/home" className="brandLockup"><span className="logoMark">⚓</span><span>SealPort</span></Link>
        <div className="navLinks"><Link href="/02-approvals">Next: approvals</Link><Link href="/04-gate">Gate</Link></div>
      </nav>
      <section className="featurePage twoCol">
        <form className="formCard" onSubmit={onSubmit}>
          <p className="kicker">Step 1 · encrypted release packet</p>
          <h1 className="h1">Create a container release with no reusable pickup code.</h1>
          <p className="lede">The submit handler calls Tide self-encryption, stores only ciphertext, then decrypts it back for this Tide user.</p>
          <div className="fieldGrid">
            <label className="field">Container ID<input value={form.containerId} onChange={(e) => update('containerId', e.target.value)} /></label>
            <label className="field">Carrier release<input value={form.carrier} onChange={(e) => update('carrier', e.target.value)} /></label>
            <label className="field">Consignee<input value={form.consignee} onChange={(e) => update('consignee', e.target.value)} /></label>
            <label className="field">Assigned trucker identity<input value={form.truckerId} onChange={(e) => update('truckerId', e.target.value)} /></label>
            <label className="field">Terminal window<input value={form.pickupWindow} onChange={(e) => update('pickupWindow', e.target.value)} /></label>
            <label className="field">Expiry rule<input value={form.expiry} onChange={(e) => update('expiry', e.target.value)} /></label>
          </div>
          <div className="actions"><button className="button" type="submit" disabled={busy}>{busy ? 'Sealing with Tide…' : 'Create release'}</button></div>
          {error && <div className="status danger">{error}</div>}
        </form>
        <aside className="resultCard">
          <p className="kicker">Visible result</p>
          <h2 className="h2">Sealed release state</h2>
          {release ? (
            <div className="timeline">
              <div className="status success">Release packet sealed and reopened by this Tide identity.</div>
              {Object.entries(release).slice(0, 6).map(([key, value], index) => (
                <div className="step" key={key}><span className="dot">{index + 1}</span><div><strong>{key}</strong><br /><span className="small">{String(value)}</span></div></div>
              ))}
              <div className="code">Stored ciphertext: {cipherPreview}</div>
            </div>
          ) : <div className="empty">No live release yet. Fill the packet and create one.</div>}
        </aside>
      </section>
    </main>
  )
}
