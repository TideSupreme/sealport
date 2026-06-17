# SealPort

> a Tide-powered container release switch that deletes the pickup code

## Why use it

Every day, a forty-foot container worth six figures can disappear because one pickup code got forwarded to the wrong phone.

Ports run trillion-dollar trade on a fatal shortcut: possession of a release PIN equals possession of the cargo. Carriers email it, dispatchers screenshot it, brokers forward it, criminals buy it, and when a truck rolls up to the gate, the terminal is forced to ask the dumbest possible question: “Do you have the code?” Consignees pay demurrage, insurers fight claims, ports become narcotics channels, and nobody can prove who really authorized the handoff.

We built **SealPort** — a Tide-powered container release switch that deletes the pickup code. A release only becomes live when bounded slices line up: carrier release, consignee authorization, customs clear status, assigned trucker identity, terminal window, and expiry. The gate doesn’t accept a secret; it evaluates a one-use authority. Right truck, right gate, right slot, right conditions: unlock. Anything else: visible refusal and an audit proof.

Here’s the Tide edge. TideCloak gives us threshold login, so the operator session is not a normal reusable password account. Tide self-encryption seals container release packets client-side, so the app server never holds the reusable credential that criminals steal today. Server-side Tide JWT verification proves that gate evidence was requested by a real Tide-authenticated operator, not just a pretty frontend. And the production path is Doken plus Forseti: scoped delegation for exactly one truck visit, with policy enforced by ORKs instead of by a clerk, a database flag, or a screenshot in a TMS.

No conventional IAM vendor can do this cleanly, because they still end up storing a bearer secret somewhere. Tide lets the authority stay split, conditional, time-boxed, and cryptographically governed over a real asset.

The buyers are terminal operators, ocean carriers, cargo insurers, and customs-adjacent compliance teams. The timing is now: ports are digitizing release flows, but cargo theft and narcotics infiltration are proving that digitizing a PIN just creates a faster stolen PIN.

## What it is

A [Next.js](https://nextjs.org) app secured with [TideCloak](https://tidecloak.com) — decentralized identity where keys are split across a network, so **no single server (not even this app) ever holds a usable copy**. Login, sessions, and the app's sensitive data are protected by that model.

## Prerequisites

- **Node.js 20+**
- **Docker** (to run TideCloak locally)
- **`jq`** and **`curl`** (used by the init script)

## Run it locally

**1. Start TideCloak** (the public dev image — has a pre-configured entrypoint, do *not* append `start-dev`):

```bash
docker run -d --name tidecloak -p 8080:8080 \
  -e KC_BOOTSTRAP_ADMIN_USERNAME=admin \
  -e KC_BOOTSTRAP_ADMIN_PASSWORD=password \
  tideorg/tidecloak-dev:latest

# wait until it answers:
until curl -sf http://localhost:8080 >/dev/null; do sleep 3; done
```

**2. Install and initialise** (the init script wires up TideCloak — see below):

```bash
cd app
npm install
npm run init
```

**3. Start the app:**

```bash
npm run dev
```

Open **http://localhost:3000**.

## Initialising TideCloak (what `npm run init` does)

`npm run init` runs [`init/tcinit.sh`](app/init/tcinit.sh) against your local TideCloak and:

- creates the **`nextjs-test`** realm and the **`myclient`** client,
- enables the **Tide IdP** and **IGA** (identity governance),
- creates an **`admin`** user and prints an account-link invite,
- writes the adapter config to **`tidecloak.json`**, which the app reads.

TideCloak admin console: **http://localhost:8080** (`admin` / `password`).

## Using it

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

---

Built on [TideCloak](https://tidecloak.com). The product story is in **[pitch.md](pitch.md)**.
