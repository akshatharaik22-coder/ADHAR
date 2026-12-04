# AadhaarVoteGuard – Secure Online Voting System

Voters verify with their **Aadhaar number**, confirm with an **email OTP**, receive a short-lived **JWT**,
cast **one vote**, and anyone can see **live results**.

**Stack:** React (client) · Node.js + Express (server) · MySQL · Nodemailer (Gmail) · JWT

```
AadhaarVoteGuard/
├── server/      Express REST API  (default http://localhost:5001)
│   ├── src/     config/ controllers/ middleware/ routes/ services/ utils/
│   └── scripts/doctor.js   <- checks your setup and tells you what is wrong
├── client/      React app         (http://localhost:3000)
└── database/    optional SQL helpers (your existing database is reused as it is)
```

## Database
This project uses your **existing** MySQL database and these existing names only:

| Table | Columns used |
|---|---|
| `voters` | `aadhaar_number`, `email`, `has_voted` |
| `candidates` | `id`, `name`, `party`, `vote_count` |
| `votes` | `aadhaar_number`, `candidate_id` |

Optional: run `database/add_unique_vote_rule.sql` once to make MySQL itself reject duplicate votes.

## Setup (Windows PowerShell)
```powershell
# 1) Backend
cd AadhaarVoteGuard\server
npm install
copy .env.example .env
notepad .env            # fill in DB_*, JWT_SECRET, EMAIL_*  (DB values = same as your old project)
npm run doctor          # checks .env, port, MySQL tables and Gmail login
npm start

# 2) Frontend (open a second PowerShell window)
cd AadhaarVoteGuard\client
npm install
copy .env.example .env
npm start               # opens http://localhost:3000
```
Quick check that the right backend is running: open http://localhost:5001/api/health →
`{"status":"ok","database":"connected",...}`

## Sending the OTP
* `OTP_MODE=email` (normal): OTP is emailed with Gmail. `EMAIL_PASS` must be a Google **App Password**
  (Google Account → Security → 2-Step Verification → App passwords), for the same account as `EMAIL_USER`.
* `OTP_MODE=console` (**development only**): the OTP is printed in the server terminal so you can test login,
  voting and results while Gmail is not ready. Switch it back to `email` before your final demo.

If `npm run doctor` says *"Gmail rejected the login (535)"*, it is a Google account issue (wrong/revoked App Password,
or the App Password was created in a different Google account) – not a code problem.

## Port already in use
```powershell
netstat -ano | findstr :5001
taskkill /PID <number-from-last-column> /F
```

## API
| Method | URL | Auth | Purpose |
|---|---|---|---|
| POST | /api/auth/send-otp | – | `{aadhaar}` → emails OTP |
| POST | /api/auth/verify-otp | – | `{aadhaar, otp}` → `{token}` |
| GET | /api/vote/candidates | Bearer token | list candidates |
| POST | /api/vote/cast | Bearer token | `{candidateId}` |
| GET | /api/vote/results | – | counts + percentages |
| GET | /api/health | – | server + database check |

## Security summary (for your viva)
* OTP: `crypto.randomInt`, 6 digits, 5-minute expiry, single use, 5 wrong tries, 30 s resend gap.
* JWT (HS256, 15 min) required on candidate and vote endpoints; Aadhaar for the vote comes from the token, never from the request body.
* Duplicate voting stopped by: `has_voted` check inside a DB transaction with a row lock (`FOR UPDATE`), a conditional update, and (optionally) a UNIQUE key on `votes.aadhaar_number`.
* All SQL uses parameters. Rate limiting on OTP routes. Secrets only in `.env` (git-ignored).

## Tests
```powershell
cd client
npm test -- --watchAll=false
```

## Push to a NEW GitHub repository
```powershell
cd AadhaarVoteGuard
git init
git add .
git status            # make sure .env files and node_modules are NOT listed
git commit -m "AadhaarVoteGuard: secure online voting system"
git branch -M main
git remote add origin https://github.com/<your-username>/<new-repo-name>.git
git push -u origin main
```
