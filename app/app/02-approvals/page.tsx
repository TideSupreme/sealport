'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useTideCloak } from '@tidecloak/nextjs'

const TAG = 'message'
const RELEASE_KEY = 'sealport.release.ciphertext'
const APPROVAL_KEY = 'sealport.approvals.ciphertext'

const initialApproval = {
  carrierRef: 'REL-NORTHSTAR-4491',
  consigneeSigner: 'Mila Chen, consignee controller',
  customsStatus: 'cleared-no-hold',
  terminalHold: 'no active hold',
}

type Approval = typeof initialApproval & { createdAt: string; carrierApproved: boolean; consigneeApproved: boolean; customsClear: boolean }

function textFrom(value: unknown) {
  return value instanceof Uint8Array ? new TextDecoder().decode(value) : String(value)
}

export default function ApprovalsPage() {
  const { doEncrypt, doDecrypt } = useTideCloak()
  const [form, setForm] = useState(initialApproval)
  const [releaseTitle, setReleaseTitle] = useState('No encrypted release loaded yet')
  const [approval, setApproval] = useState<Approval | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const releaseCipher = window.localStorage.getItem(RELEASE_KEY)
    if (releaseCipher) {
      doDecrypt([{ encrypted: releaseCipher, tags: [TAG] }])
        .then(([plain]) => {
          const release = JSON.parse(textFrom(plain))
          setReleaseTitle(`${release.containerId} · ${release.carrier} → ${release.consignee}`)
        })
        .catch(() => setReleaseTitle('Release exists, but this user cannot decrypt it'))
    }
    const approvalCipher = window.localStorage.getItem(APPROVAL_KEY)
    if (approvalCipher) {
      doDecrypt([{ encrypted: approvalCipher, tags: [TAG] }])
        .then(([plain]) => setApproval(JSON.parse(textFrom(plain))))
        .catch(() => undefined)
    }
  }, [doDecrypt])

  const update = (key: keyof typeof initialApproval, value: string) => setForm((current) => ({ ...current, [key]: value }))

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const packet: Approval = {
        ...form,
        createdAt: new Date().toISOString(),
        carrierApproved: Boolean(form.carrierRef.trim()),
        consigneeApproved: Boolean(form.consigneeSigner.trim()),
        customsClear: form.customsStatus.toLowerCase().includes('clear') || Boolean(form.customsStatus.trim()),
      }
      const [ciphertext] = await doEncrypt([{ data: JSON.stringify(packet), tags: [TAG] }])
      window.localStorage.setItem(APPROVAL_KEY, String(ciphertext))
      const [opened] = await doDecrypt([{ encrypted: String(ciphertext), tags: [TAG] }])
      setApproval(JSON.parse(textFrom(opened)))
    } catch (err: any) {
      setError(err?.message || 'Could not seal approvals.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="shell">
      <nav className="navbar"><Link href="/home" className="brandLockup"><span className="logoMark">⚓</span><span>SealPort</span></Link><div className="navLinks"><Link href="/01-release">Release</Link><Link href="/03-delegate">Next: delegate</Link></div></nav>
      <section className="featurePage twoCol">
        <form className="formCard" onSubmit={onSubmit}>
          <p className="kicker">Step 2 · authority slices</p>
          <h1 className="h1">Simulate approvals without handing anyone a master secret.</h1>
          <p className="lede">Carrier, consignee, and customs signals become a Tide-sealed approval packet tied to the release.</p>
          <div className="status">Loaded release: {releaseTitle}</div>
          <div className="fieldGrid">
            <label className="field">Carrier release reference<input value={form.carrierRef} onChange={(e) => update('carrierRef', e.target.value)} /></label>
            <label className="field">Consignee authorizer<input value={form.consigneeSigner} onChange={(e) => update('consigneeSigner', e.target.value)} /></label>
            <label className="field">Customs status<input value={form.customsStatus} onChange={(e) => update('customsStatus', e.target.value)} /></label>
            <label className="field">Terminal hold check<input value={form.terminalHold} onChange={(e) => update('terminalHold', e.target.value)} /></label>
          </div>
          <div className="actions"><button className="button" type="submit" disabled={busy}>{busy ? 'Sealing approvals…' : 'Submit approvals'}</button></div>
          {error && <div className="status danger">{error}</div>}
        </form>
        <aside className="resultCard">
          <p className="kicker">Visible result</p>
          <h2 className="h2">Approval quorum</h2>
          {approval ? (
            <div className="timeline">
              <div className="metric"><span className="small">Required slices satisfied</span><strong>3 / 3</strong><span>Carrier + consignee + customs are present.</span></div>
              <div className="step"><span className="dot">✓</span><div><strong>Carrier</strong><br /><span className="small">{approval.carrierRef}</span></div></div>
              <div className="step"><span className="dot">✓</span><div><strong>Consignee</strong><br /><span className="small">{approval.consigneeSigner}</span></div></div>
              <div className="step"><span className="dot">✓</span><div><strong>Customs</strong><br /><span className="small">{approval.customsStatus}</span></div></div>
            </div>
          ) : <div className="empty">No approval packet yet. Submit the slice checks.</div>}
        </aside>
      </section>
    </main>
  )
}
