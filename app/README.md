# SealPort

## What it is

SealPort is a Tide-powered container release authority demo. It replaces reusable pickup PINs with bounded release packets: carrier release, consignee authorization, customs/hold status, assigned trucker identity, terminal window, and expiry have to line up before a gate unlocks.

The MVP is built on the provided Next.js + TideCloak scaffold and is fully rebranded from the starter app.

## How to run

```bash
npm install
npm run dev
```

Open `http://localhost:3000`, choose **Continue with Tide**, then walk the feature routes from the home page.

The app expects the provided Tide adapter at both:

- `app/tidecloak.json`
- `app/data/tidecloak.json`

## Pages & features

- `/` — branded Tide login cover for SealPort.
- `/home` — operations console linking the complete walkthrough.
- `/01-release` — creates a container release packet, calls `doEncrypt`, stores ciphertext, then calls `doDecrypt` to show the release back to the operator.
- `/02-approvals` — simulates carrier, consignee, customs, and terminal hold slices and seals the approval packet with Tide self-encryption.
- `/03-delegate` — creates a Doken-shaped one-use truck authority record and seals it client-side.
- `/04-gate` — decrypts the release, approval, and delegation packets; unlocks only if all conditions line up; encrypts the decision proof and consumes the delegation.
- `/05-audit` — decrypts the latest decision proof and calls `/api/protected`, which verifies the Tide token server-side.

## What's mocked vs real

Real:

- TideCloak login via the scaffold provider.
- Tide self-encryption and self-decryption in the core form flows using the `message` tag.
- Server-side Tide token verification in `/api/protected`.
- Encrypted client-side persistence of release, approval, delegation, and gate decision packets.

Mocked for MVP:

- Doken and Forseti are represented by a local `doken-demo:*` delegation receipt and TypeScript gate policy logic. The production version would issue a real Tide Doken and enforce the gate policy in a Forseti contract executed by ORKs.
- Carrier/customs/terminal integrations are simulated with form inputs.
- Demo persistence uses `localStorage`; production would store ciphertext on a server or database while keeping plaintext client-side only.
