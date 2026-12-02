# 57 — Membership Programme Matrix

Per programme: what's **confirmed** (from APK ops [V-name] / public [V-pub]) vs **[U]** vs our **PROPOSED** independent equivalent. Programmes confirmed from GraphQL op domains ([56]) + public content. Internals are [U] (member-gated); clinician involvement/contraindications below are PROPOSED (clinician-authored, [37]) unless cited.

| Programme | Confirmed exists | Assessments | Structure / journey | Exercise focus | Contraindications | Clinician involvement | Our equivalent |
|---|---|---|---|---|---|---|---|
| **Acute MSK** | V (`Acute*` ops, `AcutePlaylistCreate`, `AcuteFtuVideo`) | baseline + movement eval [V-pub] | fast onboarding, acute pathway, daily playlists | region-specific ET | std red-flags (37) | PT + coach [V-pub] | PROPOSED acute module (13) |
| **Chronic MSK** | V (`Chronic*`, `ChronicPlaylistCreate`) | baseline PROs | long-term pathway, progression | ET across regions | std red-flags | PT + coach | PROPOSED chronic module |
| **Pelvic health** | V (`Pelvic*` ×6) | pelvic-specific [U] | distinct pelvic programme | pelvic floor exercises [U] | pregnancy/postpartum cautions (clinician) | pelvic PT [I] | PROPOSED pelvic module (specialist clinician) |
| **Pregnancy** | V (`Pregnancy*`) | prenatal [U] | pregnancy journey | safe prenatal movement [U] | obstetric cautions (clinician) | specialist [I] | PROPOSED (high clinical bar) |
| **Pre/Post-surgical (Perisurgical)** | V (`Perisurgical*`) | pre/post-op [U] | prehab + post-op protocol | surgery-specific [U] | post-op restrictions (clinician) | surgeon + PT [V-pub] | PROPOSED (clinician protocols, 08) |
| **General Wellness** | V (`Wellness*`) | general | wellness journey | mobility/strength | general | coach | PROPOSED wellness tier |
| **Prevention** | I (prevention/injury-prevention mentioned in listing) | risk screen | preventive plan | prehab/balance | general | coach | PROPOSED |
| **Long-term maintenance** | V-pub ("beyond recovery") | periodic re-assess | maintenance cadence | maintenance ET | general | coach | PROPOSED maintenance mode |
| **Migraine** (bonus) | V (Enso for Migraine, K254216) | — | Enso device programme | n/a (device) | device contraindications (FDA) | — | out of scope (device) |

## Cross-programme structure (confirmed/inferred)
- Shared spine: eligibility → onboarding + baseline → care plan/pathway → daily playlists → CV movement analysis + HingeScore → coaching → progression → maintenance. [V/V-pub]
- Programme selection driven by server config/feature flags ([56], 58). [V]

## Confirmed vs proposed (discipline)
- **Confirmed:** the *existence* of each programme (op names) + public MSK/pelvic/migraine marketing. 
- **[U]:** each programme's actual assessments, exercise content, protocols, contraindication logic, journey specifics.
- **PROPOSED:** our programme modules — independently authored, each gated by specialist clinician sign-off ([37]); pelvic/pregnancy/perisurgical carry a **higher clinical/regulatory bar** and would be later-phase ([28]).

Data model for programmes in [59](59_CLINICAL_PROGRAMME_DATA_MODEL.md); dynamic config in [58](58_DYNAMIC_CONFIGURATION_ARCHITECTURE.md).
