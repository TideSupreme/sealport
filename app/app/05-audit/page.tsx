'use client'

import Link from 'next/link'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { useTideCloak } from '@tidecloak/nextjs'

const TAG = 'message'
const DECISION_KEY = 'sealport.decision.ciphertext'

function textFrom(value: unknown) {
  return value instanceof Uint8Array ? new TextDecoder().decode(value) : String(value)
}

export default function AuditPage() {
  const { doDecrypt, token, getValueFromIdToken } = useTideCloak()
  const [caseId, setCaseId] = useState('CLAIM-PORT-8842')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<any | null>(null)
  const [error, setError] = useState('')

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setResult(null)
    try {
      const decisionCipher = window.localStorage.getItem(DECISION_KEY)
      let decision = null
      if (decisionCipher) {
        const [plain] = await doDecrypt([{ encrypted: decisionCipher, tags: [TAG] }])
        decision = JSON.parse(textFrom(plain))
      }
      const response = await fetch('/api/protected', { headers: { Authorization: `Bearer ${token}` } })
      const verification = await response.json()
      if (!response.ok) throw new Error(verification.error || 'Server verification failed')
      setResult({ caseId, decision, verification, operator: getValueFromIdToken('preferred_username') || 'operator' })
    } catch (err: any) {
      setError(err?.message || 'Could not produce audit proof.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="shell">
      <nav className="navbar"><Link href="/home" className="brandLockup"><span className="logoMark">⚓</span><span>SealPort</span></Link><div className="navLinks"><Link href="/04-gate">Gate</Link><Link href="/01-release">Restart flow</Link></div></nav>
      <section className="featurePage twoCol">
        <form className="formCard" onSubmit={onSubmit}>
          <p className="kicker">Step 5 · audit proof</p>
          <h1 className="h1">Show who asked, what happened, and why the code never existed.</h1>
          <p className="lede">This form decrypts the latest decision for the Tide user and calls a protected API to verify the Tide-issued JWT server-side.</p>
          <div className="fieldGrid">
            <label className="field full">Investigation or claim ID<input value={caseId} onChange={(e) => setCaseId(e.target.value)} /></label>
          </div>
          <div className="actions"><button className="button" type="submit" disabled={busy}>{busy ? 'Building proof…' : 'Submit audit proof'}</button></div>
          {error && <div className="status danger">{error}</div>}
        </form>
        <aside className="resultCard">
          <p className="kicker">Visible result</p>
          <h2 className="h2">Evidence bundle</h2>
          {result ? (
            <div className="timeline">
              <div className="status success">Server verified Tide operator and decision proof opened client-side.</div>
              <div className="step"><span className="dot">1</span><div><strong>Case</strong><br /><span className="small">{result.caseId}</span></div></div>
              <div className="step"><span className="dot">2</span><div><strong>Operator</strong><br /><span className="small">{result.operator} · vuid {result.verification.vuid}</span></div></div>
              <div className="step"><span className="dot">3</span><div><strong>Gate result</strong><br /><span className="small">{result.decision ? `${result.decision.verdict} for ${result.decision.containerId}` : 'No gate decision has been run yet'}</span></div></div>
              <div className="code">Tide user key: {result.verification.userkey || 'present in verified token'}</div>
            </div>
          ) : <div className="empty">No evidence bundle yet. Submit a case ID to verify the operator and open the decision proof.</div>}
        </aside>
      </section>
    </main>
  )
}
