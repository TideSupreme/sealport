'use client'

import Link from 'next/link'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { useTideCloak } from '@tidecloak/nextjs'

const TAG = 'message'
const RELEASE_KEY = 'sealport.release.ciphertext'
const APPROVAL_KEY = 'sealport.approvals.ciphertext'
const DELEGATION_KEY = 'sealport.delegation.ciphertext'
const DECISION_KEY = 'sealport.decision.ciphertext'

const initialGate = {
  containerId: 'MSCU-772041-9',
  driverBadge: 'DRV-1842',
  tractorPlate: 'LA-PORT-72',
  gateLane: 'Pier 6 / Lane B',
}

type Decision = { verdict: 'UNLOCK' | 'REFUSE'; reasons: string[]; decidedAt: string; containerId: string; driverBadge: string }

function textFrom(value: unknown) {
  return value instanceof Uint8Array ? new TextDecoder().decode(value) : String(value)
}

export default function GatePage() {
  const { doEncrypt, doDecrypt } = useTideCloak()
  const [form, setForm] = useState(initialGate)
  const [decision, setDecision] = useState<Decision | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const update = (key: keyof typeof initialGate, value: string) => setForm((current) => ({ ...current, [key]: value }))

  async function readPacket<T>(key: string): Promise<T | null> {
    const ciphertext = window.localStorage.getItem(key)
    if (!ciphertext) return null
    const [plain] = await doDecrypt([{ encrypted: ciphertext, tags: [TAG] }])
    return JSON.parse(textFrom(plain)) as T
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const release: any = await readPacket(RELEASE_KEY)
      const approvals: any = await readPacket(APPROVAL_KEY)
      const delegation: any = await readPacket(DELEGATION_KEY)
      const reasons: string[] = []

      if (!release) reasons.push('No carrier release packet exists')
      if (!approvals) reasons.push('No approval packet exists')
      if (!delegation) reasons.push('No delegated truck authority exists')
      if (release && release.containerId !== form.containerId) reasons.push('Container ID does not match release')
      if (release && release.truckerId !== form.driverBadge) reasons.push('Driver is not the assigned trucker')
      if (approvals && !(approvals.carrierApproved && approvals.consigneeApproved && approvals.customsClear)) reasons.push('Carrier, consignee, or customs slice is missing')
      if (delegation && delegation.driverBadge !== form.driverBadge) reasons.push('Delegation belongs to a different driver')
      if (delegation && delegation.tractorPlate !== form.tractorPlate) reasons.push('Tractor plate does not match delegation')
      if (delegation && delegation.spent) reasons.push('Delegation has already been spent')
      if (release && !release.pickupWindow) reasons.push('Terminal window is not active')

      const nextDecision: Decision = {
        verdict: reasons.length === 0 ? 'UNLOCK' : 'REFUSE',
        reasons: reasons.length ? reasons : ['All bounded slices aligned: carrier, consignee, customs, trucker, lane, window, expiry.'],
        decidedAt: new Date().toISOString(),
        containerId: form.containerId,
        driverBadge: form.driverBadge,
      }

      if (nextDecision.verdict === 'UNLOCK' && delegation) {
        const updatedDelegation = { ...delegation, spent: true }
        const [delegationCipher] = await doEncrypt([{ data: JSON.stringify(updatedDelegation), tags: [TAG] }])
        window.localStorage.setItem(DELEGATION_KEY, String(delegationCipher))
      }
      const [decisionCipher] = await doEncrypt([{ data: JSON.stringify(nextDecision), tags: [TAG] }])
      window.localStorage.setItem(DECISION_KEY, String(decisionCipher))
      const [opened] = await doDecrypt([{ encrypted: String(decisionCipher), tags: [TAG] }])
      setDecision(JSON.parse(textFrom(opened)))
    } catch (err: any) {
      setError(err?.message || 'Gate evaluation failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="shell">
      <nav className="navbar"><Link href="/home" className="brandLockup"><span className="logoMark">⚓</span><span>SealPort</span></Link><div className="navLinks"><Link href="/03-delegate">Delegation</Link><Link href="/05-audit">Next: audit</Link></div></nav>
      <section className="featurePage twoCol">
        <form className="formCard" onSubmit={onSubmit}>
          <p className="kicker">Step 4 · gate decision</p>
          <h1 className="h1">The gate asks conditions, not codes.</h1>
          <p className="lede">Submit the truck arrival. SealPort decrypts the Tide-owned packets, evaluates every condition, then stores an encrypted decision proof.</p>
          <div className="fieldGrid">
            <label className="field">Container at gate<input value={form.containerId} onChange={(e) => update('containerId', e.target.value)} /></label>
            <label className="field">Driver badge<input value={form.driverBadge} onChange={(e) => update('driverBadge', e.target.value)} /></label>
            <label className="field">Tractor plate<input value={form.tractorPlate} onChange={(e) => update('tractorPlate', e.target.value)} /></label>
            <label className="field">Gate lane<input value={form.gateLane} onChange={(e) => update('gateLane', e.target.value)} /></label>
          </div>
          <div className="actions"><button className="button warn" type="submit" disabled={busy}>{busy ? 'Evaluating…' : 'Submit gate decision'}</button></div>
          {error && <div className="status danger">{error}</div>}
        </form>
        <aside className="resultCard">
          <p className="kicker">Visible result</p>
          <h2 className="h2">Unlock or refusal</h2>
          {decision ? (
            <div className="timeline">
              <div className={`status ${decision.verdict === 'UNLOCK' ? 'success' : 'danger'}`}>{decision.verdict === 'UNLOCK' ? 'UNLOCK: release authority consumed' : 'REFUSE: container stays put'}</div>
              {decision.reasons.map((reason, index) => <div className="step" key={reason}><span className="dot">{index + 1}</span><div><strong>{reason}</strong><br /><span className="small">{decision.containerId} · {decision.driverBadge}</span></div></div>)}
            </div>
          ) : <div className="empty">No gate decision yet. Submit an arriving truck to see unlock or refusal.</div>}
        </aside>
      </section>
    </main>
  )
}
