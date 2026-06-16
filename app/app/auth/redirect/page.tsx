'use client'

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTideCloak } from '@tidecloak/nextjs';

export default function RedirectPage() {
  const { authenticated, isInitializing, logout } = useTideCloak()
  const router = useRouter()

  // Handles redirect when middleware detects token expiry
  useEffect(() => {
    const doLogOut = async () => {
      logout();
    }

    const params = new URLSearchParams(window.location.search);
    const auth = params.get("auth");

    if (auth === "failed") {
      sessionStorage.setItem("tokenExpired", "true");
      doLogOut();
    }
  }, [])

  useEffect(() => {
    if (!isInitializing) {
      router.push(authenticated ? '/home' : '/')
    }
  }, [authenticated, isInitializing, router])

  return (
    <main className="shell">
      <section className="panel">
        <div className="heroCard">
          <p className="kicker">SealPort Tide handoff</p>
          <h1 className="h1">Completing threshold login…</h1>
          <p className="lede">Hold tight while Tide returns your operator session to the container release console.</p>
          <div className="status">Waiting for authentication...</div>
        </div>
      </section>
    </main>
  )
}
