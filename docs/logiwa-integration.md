# Logiwa integration handoff

Status: placeholder only. No live requests or inventory changes are implemented.

## Configuration
Use server-only Vercel environment variables listed in .env.logiwa.example. Confirm the actual authentication method, API base URL, warehouse identifiers and permissions with IT and Logiwa. Do not commit real credentials. The /api/logiwa endpoint deliberately returns 503 until implemented.

## Read-only inventory lookup
Search by client, warehouse and SKU; retrieve current available quantity, location, LPN and location type. Include inventory outside uploaded replenishment reports. Exclude non-pickable destinations, reserved stock and unavailable inventory according to approved rules. Alternate-location requests are not inventory discrepancies.

## Runner transfer workflow
1. Open an assigned or authorized manual replenishment task.
2. Scan source box/LPN; validate SKU, client, warehouse, location and live available quantity.
3. Enter quantity to move.
4. Scan destination shelf; validate it is an authorized pickable location.
5. Review source, destination, SKU and quantity.
6. Submit through an authenticated server-side transfer operation with duplicate-request protection.
7. Verify Logiwa confirmation before recording the task quantity as transferred or complete. On timeout, reconcile before retrying. Partial transfers leave the remaining quantity open.

## Implementation gates
Confirm supported Logiwa endpoints and authentication; enforce workspace authorization server-side; validate all inputs against live inventory; use least-privilege credentials; maintain audit records and idempotency; test in a sandbox before enabling write access. Keep manual report workflow available until integration is validated.

## Destination shelf recommendations
Before destination scanning, query live inventory and eligible pickable locations for the assigned client and warehouse. Rank eligible destinations by exact SKU already present, then nearby same style (other sizes/colors), then nearby same brand/product family, then suitable empty pickable shelf. Similarity must use verified product metadata, not guessed SKU prefixes. Prefer adjacency rather than mixing different SKUs in one bin unless explicitly permitted. Exclude STS, STW, FL, R-100, MV-M1, staging, transfer and other non-pickable locations; FM is pickable subject to validation. Enforce client segregation, location restrictions, capacity, and existing allocation/putaway rules. If capacity is unknown, do not claim a fit is verified. Show only the single highest-ranked eligible shelf, with a short reason (e.g. Same SKU already on shelf). Do not display a ranked list or scoring details. Offer a small Try another shelf action to replace the suggestion one at a time; allow the runner to scan another eligible shelf without reporting an issue. Revalidate destination and source availability immediately before transfer. If no eligible destination exists, request office assistance without falsely reporting missing inventory. No automatic inventory transfer or live recommendation is enabled until the API and warehouse rules are verified.

## D2C Assist automation roadmap
Replace routine manual uploads with authorized live Logiwa reads; retain manual imports as fallback. Overview surfaces actionable exceptions. Shortage Center reconciles outstanding shortages against free pickable stock and active replenishment quantities without double counting; show uncovered quantities oldest first and provide one-click Runner assignment. Replenishment Monitor tracks unfinished, aged, partial and canceled replenishments and returns newly uncovered quantities to the shortage queue. Confirm actual API freshness and task status semantics before implementation. NC State PO Builder should use a bundled approved blank template and automatically retrieve NC State client products; verify template availability and version before bundling. POD Hats should detect new eligible orders (existing client/tag rules), calculate required hats and notify without duplicate alerts. Remove List Generator from future navigation; retain tickets and improve printed overlay legibility. Keep Quick Links, Break Glass and SmartSearch. No live integration is enabled.

## Revised warehouse location reference (operator guidance, 2026-11-29)
- Active rack locations R1–R35; STS, STN, STW, FL and OH are active storage families, subject to actual location metadata.
- R42–R60 are old locations: investigate inventory recorded there rather than automatically dispatching pulls.
- FM and numbered 100., 200., 300., 400. locations are pickable in building 100; 88. locations are in building 88. Normalize spaces around dots. Confirm pickability against Logiwa metadata.
- LPNs beginning NYRC, Transfer locations and Receiving Dock require verification; likely returns with Ron, not guaranteed. Do not automatically treat as ordinary pullable storage.
- R36–R41 and other unlisted rack ranges are unconfirmed; do not infer their status. Preserve existing MV-M1 and other exception rules pending verification.
- These rules supersede older location assumptions where explicitly stated. Validate classification against actual exports and update all consumers consistently before production rollout.

## Proactive MV-M1 Portal
Monitor all relevant D2C SKUs with MV-M1 availability, not only current shortages. Separate immediate uncovered demand from low local stock and zero usable local stock. Show free pickable stock, verified accessible physical storage, pending replenishment, unverified/returns inventory, MV-M1 availability and outstanding requests separately. A stray unit in a cart, NYRC LPN, Transfer or Receiving Dock must not suppress a low-stock alert. Avoid double counting stock and replenishment coverage. Use configurable per-SKU or brand thresholds; consider demand history when authorized and available. Notify on meaningful transitions, deduplicate alerts and track outstanding requests so repeated polling does not generate duplicate requests. Provide proactive request review and manual approval; do not automatically order or transfer stock. Surface actionable alerts on Assist Overview and retain detailed monitoring in the MV-M1 Portal. Live monitoring requires authorized Logiwa API access; no live integration is enabled.

## Current shortage-only scope (supersedes earlier navigation roadmap)
NC State PO, tickets, list generator, Quick Links and Break Glass are archived side-project tools, not part of the current integration scope.

## API contract checklist — endpoint names and credentials TBD
- Overview / Shortage Center: outstanding shipment orders and lines, client/brand, SKU, order dates, shortage quantities, stable order IDs; deduplicate orders and client/SKU pairs. Reconcile free inventory and pending replenishment without double counting. Brand multi-select applies to the same snapshot.
- Inventory: on-hand, allocated and authoritative free quantity, location metadata, LPN, client and warehouse. Never recommend allocated stock. Prefer sufficient free pickable shelf stock, then other eligible shelves, then storage. Distinguish zero free stock from zero physical stock and unknown inventory.
- Replenishment Monitor: job IDs/codes, source/destination, requested and completed quantities, status and timestamps. Verify completion and reconcile partial/canceled jobs.
- MV-M1: authorized virtual warehouse inventory reads, request tracking and verified receipts. Request history may remain app-owned unless supported by Logiwa.
- POD Hats: The Game shortage orders with approved POD tags, exact required quantity, free inventory in buildings 88 and 100, verified transfer completion.
- Runner: app-owned atomic claim/release, multiple tasks per runner, preserve partial progress, server-side authorization; Logiwa transfer writes only after explicit approval and validation. Runner issues are app-owned unless an approved API supports them.
- Confirm with IT: API version/base URL, authentication scheme, credential count, read/write scopes, warehouse/client access, pagination, rate limits, update timestamps, webhook support, sandbox and transfer semantics. No endpoint names or credential scheme are assumed.
- Start read-only; keep write permissions disabled until approved and tested. Never expose credentials in HTML or GitHub.
