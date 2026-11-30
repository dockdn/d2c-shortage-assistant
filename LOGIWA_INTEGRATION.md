# Logiwa integration handoff

Production URL: https://d2c-assist.vercel.app/
Repository: dockdn/d2c-shortage-assistant, main.

## Current boundaries
Root index.html is an integration demonstration with sample data and local browser state. demo.html is an isolated two-window simulation; claim ownership is not atomic or cross-device. runner/index.html is the production companion with access disabled pending JumpCloud SSO, not connected to the new demo state. legacy-assist.html retains the earlier export-based workflow. No Logiwa API calls or inventory writes are enabled.

## Integration architecture
Browser → authenticated server-side adapter → Logiwa. Server validates workspace membership and role; never expose Logiwa credentials or Supabase service-role keys to browsers. Configure secrets in Vercel server environment only after IT confirms authentication method, tenant, API version and scopes. Do not assume one key or one endpoint per report. Start read-only.

## Provider discovery checklist
Confirm base URL, tenant/warehouse/client identifiers, authentication/token renewal, shortage/order line retrieval, inventory by location and LPN, free versus allocated quantities, replenishment job and line status, transfer validation and confirmation, pagination, timestamps/timezone, rate limits, sandbox, error responses and idempotency. All provider routes and field names remain TBD.

## Proposed normalized contract (internal, not Logiwa API)
- Snapshot: fetchedAt, sourceWatermark, complete, errors, shortageLines[], inventoryRows[], replenishmentLines[].
- Shortage line: clientId, brand, sku, orderId, lineId, createdAt, outstandingQty, warehouseId, POD flag.
- Inventory row: clientId, sku, warehouseId, location, locationType, LPN, onHandQty, allocatedQty, freeQty, verificationStatus.
- Replenishment line: jobId, lineId, clientId, sku, outstandingQty, status, updatedAt.
- Runner task: taskId, shortageEpisodeId, clientId, sku, requiredQty, pulledQty, locations[], status, claimedBy, claimedAt, completedAt, issueReason, version.

## Routing precedence
1. Existing replenishment report membership → Replenishment Monitor; no duplicate runner task.
2. POD hats → POD Hats; plan 88-to-100 transfer.
3. Verified exclusively MV-M1 availability → MV-M1 Portal.
4. Verified zero usable inventory → Out of Stock.
5. Inventory uncertainty, transfer/rework-only stock, or reported issue → Investigation.
6. Exclude fully covered verified pickable shelf shortages requiring no intervention; calculate remaining uncovered quantities for partial coverage.
7. Remaining eligible shortages → automatically assigned to Runner.
Preserve manual overrides and stable shortage episode IDs. Never infer OOS from failed/partial reads. Use client + SKU + warehouse for matching, deduplicate order lines, sort oldest outstanding order first.

Shelf and FM are pickable; STS, STW, FL, R-100 and letter.number pseudo-shelves are storage. Exclude staging from usable pull locations. REC-SOUTH and MV-M1 are last resorts; prefer regular storage. 200/300 aisles belong to Building 100. Calculate coverage from verified free quantities and outstanding replenishment, avoiding double counting. Track MV-M1 date added and date requested separately. Confirm cutoff rules with operations (2 PM Eastern).

## Sync and task lifecycle
Task claiming and release are Supabase transactions, not Logiwa API operations. Employee identity comes from JumpCloud. See AUTH_AND_TASKS.md.
Sync Now should fetch a complete authorized snapshot, validate it, reconcile idempotently, then publish last successful sync and stale/error indicators. Preserve last good snapshot on failure. Do not overwrite contact notes, request dates or active claims. Automatic routing creates one eligible active task per shortage episode; assignment does not mean claimed.
Claim: atomic server-side conditional update from Assigned to In progress with authenticated employee ID and timestamp. Release only if authorized and no confirmed movement; prevent concurrent claims. Partial pulls retain remaining quantity. Issue moves to Investigation. Completion requires verified transfer result and reconciliation; distinguish runner completion from cleared Logiwa shortage. Use transactional updates, audit events and idempotency keys; retry safely. Existing runner_tasks schema and policies require review before any migration. No production migration is included.

## Source integration points
- index.html: lpSyncNow (snapshot retrieval), ovSample (normalized snapshot replacement), lpQueueRows/lpAutoAssignDemo (routing and task reconciliation), lpM1View (requests), lpOosView (verified stockout), lpReplenishment (job status), lpPodView (transfer planning), lpInvestigation (exceptions).
- runner/index.html: refresh (authenticated task reads), SUPABASE-01 claim/release transaction to be implemented independently of Logiwa, pull and issue handlers (verified outcomes), isolated transfer demo (future provider validation).
- demo.html: keep fictional data and browser storage isolated; never send to provider or production task tables.

## Acceptance tests
Compare snapshot against exports; test multiple clients with same SKU, pagination, stale data, partial API failure, duplicate sync, existing replenishment, exclusive MV-M1, OOS, POD, investigation, regular shelf/storage, simultaneous claims, partial pulls, release, issue, transfer failure and completed-but-still-short reconciliation. Verify authorization, audit, rate limits and device behavior. Enable write-back only with separate employer approval and sandbox testing.

## Current functional requirements
See [FUNCTIONAL_REQUIREMENTS.md](FUNCTIONAL_REQUIREMENTS.md). OOS follow-ups are independently tracked per client/SKU/order, not per SKU alone; preserve dates, statuses and notes across refreshes. Manual dispatch and claims are Supabase operations, not Logiwa operations.
