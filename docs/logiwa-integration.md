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
