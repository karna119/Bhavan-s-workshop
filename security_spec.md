# Security Specification — Neuralbro LMS

## 1. Data Invariants
1. **Identity Integrity**: Every user-owned document (`users/{userId}`, `learnerProgress/{userId}`, `topicNotes/{noteId}`, `capstones/{capstoneId}`, `peerFeedback/{feedbackId}`) must bind `uid` / `reviewerUid` strictly to `request.auth.uid`.
2. **No Self-Assigned Privilege Escalation**: A newly registered user creating `users/{userId}` can only assign `role == 'student'` (unless they match the bootstrapped verified admin email). Only an existing Admin can write `/admins/{userId}`, `/instructors/{userId}`, or modify another user's `role` field.
3. **PII Isolation**: Email addresses in `/users/{userId}` are readable only by the document owner or an Admin (`isOwner(userId) || isAdmin()`). Cohort views read from `/learnerProgress/{userId}` which stores zero PII.
4. **Terminal State Locking**: Once a `capstones/{capstoneId}` document reaches `status == 'reviewed'`, the student owner cannot alter its fields; only an Instructor or Admin can override or update review fields.
5. **Temporal Integrity & Bounded Payloads**: `createdAt` and `updatedAt` must equal `request.time` on writes; all strings enforce `.size()` bounds; `completedTopicIds` is bounded to `<= 17` elements; document IDs match `^[a-zA-Z0-9_\\-]+$`.
6. **Zero Blanket List Queries**: Every `allow list` rule evaluates `resource.data` against `request.auth.uid`, role lookup, or explicit published/submitted status.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Self-Admin Escalation**: Student writes `/users/{uid}` with `role: 'admin'`.
2. **Unverified Email Write**: Authenticated user with `email_verified: false` creates `/capstones/cap1`.
3. **UID Spoofing on Capstone**: User A creates `/capstones/cap2` with `uid: 'userB'`.
4. **Shadow Field Injection (Ghost Field)**: User creates `/topicNotes/u1_topic_1` including extra field `isApproved: true`.
5. **PII Leakage Read**: User A attempts `get` on `/users/userB`.
6. **Blanket User List Scraping**: Non-admin student attempts `list` on `/users`.
7. **Post-Review Tampering**: Student updates `/capstones/cap1` after `status == 'reviewed'` to increase `testQuestionsPassed`.
8. **Student Grading Own Capstone**: Student updates `/capstones/cap1` setting `rubricScore: 100, status: 'reviewed'`.
9. **Resource Poisoning (Oversized ID)**: User writes `/capstones/<200-char-invalid-id!@#>` or `noteText` > 4000 chars.
10. **Forged Timestamp**: User creates `/capstones/cap3` with `createdAt: '2020-01-01T00:00:00Z'` instead of `request.time`.
11. **Unbounded Array Bomb**: User writes `/learnerProgress/{uid}` with `completedTopicIds` containing 50 entries (> 17).
12. **Orphan Peer Feedback**: User creates `/peerFeedback/fb1` referencing a non-existent `capstoneId: 'does_not_exist'`.
