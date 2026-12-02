# T2 Source Register — access date 2026-12-02

All sources public. Quotes ≤15 words, verbatim. Confidence: VP=Verified Public, VO=Verified Observation, I=Inferred, U=Unknown.

| # | Source URL | Type | Read | Key evidence (verbatim ≤15 words) | Conf |
|---|---|---|---|---|---|
| 1 | experience.hingehealth.com/welcome | Interactive demo gate | VO (full) | Lead form; `/virtual-physical-therapy` & `/migraines` redirect to `/welcome` | VO |
| 2 | www.hingehealth.com/user-manual/ | User manual v1.0 (24-Mar-2025) | Full (103k chars) | "provides real-time exercise form feedback while you move"; "no human will watch you"; "Playlists typically take 10-15 minutes" | VP |
| 3 | www.hingehealth.com/gb/en/user-manual/ | GB manual v1.0 | Full | "CE-marked medical device"; no UKCA/MHRA/NHS; identical to US/ROW | VP |
| 4 | rnd.hingehealth.com/blog (+2 pages) | R&D blog index | Full | 12 posts; categories AI/ML/Platform/Security/Design | VP |
| 5 | …/seeing-what-isnt-there-3d-pose-estimation | CV blog (10-Mar-2026) | Full | "~4M parameters"; "average PCP … of 45.4%" → "63.3%"; "removed the separate person detector module entirely" | VP |
| 6 | …/tracking-progress-measuring-movement | CV blog (16-Mar-2026) | Full | squat hip-flexion "~9 degrees"; knee-extension "around 3 degrees"; "optical motion capture system"; MDC/MCID | VP |
| 7 | …/cutting-latency-by-up-to-15-percent | Eng blog (4-Aug-2026) | Full | "runs directly on a member's phone or tablet"; "~300 … device variants … ~160 distinct phones and tablets"; 5–15% latency gain | VP |
| 8 | …/evaluating-the-evaluators… | AI blog (17-Nov-2026) | Full | "Movement Analysis uses computer vision to measure movement"; grader eval: missed-defect/false-alarm/calibration/shadow | VP |
| 9 | www.hingehealth.com/resources/clinical-studies/ | Studies listing (pg1) | 12 entries | falls "37% fewer"; "56% fewer … spine surgery"; "$3,289 per member per year"; Enso RCT "325 participants" | VP |
| 10 | www.hingehealth.com/how-it-works/care/ | Care model | Full | PT/ortho/coach/Robin; "send secure messages anytime"; "book video visits"; in-person "48 hours"; surgery "Available in 2026" | VP |
| 11 | www.hingehealth.com/how-it-works/experience/ | Onboarding | Full | 3-step onboarding; "TrueMotion technology"; "designed by physical therapists" | VP |
| 12 | www.hingehealth.com/for-organizations/hingeselect/ | B2B network | Full | bundled pricing "30–50% below commercial rates"; specialist "48 hours"; "zero dead ends" | VP |
| 13 | www.hingehealth.com/hingeconnect/ | Data layer | Full | "EMR data from 750k providers across 145k care sites"; flags "surgery referrals or opiate prescriptions" | VP |
| 14 | www.hingehealth.com/product/enso/ | Enso device | Full | "FDA-cleared, wearable pain relief device"; "patented waveforms"; app selects area + intensity; "Enso 3" | VP |
| 15 | www.hingehealth.com/for-you/migraine/ | Migraine | Partial verbatim | "Enso for Migraine"; gel pads; "64% of users experienced migraine pain relief"; 60-min shutoff (summary) | VP/I |
| 16 | www.hingehealth.com/product/pelvic-health/ | Pelvic health | Full | pregnancy/postpartum, bladder/bowel, prolapse, pelvic pain, diastasis, menopause; "PT-led care teams" | VP |
| 17 | www.hingehealth.com/product/fall-prevention/ | Fall prevention | Full | older adults; "38% reduction in falls over 9 weeks"; "3.3x ROI … Medicare" | VP |
| 18 | ir.hingehealth.com/ | Investor relations | Homepage (financials JS-gated) | "~25M" contracted lives; "3,250+" clients; "60+" health-plan/PBM partners | VP |
| 19 | sec.gov …/hnge-20251231.htm | **FY2025 10-K** (filed 2026-03-03, CIK 1673743) | Item 1 verbatim (offsets 0–79,814) | **"Computer vision captures movement … through over 100 reference points"**; "40 issued patents and 88 pending … for TrueMotion"; "Care Team Assistant … generative AI"; "Client contracts through our partners accounted for 82% of our revenue"; competitors incl. "Kaia Health … acquired by Sword Health … January 2026" | VP |
| 20 | sec.gov EDGAR browse-edgar (HNGE) | Filing index | Full | 1×10-K (FY2025) + 5×10-Q + 8-K earnings exhibits (Q1–Q3 2026 EX-99.1 URLs captured) | VP |
| 21 | ajmc.com …/decreased-joint-replacement-rates | Peer-reviewed (AJMC 2024) | Full | "73% fewer … TKA and 50% fewer … THA"; 739 knee + 141 hip matched pairs; propensity-matched >100M lives | VP |
| 22 | clinical-studies ?page=2 + journal links | Studies (22 total) | Listing + AJMC | Knee RCT "63% reduction in surgery"; low-back RCT "52% decrease … vs 53% increase"; JMIR/Nature/BMC/Frontiers URLs captured | VP |

## Failed / blocked this wave
| URL | Outcome |
|---|---|
| experience.hingehealth.com/* demos | Lead-gated; not submitted (scope) |
| youtube.com/@hingehealth/videos | WebFetch "Parse Error: Header overflow" — no data |
| ir.hingehealth.com news/quarterly/filings | HTTP 200 but lists JS-loaded, empty in static HTML |
| hingehealth.com/migraine, /pelvic-health, /fall-prevention (bare) | 404 — live paths are /product/* and /for-you/* |

## Unread but identified (feasible next, in-scope)
- clinical-studies `?page=2`; study PDFs on `go.hingehealth.com/*` + `assets.ctfassets.net/*`
- SEC EDGAR filings for ticker HNGE (10-K/10-Q) — public, resolves financials
- `how-it-works/exercise-therapy/`, `for-you/balance/`, `for-you/pelvic-health/`, `how-it-works/enso/`
- rnd blog: `paying-down-the-innovation-tax` (migraine shipping), `from-feature-to-platform` (server-driven UI), `our-license-to-innovate`
