# Security Specification: Adoles tek Lab Landing, Assessment & Admin Console

## 1. Data Invariants

1. **Authenticated Assessment & Lead Creation**: Only signed-up, email-verified users (`request.auth != null && request.auth.token.email_verified == true`) may create their `/users/{userId}` registration record or submit a `Lead` to `/leads/{leadId}` with `ownerUid == request.auth.uid` and `status == 'new'`.
2. **Strict PII & Lead Ownership Isolation**: Visitors and non-admin users can never read, list, update, or delete any other user's profile or lead document. Regular users can only read their own `/users/{uid}` and `/leads` where `resource.data.ownerUid == request.auth.uid`.
3. **Exclusive Admin Access**: Only the verified administrator (`adolemichael001@gmail.com`) or an entry in `/admins/{uid}` may list all leads, update lead status (`new` -> `contacted` -> `enrolled`), or delete leads.
4. **Immutable Audit & Ownership Fields**: `ownerUid`, `uid`, and `createdAt` are immutable after creation; `updatedAt` must always equal `request.time`.
5. **Strict Key Allowlists**: Both `create` and `update` enforce `hasAll` and `hasOnly` / `affectedKeys().hasOnly(...)` to block shadow fields.
