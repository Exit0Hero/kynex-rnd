# 17 — Connected-Device Research (Enso)

Source: FDA 510(k) database (accessdata.fda.gov) + Innolitics OCR mirror of the public FDA letter/summary, read 2026-12-01. V = verified from FDA fields; I = inferred.

## Regulatory records [V]
| Field | ENSO (Model 2) | Enso for Migraine |
|---|---|---|
| 510(k) | K233784 | K254216 |
| Applicant | Hinge Health, Inc. | Hinge Health, Inc. |
| Classification | OTC Transcutaneous Nerve Stimulator (TENS) | TENS for Migraine |
| Product code | NUH (+ NGX powered muscle stim) | PCC |
| Regulation | 21 CFR 882.5890 | 882.5891 |
| Class | **II** | (II, not on page) |
| Decision | Substantially Equivalent, 2024-02-23 | SESE, 2026-04-16 |
| Predicate | **K160052 "CUR Model 1"** | not on FDA page (in PDF) |
| Clinical data | **None — bench/non-clinical only** | not read |

## Indications (K233784, from FDA letter enclosure) [V]
(a) TENS: symptomatic relief/management of **chronic intractable pain** + temporary relief of pain from **sore/aching muscles** (shoulder, waist, back, neck, arms, legs) from exercise/household work; (b) PMS: improve/facilitate **muscle performance in healthy muscles**. OTC, adults, normal healthy skin. **Contraindicated** with pacemakers/implanted defibrillators/electronic implants.

## Hardware vs app-level (the key split for us) [V/I]
**Requires regulated hardware (electrical stimulation):** TENS 40–160 Hz, PMS/EMS 2–15 Hz, biphasic rectangular ~85 V @ 2 kΩ, disposable gel pads; safety trips (overload/no-load/auto-shutoff); Li-poly battery; leakage limits. All claims about pain relief/muscle performance are about this output.
**App-level (no stimulation):** wireless control of the device via the Hinge app; **OTA firmware update**; mode/parameter selection UI; session logging. [V device fields; app role partly I]

## Implications for our independent app
- **We will NOT build electrical-stimulation hardware** (regulated Class II device; needs its own 510(k)/CDSCO path, bench testing, safety engineering). Out of MVP scope. [PROPOSED]
- **App-level equivalents we *can* build:** a generic **BLE device-management layer** (pair, connect, battery, session start/stop, session history) that could later integrate a *cleared* third-party TENS device — but only with that device's regulatory clearance and SDK. No stimulation logic authored by us. [PROPOSED]
- India: any TENS device = CDSCO medical device; do not ship without clearance. [I, see RESEARCH/14]

## Unknowns
- Enso BLE GATT/session protocol [U]; Enso-for-Migraine indications/predicate (in unfetched PDF) [U]; exact app↔device data sync [U].
