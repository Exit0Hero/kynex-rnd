# 40 — Complete Navigation Map

Hierarchical map of Hinge's navigation. Provenance: **[P]** pixel-inspected, **[D]** documented (text), **[B]** bytecode name, **[PROP]** our proposal. Bottom nav **Home · My Care · Progress · Library** confirmed pixel-level (Home screenshot) [P].

## Hinge navigation (evidence-based)
```
Pre-auth (LoginStack)
├─ Welcome / Login [P]  — sign-in: phone/SMS, email, Google, Apple [D]
├─ Registration (WebView) [P-device] — name, DOB, ZIP
└─ Phone OTP verify [P-device]

Post-auth (MainStack → BottomTab) [P]
├─ HOME [P]
│  ├─ "Good afternoon" header + profile + chat/message icon [P]
│  ├─ Weekly goal ring (e.g. 0/3) + streak [P]
│  ├─ Today → daily playlist card ("Anthony's daily playlist, 12 min") → Start [P]
│  │   └─ Exercise session flow → see 41_EXERCISE_SESSION_STATE_MACHINE [P/D]
│  └─ Enso card ("Pain relief treatment") → Continue → Enso session [P]
├─ MY CARE [P tab]
│  ├─ Message care team (Stream chat) [D]
│  ├─ Schedule / join video visit (PiP + call controls) [P]
│  └─ Robin AI assistant (chat, thumbs up/down, escalate to PT) [P]
├─ PROGRESS [P tab]
│  ├─ Streaks, pain trendlines [D]
│  ├─ HingeScore over time (bands Limited→Exceptional, percentile) [P deck]
│  └─ Movement Analysis results (ROM°, pain, "Discuss your score", "Analyze another area") [P deck]
├─ LIBRARY (+ Explore) [P tab / D]
│  ├─ Exercise sessions by body area [D]
│  ├─ Favorites (saved ET sessions) [D]
│  └─ Educational articles / Motion Insights library [D]
└─ SETTINGS (gear on Home) [D]
   ├─ Session reminders [D]
   ├─ Account / biometric lock (ScreenLockModal) [B]
   └─ Consent / preferences [B]
```

## Exercise Therapy sub-flow (from Exercise Therapy screenshot) [P]
`Library/Home → ET session preview (Level, duration, equipment, exercise list) → Begin → per-exercise [camera/instructions/reps/points/pause] → session summary`

## Coverage counts
Tabs confirmed pixel-level: 4/4. Screens pixel-inspected: 7 (Home, session, ET preview, video visit, Enso, HingeScore/Movement Analysis, Robin). Documented sub-screens: ~10. Bytecode-only: ~25. Remaining Play/App-Store screenshots to map: ~16.

## Our independent navigation [PROP]
Our MVP tabs (Home · Train · Progress · More) differ by design; full spec in [42_SCREEN_BY_SCREEN_PRODUCT_SPEC] + [RESEARCH/11-screen-specifications]. We do not replicate Hinge's exact IA or labels.
