<div align="center">
 
# 🎯 CrackInterview
 
### AI-Powered Mock Interview & Career Preparation Platform
 
*Practise with an AI interviewer that **speaks**, **listens**, **scores every answer** and shows you the **ideal answer**.*
 
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express_5-339933?logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)
![Redis](https://img.shields.io/badge/Redis-Sessions-DC382D?logo=redis&logoColor=white)
![LangGraph](https://img.shields.io/badge/LangGraph-AI_Agents-1C3C3C)
![Firebase](https://img.shields.io/badge/Firebase-Auth-FFCA28?logo=firebase&logoColor=black)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
 
**[🔗 Live Demo](#-live-demo)** · **[📸 Screenshots](#-screenshots)** · **[🏗 Architecture](#-architecture)** · **[🚀 Run Locally](#-getting-started)** · **[👤 Author](#-author)**
 
![Home](docs/screenshots/home.jpg)
 
</div>
 
---
 
## 📌 Table of Contents
 
1. [Overview](#-overview)
2. [Live Demo](#-live-demo)
3. [Key Features](#-key-features)
4. [Screenshots](#-screenshots)
5. [Tech Stack](#-tech-stack)
6. [Architecture](#-architecture)
7. [How the AI Works](#-how-the-ai-works)
8. [Security Design](#-security-design)
9. [Database Design](#-database-design)
10. [API Reference](#-api-reference)
11. [Engineering Challenges & Solutions](#-engineering-challenges--solutions)
12. [What This Project Demonstrates](#-what-this-project-demonstrates)
13. [Getting Started](#-getting-started)
14. [Project Structure](#-project-structure)
15. [Testing](#-testing)
16. [Limitations & Roadmap](#-limitations--roadmap)
17. [Author](#-author)
 
---
 
## 🧭 Overview
 
Interviews decide placements, yet most students never get to practise a **timed, spoken** interview and receive **objective feedback**. Question banks don't train speaking, peer mock interviews are hard to arrange, and paid mentors are expensive.
 
**CrackInterview** solves this with an always-available AI interviewer. The student picks a role, the AI asks six questions of increasing difficulty (optionally personalised from the student's resume), reads them aloud, listens to the spoken answer, scores it on eight criteria, explains what a strong answer looks like, and finally produces a full performance report.
 
| | |
|---|---|
| **Problem** | No affordable, realistic, repeatable interview practice for freshers |
| **Solution** | Voice-based AI interviewer with instant, structured feedback |
| **Users** | Students and freshers preparing for HR and technical rounds |
| **Type** | Full-stack, microservice-based web application |
 
---
 
## 🔗 Live Demo
 
| | |
|---|---|
| 🌐 Live app | `ADD-YOUR-LIVE-LINK-HERE` |
| 🎥 Demo video | `ADD-YOUR-VIDEO-LINK-HERE` |
| 💻 Source code | https://github.com/akabhishek2316/CrackInterview |
 
> Use **Chrome or Edge** (speech recognition needs a Chromium-based browser) and allow microphone access.
 
---
 
## ✨ Key Features
 
### 🎙 Interview experience
- **HR and Technical interviews** for any job role, 6 questions with progressive difficulty
- **Resume-personalised questions**: the AI reads your skills and projects and asks about them
- **Voice-first**: the AI reads each question aloud with a natural voice; you answer by speaking or typing
- **Realistic AI avatar video** that moves only while the AI is speaking
- **Timed answers** with a circular countdown and automatic submission at zero
- **Built-in code editor** (Monaco, the VS Code editor) for coding questions
- **Refresh-safe**: reload the page and the real remaining time and your typed answer are restored
- **Back / End Interview** buttons with confirmation, and the report opens immediately
 
### 📊 Feedback and analytics
- **8-criteria scoring** for every answer: correctness, clarity, relevance, detail, efficiency, communication, problem solving, creativity
- **Spoken feedback + Ideal answer** after each question, so the student learns on the spot
- **Final report**: overall score, summary, strengths, weaknesses, recommendations
- **Dashboard**: statistics, **radar graphs** (HR vs technical), paginated interview history
 
### 📄 Career tools
- **Resume Scorer**: ATS-style score, skills found, missing skills, improvement tips
- **Resume Builder**: step-by-step form, live A4 preview, print-ready PDF, mobile-friendly
- **AI Assistant**: floating chat for interview and resume doubts (rate-limited)
 
### 💳 Monetisation (coin wallet and UPI)
- 150 free coins on signup; plans are **served from the backend** (no hard-coded prices)
- **UPI payment** with QR code and app buttons, a **unique payable amount** per order, UTR plus mandatory receipt upload
- **Admin panel** to review receipts and approve or reject, with atomic, double-credit-proof approval
 
---
 
## 📸 Screenshots
 
<table>
<tr>
<td width="50%"><b>Dashboard with radar graphs</b><br><img src="docs/screenshots/dashboard.jpg"></td>
<td width="50%"><b>Interview setup</b><br><img src="docs/screenshots/setup.jpg"></td>
</tr>
<tr>
<td><b>Instructions before the interview</b><br><img src="docs/screenshots/instructions.jpg"></td>
<td><b>Live interview with AI interviewer</b><br><img src="docs/screenshots/live-interview.jpg"></td>
</tr>
<tr>
<td><b>Feedback and ideal answer</b><br><img src="docs/screenshots/feedback.jpg"></td>
<td><b>Interview report</b><br><img src="docs/screenshots/report.jpg"></td>
</tr>
<tr>
<td><b>Resume scorer</b><br><img src="docs/screenshots/resume-scorer.jpg"></td>
<td><b>Resume builder with live preview</b><br><img src="docs/screenshots/resume-builder.jpg"></td>
</tr>
<tr>
<td><b>Plans and coins</b><br><img src="docs/screenshots/plans.jpg"></td>
<td><b>UPI payment</b><br><img src="docs/screenshots/billing-upi.jpg"></td>
</tr>
<tr>
<td><b>Admin payment review</b><br><img src="docs/screenshots/admin-payments.jpg"></td>
<td><b>AI assistant</b><br><img src="docs/screenshots/ai-assistant.jpg"></td>
</tr>
</table>
 
> Screenshots use sample data.
 
---
 
## 🧰 Tech Stack
 
| Layer | Technology | Why |
|---|---|---|
| **Frontend** | React 19, Vite, Tailwind CSS 4 | Fast, component-based, responsive UI |
| State / routing | Redux Toolkit, React Router 7, Axios | Global user and coin state, page routes |
| UI extras | Monaco Editor, Motion, qrcode.react, React Icons | Code editor, animations, UPI QR |
| **Voice** | Web Speech API (SpeechSynthesis and SpeechRecognition) | Speaking and listening in the browser, no extra service |
| **Backend** | Node.js, Express 5 | One language across the stack |
| Gateway | express-http-proxy, cors, cookie-parser, morgan | Single entry point, auth and routing |
| **Database** | MongoDB with Mongoose 9 | Interview is a natural nested document |
| **Sessions** | Redis (ioredis) | Fast session lookup with a 7-day TTL |
| **Auth** | Firebase Authentication (Google) and Admin SDK | No password handling |
| **AI** | Groq-hosted LLM, LangChain, **LangGraph** | Low latency and an explicit agent workflow |
| Uploads | multer, pdf-parse | Resume PDF and receipt image handling |
| Payments | UPI deep links and QR | Works for Indian users without a gateway fee |
 
---
 
## 🏗 Architecture
 
The browser talks **only to the API Gateway**. The gateway validates the session in Redis, adds the user identity and forwards to the right microservice.
 
```mermaid
flowchart LR
    U[Browser<br/>React + Web Speech API] -->|HTTPS + session cookie| G[API Gateway :6000<br/>CORS, session check, routing]
    G --> A[Auth Service :6001<br/>login, wallet, billing, admin]
    G --> R[Resume Service :6002<br/>upload, parse, analyse]
    G --> I[Interview Service :6003<br/>agents, feedback, report, assistant]
    G -.session lookup.-> RD[(Redis)]
    A --> M[(MongoDB)]
    R --> M
    I --> M
    A -.verify token.-> F[Firebase Auth]
    R -.LLM.-> L[Groq API]
    I -.LLM.-> L
```
 
**Why microservices?** Each service has one responsibility, can be scaled and deployed independently, and a failure in one (for example the AI provider) does not bring down login or billing.
 
---
 
## 🤖 How the AI Works
 
The interview is a **LangGraph state machine** with three agents and conditional routing.
 
```mermaid
flowchart TD
    S([START]) --> RT{router<br/>action?}
    RT -->|start| IA[Interview Agent<br/>generate 6 questions]
    RT -->|feedback| FA[Feedback Agent<br/>score the answer]
    IA --> E1([END])
    FA --> C{last question?}
    C -->|yes| SA[Summary Agent<br/>final report]
    C -->|no| E2([END])
    SA --> E3([END])
```
 
| Agent | Input | Output |
|---|---|---|
| **Interview Agent** | Role, type (HR/technical), optional resume | 6 questions with difficulty and timer |
| **Feedback Agent** | Question, answer, difficulty | 8 scores (0-100), short feedback, improvements, ideal answer |
| **Summary Agent** | All answered questions | Overall score, summary, strengths, weaknesses, recommendations |
 
**Prompt engineering highlights**
- Fixed difficulty ladder: technical *easy, easy, medium, hard, medium, hard*
- Practical or coding questions for software roles
- Score bands (for example 90-100 outstanding … 0-39 incorrect) so scoring is consistent
- Model must return **strict JSON**, which the server parses and validates
- Low temperature (0.2) and configurable model through `GROQ_MODEL`
 
### One interview question, end to end
 
```mermaid
sequenceDiagram
    participant U as Student
    participant B as Browser
    participant G as Gateway
    participant I as Interview Service
    participant L as LLM
    B->>B: Read question aloud (SpeechSynthesis)
    U->>B: Speak answer (SpeechRecognition) or type
    B->>G: POST /api/interview/answer
    G->>G: Validate session in Redis
    G->>I: forward with x-user-id
    I->>L: Feedback Agent prompt
    L-->>I: scores + feedback + ideal answer (JSON)
    I->>I: save to MongoDB
    I-->>B: feedback
    B->>B: Speak feedback, ideal answer and next question
```
 
---
 
## 🔐 Security Design
 
| Area | What is done |
|---|---|
| Authentication | Google sign-in via Firebase; ID token verified **server-side** |
| Sessions | Random session ID in an **HTTP-only cookie**; data in Redis with 7-day expiry |
| Gateway | Every route except login and public plans passes a session check; user ID is injected by the gateway |
| Authorisation | Interviews are always queried with the user's ID (no access to other people's reports); admin routes use a server-side e-mail allow-list |
| Upload safety | Receipt limited to **2 MB**; real file type checked from **magic bytes**, not the file name |
| Payment integrity | **Unique payable amount** per active order (partial unique index), unique UTR, **atomic** `findOneAndUpdate` on approve/reject so coins can never be credited twice; orders expire in 30 minutes |
| Abuse control | AI assistant limited to **15 requests/minute/user** |
| Secrets | Keys only in `.env` / service-account file, both git-ignored |
 
---
 
## 🗄 Database Design
 
```mermaid
erDiagram
    USER ||--o{ INTERVIEW : takes
    USER ||--o| RESUME : has
    USER ||--o{ ORDER : places
    USER {
        string firebaseUid
        string name
        string email
        number interviewCoin
        string plan
    }
    INTERVIEW {
        string type
        string role
        boolean useResume
        number currentQuestion
        array questions
        number overallScore
        string status
    }
    RESUME {
        string extractedText
        number score
        array skills
        array missingSkills
        string suggestedRole
    }
    ORDER {
        string planId
        number amountPaise
        string utr
        string status
        date expiresAt
    }
```
 
Questions, answers and feedback are **embedded** in the interview document, so a whole report loads in one read.
 
---
 
## 📡 API Reference
 
All calls go through the gateway (`:6000`). *Session* means a valid login cookie is required.
 
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/login` | Public | Verify Firebase token, create session |
| POST | `/api/auth/logout` | Session | End session |
| GET | `/api/auth/public-plans` | Public | Plans for the home page |
| POST | `/api/auth/use-coins` | Session | Deduct coins for a paid action |
| GET | `/api/auth/billing/plans` · `/wallet` · `/orders` | Session | Plans, balance, own orders |
| POST | `/api/auth/billing/orders` | Session | Create order with unique amount |
| POST | `/api/auth/billing/orders/:id/utr` | Session | Submit UTR and receipt (multipart) |
| POST | `/api/auth/billing/orders/:id/cancel` | Session | Cancel unpaid order |
| GET/POST | `/api/auth/billing/admin/...` | Admin | List, view receipt, approve, reject |
| POST | `/api/resume/upload` | Session | Upload PDF and analyse |
| GET | `/api/resume/get-resume` | Session | Fetch stored analysis |
| POST | `/api/interview/start` | Session | Create interview and questions |
| POST | `/api/interview/answer` | Session | Evaluate an answer (report after last) |
| POST | `/api/interview/end` | Session | End early and build report |
| GET | `/api/interview/history` | Session | All interviews of the user |
| GET | `/api/interview/:id` | Session | One interview / report |
| POST | `/api/interview/assistant/chat` | Session | AI assistant (rate-limited) |
| GET | `/api/me` | Session | Current user |
 
---
 
## 🧩 Engineering Challenges & Solutions
 
| Challenge | Solution |
|---|---|
| Timer went out of sync after refresh or tab switch | Timer based on a **stored deadline**, not a decrementing counter; answer restored from local storage |
| AI video paused for seconds between sentences, breaking realism | Video is driven by the speech **start/end events**, pausing only between sentences |
| Browser voice sounded male for a female avatar and too fast | Voice picker by gender and language (en-IN / en-US), speaking rate 0.95 |
| Manual UPI payments cannot be matched to users | **Unique payable amount** per order + UTR + receipt + admin approval |
| Double approval could credit coins twice | Atomic status transition with `findOneAndUpdate` |
| LLM sometimes wraps JSON in extra text | Server strips code fences, parses the first JSON object, retries on failure |
| Resume preview broke on mobile | A4 paper scaled with CSS transform and `ResizeObserver`, reset for print |
| Hard-coded prices drifted from the backend | Plans fetched from the API; the pricing section hides itself if the fetch fails |
 
---
 
## 💼 What This Project Demonstrates
 
- **Full-stack development**: React, Node/Express, MongoDB, Redis end to end
- **System design**: API gateway, microservices, session management, indexing, atomic operations
- **Applied AI / LLM engineering**: prompt design, structured JSON output, multi-agent workflow with LangGraph
- **Security thinking**: server-side auth, HTTP-only cookies, upload validation, rate limiting, payment integrity
- **Product thinking**: complete user journey from sign-up to report, monetisation, admin tooling
- **UX detail**: voice interaction, refresh-safe timers, mobile responsiveness, confirmation flows
- **Clean engineering**: environment-based configuration, separation of concerns, documented APIs
 
---
 
## 🚀 Getting Started
 
### Prerequisites
- Node.js 20+
- MongoDB (local or Atlas) and Redis (local or Upstash)
- Firebase project with **Google sign-in** enabled
- Groq API key ([console.groq.com](https://console.groq.com))
 
### 1. Clone and install
```bash
git clone https://github.com/akabhishek2316/CrackInterview.git
cd CrackInterview
 
cd frontend && npm install && cd ..
for s in gateway services/auth services/resume services/interview; do
  (cd backend/$s && npm install)
done
```
 
### 2. Environment variables
Create a `.env` in each folder. **Never commit real keys.**
 
<details>
<summary><b>frontend/.env</b></summary>
 
```env
VITE_API_URL=http://localhost:6000
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
```
</details>
 
<details>
<summary><b>backend/gateway/.env</b></summary>
 
```env
PORT=6000
CLIENT_URL=http://localhost:5173
AUTH_SERVICE_URL=http://localhost:6001
RESUME_SERVICE_URL=http://localhost:6002
INTERVIEW_SERVICE_URL=http://localhost:6003
REDIS_URL=redis://localhost:6379
```
</details>
 
<details>
<summary><b>backend/services/auth/.env</b></summary>
 
```env
PORT=6001
MONGODB_URL=
REDIS_URL=redis://localhost:6379
ADMIN_EMAILS=you@example.com
UPI_ID=yourupi@bank
UPI_NAME=Your Name
```
Also place your Firebase service-account file at `backend/services/auth/serviceAccountKey.json`.
</details>
 
<details>
<summary><b>backend/services/resume/.env and backend/services/interview/.env</b></summary>
 
```env
PORT=6002            # use 6003 for the interview service
MONGODB_URL=
GROQ_API_KEY=
GROQ_MODEL=openai/gpt-oss-120b
```
</details>
 
### 3. Run (one terminal each)
```bash
cd backend/services/auth      && npm run dev
cd backend/services/resume    && npm run dev
cd backend/services/interview && npm run dev
cd backend/gateway            && npm run dev
cd frontend                   && npm run dev
```
Open **http://localhost:5173**.
 
### Recommended `.gitignore`
```gitignore
node_modules/
.env
*.env
serviceAccountKey.json
dist/
```
 
### Coin pricing (frontend-defined)
| Action | Coins |
|---|---|
| New account | +150 |
| Start interview | 20 |
| Use / change resume in setup | 5 |
| Resume Scorer | 10 |
| Resume Builder PDF | 5 |
 
### Deployment suggestion
Frontend on Cloudflare Pages or Netlify, backend on Render, MongoDB Atlas, Upstash Redis. For cross-domain cookies set `secure: true` and `sameSite: "none"`, and add the frontend domain to Firebase **Authorized domains**.
 
---
 
## 📁 Project Structure
 
```
CrackInterview/
├── frontend/
│   ├── apis/                 Axios API functions
│   └── src/
│       ├── components/       sidebar, interview, resume, billing, assistant
│       ├── pages/            Home, Dashboard, Interview, Report, Scorer, Billing, Admin
│       └── redux/, utils/
├── backend/
│   ├── gateway/              session check + proxy
│   ├── shared/redis/         common Redis client
│   └── services/
│       ├── auth/             login, wallet, plans, orders, admin
│       ├── resume/           upload, parse, AI analysis
│       └── interview/        agents, graph, prompts, assistant
└── docs/screenshots/
```
 
---
 
## ✅ Testing
 
Tested manually with Postman and in Chrome/Edge on desktop and mobile widths:
 
- Login, protected routes without a session, session expiry
- Resume upload (valid PDF and wrong file type)
- Full interview flow: start, voice, submit, auto-submit on timeout, refresh during a question, Back, End, report
- Access to another user's interview (must fail)
- Payments: order creation, missing receipt, fake file extension, admin approval, double approval, non-admin access
- Assistant rate limit and mobile layouts
 
---
 
## ⚠️ Limitations & Roadmap
 
**Current limitations**
- AI scores are guidance, not an official evaluation
- Voice and recognition quality depend on browser, device and accent
- Code answers are reviewed by the AI, not executed
- English only; UPI payments are verified manually
 
**Roadmap**
- [ ] Sandboxed code execution with test cases
- [ ] Video and body-language analysis (eye contact, filler words)
- [ ] Company-wise interview patterns and adjustable difficulty
- [ ] Career roadmap agent based on weak areas
- [ ] Automatic payment gateway
- [ ] Hindi and multilingual interviews
- [ ] Mobile app and placement-cell dashboard
 
---
 
## 👤 Author
 
**Abhishek Kumar**
B.Tech, Computer Science and Engineering (2026-27), Rameshwaram Institute of Technology and Management, Lucknow (AKTU)
 
- GitHub: [@akabhishek2316](https://github.com/akabhishek2316)
- LinkedIn: `ADD-YOUR-LINKEDIN-LINK`
- Email: `ADD-YOUR-EMAIL`
 
⭐ If you like this project, please star the repository.
 
