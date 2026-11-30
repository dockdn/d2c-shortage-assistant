# D2C Shortage Assistant — Functional requirements & technical handoff

## Purpose and scope
Reduce manual shortage triage and warehouse communication. D2C Shortage Assistant (blue) is the office workspace; Dispatch Runner (green) is the warehouse companion. Main URL: https://d2c-assist.vercel.app/. Current main workspace uses sample data and browser-local state. The production companion is gated pending JumpCloud. The older export workflow and separate simulation are reference material, not required production entry points.

## Responsibilities
JumpCloud: verified employee identity, SSO and access groups. Supabase: authorized shared state, task ownership, atomic claims, order follow-ups, audit and synchronization. Logiwa: authoritative orders, inventory, replenishment and movement verification. No Logiwa access is required for manual dispatch or task claiming. See AUTH_AND_TASKS.md and LOGIWA_INTEGRATION.md.

## Overview
Filter by multiple brands; show distinct affected orders and client/SKU counts, with category cards linking to relevant sections. Exclude shortages fully covered by verified free pickable inventory that need no replenishment or other intervention. Never exclude partially covered shortages solely because some shelf stock exists. Count orders once in overall totals. Preserve existing replenishment monitoring and special POD routing. Display last successful sync and stale/error state. Apply agreed 2 PM Eastern cutoff and oldest outstanding order first; confirm cutoff details with operations.

## Runner Assignment
Automatically route eligible uncovered physical pulls after excluding existing replenishment, POD, exclusive MV-M1, verified OOS and investigation cases. Show SKU, brand, affected orders, free inventory, required movement and assignment status. Prefer regular storage before last-resort locations. Create one active task per shortage episode; preserve manual overrides. Assigned means available to claim, In progress means claimed, Completed means runner work finished, not necessarily shortage cleared. Issues go to Investigation. Production claim ownership and cross-device synchronization are pending.

## Manual Dispatch Runner
Header button opens compact left-aligned popup. Fields: SKU/item, quantity, task type, urgency (Normal/Urgent/Low), location and optional notes. Dispatch creates an authorized shared task independently of Logiwa. Current form saves locally only; implement SUPABASE-02. Do not require a separate demo workspace to use the form.

## Replenishment Monitor
Read existing replenishment job codes, lines, quantities and status from Logiwa. Group by job, show outstanding/completed lines, prevent duplicate Runner assignments. Do not mark a shortage cleared merely because a job completes; reconcile with refreshed shortage data.

## Investigation
Route uncertain inventory, transfer/rework-only availability and Runner-reported issues here. Preserve issue reason, notes, affected orders and ownership. Allow authorized manual routing and resolution with audit. Never classify failed or incomplete inventory reads as OOS.

## Out of Stock
Only verified stockouts qualify. Group by client/SKU in compact collapsible cards, with one copy button per SKU and all affected order numbers visible on expansion. Each order/SKU combination has independent Needs Contact, Awaiting Response or Resolved status, date contacted and notes; no contact-person field. Automatically populate date when first moved to Awaiting Response if blank. Show counts by order follow-up and keep mixed-status SKUs active until every affected order is resolved. Preserve history and notes across sync; do not infer individual statuses from legacy SKU-level statuses. Use stable client/order/line identifiers in production and distinguish multiple affected SKUs in one order.
Exact clipboard template: Hi! [SKU] is currently O.O.S. Please advise how the customer would like to proceed. Thank you!
Copy only the message, not order numbers; no automatic sending.

## MV-M1 Portal
Route verified exclusive MV-M1 inventory here, and allow authorized manual routing without asserting stock exists. Track date added separately from date requested; support draft requests, waiting, partial receipt and verified receipt. Copy brand-filtered stock request messages. Prefer regular usable stock before MV-M1; receipt must be verified and reconciled before clearing shortages.

## POD Hats
The Game POD hat shortages requiring stock from building 88 to 100 are tracked separately. Identify available shelf stock first, then storage if needed; show SKU, quantity, source location and LPN. Verify transfer and reconcile. Do not duplicate Runner assignments.

## Dispatch Runner companion
Use JumpCloud identity, not separate employee passwords. Show available and claimed tasks, urgency and oldest-first ordering within priority. Claim atomically, record employee and time, prevent simultaneous ownership. Allow release before confirmed movement, partial pulls, completion and issue reporting. Show remaining quantity and locations. Sync outcomes to office dashboard across devices. Keep green visual identity and Zebra-friendly controls. No separate demo is required for production. Current production entry is gated; live claim transactions are not implemented.

## Design and operational safeguards
Compact rounded white cards, subtle borders, restrained emojis, static sidebar, unobtrusive chevrons rather than triangle disclosure markers. Keep copy actions minimal and avoid redundant information. Shelf/FM pickable; STS/STW/FL/R-100 and letter.number pseudo-shelves storage; exclude staging; REC-SOUTH and MV-M1 last resorts; 200/300 aisles belong to building 100. Validate location classification and quantities against actual provider fields.

## Delivery checklist
1. IT confirms Logiwa API version, endpoints, credentials, scopes, pagination and warehouse/client identifiers.
2. Configure JumpCloud and verified server sessions; review legacy access paths and Supabase RLS.
3. Implement read-only snapshot adapter and normalized routing; compare against exports.
4. Implement shared task and order follow-up transactions, audit, manual dispatch and multi-device synchronization.
5. Test full/partial shelf coverage, mixed OOS order statuses, copy text, routing precedence, duplicate sync, concurrent claims, partial pulls, issues, stale snapshots and device usability.
6. Obtain approval before real data use or inventory write-back; verify deployment and production access.

This is a requirements handoff, not a claim that production integrations are implemented. Provider configuration, database migration, deployment/browser acceptance testing and employer approval remain outstanding.
