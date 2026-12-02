# 09 — Clinical Assessment Research

Standardized, validated instruments our app could adopt (independently licensed), to avoid inventing assessments. Sources read 2026-12-01. **We invent no instrument or threshold; all adoption requires clinician sign-off + correct licensing.** Tags: V verified from source, I established, U unverified this pass.

## Verified instruments (read)
| Instrument | Region/use | Scale | License / cost | Tag |
|---|---|---|---|---|
| **Berg Balance Scale (BBS)** | balance / fall risk | 14 items, 0–56; <45 fall-risk | **Public domain, free** (NINDS CDE) | V |
| **Timed Up & Go (TUG)** | mobility / fall risk | seconds; cut-offs e.g. >13.5s | **Free** | V |
| **30-Second Sit-to-Stand**, 6MWT, Functional Gait Assessment | strength/endurance/gait | reps / distance / score | free (SRAlab) | V (named) |
| **PROMIS** (Physical Function, Pain Interference) | general PRO | T-score (mean 50, SD 10) | **English free for paper; DIGITAL/app administration may need permissions/fees; API = flat fee** | V (licensing caveat) |
| **PEDro** | — (evidence database, 71k trials) | — | free reference DB | V |

## Widely-used but UNVERIFIED this pass (verify region/scale/license before adopting)
NPRS / VAS (pain), **Oswestry Disability Index (ODI)** + Roland-Morris (low back), **KOOS / KOOS-JR** (knee), **HOOS / HOOS-JR** (hip), **DASH / QuickDASH** (arm/shoulder), **Neck Disability Index (NDI)**. These are standard in MSK practice [I], but their exact licensing (some are free, some require permission) must be confirmed on each SRAlab/owner page before commercial use. Do **not** embed any as "validated" until licensing + clinician approval are confirmed.

## Region → candidate assessment map (PROPOSED, clinician to finalize)
| Region | Candidate PRO / performance measure |
|---|---|
| Low back | ODI / Roland-Morris + NPRS |
| Knee | KOOS-JR + 30s-STS |
| Hip | HOOS-JR + TUG |
| Shoulder/arm | QuickDASH |
| Neck | NDI |
| Balance/falls | BBS, TUG |
| General | PROMIS PF + Pain Interference |

## How Hinge uses assessments (evidence, for reference only)
Onboarding ~10-min movement evaluation + balance assessment; in-app ROM (degrees) + pain (0–10) feed HingeScore (43). MedBridge/competitors use PROMIS, HOOS-JR, KOOS-JR (18). We adopt **our own** licensed instruments, not Hinge's pipeline.

## Integrity
- No cut-off/threshold invented; only values printed on sources (e.g. BBS <45) are quoted, and even those are applied only under clinician direction for our different population/context.
- Licensing verification + clinician authorship are hard gates ([37], [23]).
