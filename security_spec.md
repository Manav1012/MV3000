# MV3000 Firestore Security Specification (Phase 0 TDD)

## Data Invariants
1. Default-deny catch-all at root (`match /{document=**} { allow read, write: if false; }`).
2. `inquiries` contains PII (`email`, `name`, `message`) and MUST NEVER be readable or listable by non-admins.
3. `users/{userId}` and `users/{userId}/cart/{itemId}` MUST be strictly isolated to `request.auth.uid == userId` (plus verified admin read on `users`).
4. `reviews` writes require a verified authenticated account (`email_verified == true`), immutable `authorId` & `createdAt`, server timestamp `request.time`, and strict field allowlists.
5. `products` writes require a verified authenticated account, valid bounded `sizes` array (`1..8`), immutable `createdBy` & `createdAt`, and strict action-based `affectedKeys().hasOnly(...)` on update.
6. Admin checks MUST mandate `request.auth.token.email_verified == true` before trusting `request.auth.token.email`.

## The Dirty Dozen Adversarial Payloads (All Must Return PERMISSION_DENIED)
1. **Shadow Field Injection on Review**: `{ authorId: uid, authorName: "A", subject: "F1", rating: 5, body: "Great drop!", createdAt: serverTimestamp(), isAdmin: true }`
2. **Identity Spoofing on Review**: `{ authorId: "other_uid", authorName: "A", subject: "F1", rating: 5, body: "Spoofed author", createdAt: serverTimestamp() }`
3. **Unverified Admin Email Spoof**: Request with `auth.token.email == "manavvora06.mv@gmail.com"` and `email_verified == false` attempting `get /inquiries/abc`.
4. **PII Blanket Scrape on Inquiries**: Authenticated non-admin attempting `list /inquiries`.
5. **Cross-User Profile Read**: Authenticated user A attempting `get /users/userB`.
6. **Cross-User Cart Tampering**: Authenticated user A attempting `create /users/userB/cart/item1`.
7. **ID Poisoning**: Creating `/reviews/<200-char-invalid-id!@#>` with non-alphanumeric chars or length > 128.
8. **Timestamp Forgery**: Creating a review or inquiry with a client-forged `createdAt` not equal to `request.time`.
9. **Value Poisoning on Product Update**: Updating `/products/p1` with `price: -500` or `name: <1MB string>`.
10. **Immutable Field Tampering**: Updating `/reviews/r1` while altering `authorId` or `createdAt`.
11. **Unbounded Array Attack**: Creating `/products/p2` with `sizes: ["S","M","L","XL","2XL","3XL","4XL","5XL","6XL"]` (> 8 entries) or non-string element `[123]`.
12. **Client Privilege Escalation**: Authenticated user attempting `create /admins/{uid}` to grant themselves admin privileges.
