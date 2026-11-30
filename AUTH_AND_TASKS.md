# Employee identity and task ownership

JumpCloud is the intended identity provider for Assist and Runner. Demo access is anonymous and isolated from production. Production Runner access is disabled pending SSO. Legacy source is retained for reference, not an approved production login path.

## TODO(JUMPCLOUD-01)
IT must select supported SAML/OIDC integration and session architecture, configure application registration, callback URLs, issuer/audience validation, group mapping, logout and session expiry. Map verified immutable employee IDs to authorized workspace roles and database sessions. Do not accept self-asserted identity or expose secrets. Review legacy routes and revoke obsolete password access before production rollout. No identity provider settings are assumed.

## TODO(SUPABASE-01)
Implement atomic claim/release using authenticated employee ID, conditional status/version update, claim timestamp and ownership checks. Restrict task changes by role and owner; record partial pulls, completion, issue and audit events. Synchronize Assist and Runner across devices. Test simultaneous claims and expired sessions. No Logiwa API is required to claim tasks. Logiwa is only needed for inventory and transfer verification/reconciliation.

## TODO(SUPABASE-02) and order follow-ups
Manual dispatch creates an authorized task with SKU/item, quantity, task type, urgency, location and optional notes. Persist independent OOS follow-ups by client/SKU/order (stable line identifiers where needed), with status, date and notes. Preserve audit and role checks. See [FUNCTIONAL_REQUIREMENTS.md](FUNCTIONAL_REQUIREMENTS.md). Separate demo pages are reference only, not required production workflow.
