Hello, Sharks!

Every day, a forty-foot container worth six figures can disappear because one pickup code got forwarded to the wrong phone.

Ports run trillion-dollar trade on a fatal shortcut: possession of a release PIN equals possession of the cargo. Carriers email it, dispatchers screenshot it, brokers forward it, criminals buy it, and when a truck rolls up to the gate, the terminal is forced to ask the dumbest possible question: “Do you have the code?” Consignees pay demurrage, insurers fight claims, ports become narcotics channels, and nobody can prove who really authorized the handoff.

We built **SealPort** — a Tide-powered container release switch that deletes the pickup code. A release only becomes live when bounded slices line up: carrier release, consignee authorization, customs clear status, assigned trucker identity, terminal window, and expiry. The gate doesn’t accept a secret; it evaluates a one-use authority. Right truck, right gate, right slot, right conditions: unlock. Anything else: visible refusal and an audit proof.

Here’s the Tide edge. TideCloak gives us threshold login, so the operator session is not a normal reusable password account. Tide self-encryption seals container release packets client-side, so the app server never holds the reusable credential that criminals steal today. Server-side Tide JWT verification proves that gate evidence was requested by a real Tide-authenticated operator, not just a pretty frontend. And the production path is Doken plus Forseti: scoped delegation for exactly one truck visit, with policy enforced by ORKs instead of by a clerk, a database flag, or a screenshot in a TMS.

No conventional IAM vendor can do this cleanly, because they still end up storing a bearer secret somewhere. Tide lets the authority stay split, conditional, time-boxed, and cryptographically governed over a real asset.

The buyers are terminal operators, ocean carriers, cargo insurers, and customs-adjacent compliance teams. The timing is now: ports are digitizing release flows, but cargo theft and narcotics infiltration are proving that digitizing a PIN just creates a faster stolen PIN.

Sharks, I’m asking for your vote to fund the end of “whoever has the code owns the cargo.” SealPort turns container pickup from a leaked secret into a cryptographic gate decision — and makes stolen release codes obsolete.