# CampusFix – Your Campus. Your Voice. Better Solutions.

## Run in VS Code
1. Unzip, open the folder in VS Code, open a terminal.
2. `npm install`
3. `copy .env.example .env` (Windows) or `cp .env.example .env`, then fill in your Firebase web-app values.
4. `npm run dev` → open http://localhost:5173

## Firebase setup (≈10 min)
1. console.firebase.google.com → Add project → Add **Web app** → copy config into `.env`.
2. Build → **Authentication** → Get started → enable **Email/Password**.
3. Build → **Firestore Database** → Create (production mode) → **Rules** tab → paste `firestore.rules` → Publish.
4. Build → **Storage** → Get started (new buckets may require the Blaze plan; photo upload fails without it, everything else works) → **Rules** → paste `storage.rules`.
5. **Create the admin (trusted assignment):** register a normal account in the app, then in Firestore → `users` → that user's document → change `role` from `student` to `admin`. Rules block users from setting admin themselves. Log out/in.

## Demo script (5 scenarios)
1. Student registers → **Report an Issue**: "Projector not working in Room 204", Lab, shows suggested priority → submit → ID `CF-2026-0001`.
2. Log in as admin → complaint appears in Overview / All Complaints (try search + filters).
3. Open it → set **In Progress** + remark → Save (student view updates live).
4. Set **Resolved**, upload a repair photo → Save.
5. Student → **Track Issue** → sees timeline, remarks, proof photo → **Yes, resolved** or **Request reopen**. A second student can press **I HAVE THIS PROBLEM TOO**.

## Pitch
**Problem:** Campus issues are reported verbally or by scattered messages, never tracked, and students never learn the outcome.
**Solution:** One platform with unique IDs, live status, admin remarks, and photo proof of every fix.
**USPs:** community support counts, photo-proof confirmation/reopen, transparent rule-based priority.
**Stack:** React + Vite, Tailwind, Firebase Auth/Firestore/Storage, Recharts, Lucide.

**2-minute script:** "Every campus has broken projectors and dropping Wi-Fi, but reporting them is a black hole. CampusFix fixes that. [Report Room 204] – I get ID CF-2026-0001 and a suggested priority from clear keyword rules, not AI. [Admin] – the admin sees it instantly, marks it In Progress, then Resolved with an after-repair photo. [Student] – I see the timeline and proof, and I can confirm or reopen. Classmates can click 'I have this problem too' so admins see the real impact. All numbers on the dashboards come straight from Firestore."

**Judge Q&A:** *How do you prevent fake admins?* Role is only set manually in Firestore; rules reject `role != student` on signup. *Duplicate IDs?* IDs come from a Firestore transaction on a counter. *Is the priority AI?* No – transparent keyword rules in `src/utils/priority.js`. *Scale?* Firestore + indexes; next steps: push/email notifications, duplicate detection.

## Known limitations
- Issues are readable by any signed-in user (needed for "I have this problem too"); only owners/admins can modify them.
- The `notifications` collection and in-app notifications were not implemented (time).
- Photo upload requires Firebase Storage to be enabled.
