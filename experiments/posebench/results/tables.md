
### Availability (fraction of ALL frames; misses in denominator)


**front**

| model | pose returned | all 6 hip/knee/ankle >= thr | near-side hip/knee/ankle >= thr | all 12 common >= thr |
|---|---|---|---|---|
| movenet_lightning | 100.0% | 99.4% | 99.4% | 98.7% |
| movenet_thunder | 100.0% | 99.6% | 99.7% | 96.7% |
| mp_full | 99.9% | 99.9% | 99.9% | 99.9% |
| mp_full_web | 99.9% | 99.9% | 99.9% | 99.9% |
| mp_heavy | 99.9% | 99.8% | 99.9% | 97.9% |
| mp_lite | 99.8% | 99.8% | 99.8% | 99.8% |
| rtmo_s | 100.0% | 99.8% | 99.8% | 99.8% |
| rtmpose_m_body7 | 100.0% | 99.9% | 99.9% | 99.9% |
| rtmpose_m_halpe26 | 100.0% | 99.9% | 99.9% | 99.8% |
| rtmpose_s_body7 | 100.0% | 99.7% | 99.8% | 99.7% |
| rtmpose_s_halpe26 | 100.0% | 99.8% | 99.8% | 99.7% |

**diagonal**

| model | pose returned | all 6 hip/knee/ankle >= thr | near-side hip/knee/ankle >= thr | all 12 common >= thr |
|---|---|---|---|---|
| movenet_lightning | 100.0% | 99.5% | 100.0% | 84.8% |
| movenet_thunder | 100.0% | 100.0% | 100.0% | 84.7% |
| mp_full | 100.0% | 100.0% | 100.0% | 68.6% |
| mp_full_web | 100.0% | 100.0% | 100.0% | 68.1% |
| mp_heavy | 100.0% | 91.2% | 100.0% | 38.2% |
| mp_lite | 100.0% | 100.0% | 100.0% | 61.7% |
| rtmo_s | 100.0% | 100.0% | 100.0% | 99.9% |
| rtmpose_m_body7 | 100.0% | 100.0% | 100.0% | 99.8% |
| rtmpose_m_halpe26 | 100.0% | 100.0% | 100.0% | 100.0% |
| rtmpose_s_body7 | 100.0% | 100.0% | 100.0% | 99.5% |
| rtmpose_s_halpe26 | 100.0% | 100.0% | 100.0% | 99.7% |

**side**

| model | pose returned | all 6 hip/knee/ankle >= thr | near-side hip/knee/ankle >= thr | all 12 common >= thr |
|---|---|---|---|---|
| movenet_lightning | 100.0% | 92.7% | 99.8% | 68.6% |
| movenet_thunder | 100.0% | 97.7% | 100.0% | 62.6% |
| mp_full | 100.0% | 35.7% | 100.0% | 0.0% |
| mp_full_web | 100.0% | 34.9% | 100.0% | 0.0% |
| mp_heavy | 100.0% | 0.4% | 96.4% | 0.0% |
| mp_lite | 100.0% | 5.5% | 100.0% | 0.0% |
| rtmo_s | 100.0% | 100.0% | 100.0% | 70.7% |
| rtmpose_m_body7 | 100.0% | 100.0% | 100.0% | 96.8% |
| rtmpose_m_halpe26 | 100.0% | 100.0% | 100.0% | 99.4% |
| rtmpose_s_body7 | 100.0% | 100.0% | 100.0% | 88.4% |
| rtmpose_s_halpe26 | 100.0% | 100.0% | 100.0% | 95.3% |

**all**

| model | pose returned | all 6 hip/knee/ankle >= thr | near-side hip/knee/ankle >= thr | all 12 common >= thr |
|---|---|---|---|---|
| movenet_lightning | 100.0% | 97.2% | 99.7% | 84.1% |
| movenet_thunder | 100.0% | 99.1% | 99.9% | 81.3% |
| mp_full | 100.0% | 78.5% | 100.0% | 56.2% |
| mp_full_web | 100.0% | 78.3% | 100.0% | 56.0% |
| mp_heavy | 100.0% | 63.8% | 98.8% | 45.3% |
| mp_lite | 99.9% | 68.5% | 99.9% | 53.8% |
| rtmo_s | 100.0% | 99.9% | 99.9% | 90.1% |
| rtmpose_m_body7 | 100.0% | 100.0% | 100.0% | 98.8% |
| rtmpose_m_halpe26 | 100.0% | 100.0% | 100.0% | 99.7% |
| rtmpose_s_body7 | 100.0% | 99.9% | 99.9% | 95.9% |
| rtmpose_s_halpe26 | 100.0% | 99.9% | 99.9% | 98.3% |

### Primary: still-segment jitter (per-mille of body length, per-frame noise sigma; lower = steadier, NOT more accurate)


**front**

| model | common12 median | common12 RMS | hips/knees/ankles | shoulders/elbows/wrists | bone-length CV (still) | whole-clip accel median |
|---|---|---|---|---|---|---|
| movenet_lightning | 5.37 | 10.3 | 4.75 | 6.28 | 0.0493 | 6.39 |
| movenet_thunder | 4.04 | 6.98 | 3.38 | 4.93 | 0.0486 | 5.13 |
| mp_full | 2.19 | 5.63 | 1.53 | 3.38 | 0.0437 | 3.37 |
| mp_full_web | 2.19 | 5.63 | 1.47 | 3.45 | 0.0436 | 3.37 |
| mp_heavy | 1.9 | 5.09 | 1.3 | 3.21 | 0.039 | 3.11 |
| mp_lite | 2.69 | 6.28 | 1.95 | 4.04 | 0.0467 | 4.07 |
| rtmo_s | 3.02 | 5.37 | 2.58 | 3.66 | 0.0471 | 4.37 |
| rtmpose_m_body7 | 3.26 | 5.49 | 2.7 | 4.01 | 0.0377 | 4.18 |
| rtmpose_m_halpe26 | 3.36 | 5.6 | 2.9 | 4.28 | 0.0392 | 4.19 |
| rtmpose_s_body7 | 3.88 | 6.45 | 3.42 | 4.51 | 0.0462 | 4.92 |
| rtmpose_s_halpe26 | 3.63 | 5.97 | 3.12 | 4.37 | 0.0454 | 4.61 |

**diagonal**

| model | common12 median | common12 RMS | hips/knees/ankles | shoulders/elbows/wrists | bone-length CV (still) | whole-clip accel median |
|---|---|---|---|---|---|---|
| movenet_lightning | 7.74 | 14.6 | 6.09 | 10.5 | 0.0658 | 7.94 |
| movenet_thunder | 5.54 | 9.52 | 4.2 | 7.39 | 0.0473 | 5.98 |
| mp_full | 4.66 | 9.76 | 3.13 | 6.62 | 0.0546 | 4.8 |
| mp_full_web | 4.75 | 10.1 | 3.24 | 6.53 | 0.0536 | 4.82 |
| mp_heavy | 3.58 | 9.4 | 2.3 | 5.49 | 0.0452 | 4.13 |
| mp_lite | 4.85 | 11.5 | 3.55 | 6.93 | 0.0547 | 5.65 |
| rtmo_s | 4.28 | 8.31 | 3.26 | 5.86 | 0.0467 | 5.03 |
| rtmpose_m_body7 | 4.26 | 7.48 | 3.28 | 6.04 | 0.0448 | 4.91 |
| rtmpose_m_halpe26 | 4.26 | 7.7 | 3.24 | 5.89 | 0.0457 | 4.79 |
| rtmpose_s_body7 | 5.34 | 9.24 | 4.31 | 6.72 | 0.0533 | 5.9 |
| rtmpose_s_halpe26 | 4.72 | 8.96 | 3.58 | 6.48 | 0.0506 | 5.4 |

**side**

| model | common12 median | common12 RMS | hips/knees/ankles | shoulders/elbows/wrists | bone-length CV (still) | whole-clip accel median |
|---|---|---|---|---|---|---|
| movenet_lightning | 8.1 | 20.7 | 7.2 | 9.27 | 0.0465 | 8.94 |
| movenet_thunder | 6.46 | 15.3 | 5.58 | 7.62 | 0.0492 | 7.34 |
| mp_full | 4.54 | 12 | 3.33 | 6.57 | 0.0475 | 6.16 |
| mp_full_web | 4.48 | 12 | 3.37 | 6.21 | 0.0471 | 6.12 |
| mp_heavy | 3.79 | 11.7 | 2.77 | 5.24 | 0.0449 | 5.19 |
| mp_lite | 5.28 | 15.1 | 4.29 | 6.43 | 0.0446 | 7.35 |
| rtmo_s | 5 | 9.64 | 4.25 | 6.05 | 0.0405 | 6.16 |
| rtmpose_m_body7 | 5.14 | 9.61 | 4.48 | 5.8 | 0.036 | 5.8 |
| rtmpose_m_halpe26 | 4.96 | 8.71 | 4.12 | 5.92 | 0.0338 | 5.58 |
| rtmpose_s_body7 | 6.53 | 15.8 | 6.07 | 7.37 | 0.0451 | 7.51 |
| rtmpose_s_halpe26 | 5.64 | 14.1 | 4.99 | 6.5 | 0.0324 | 6.44 |

**all**

| model | common12 median | common12 RMS | hips/knees/ankles | shoulders/elbows/wrists | bone-length CV (still) | whole-clip accel median |
|---|---|---|---|---|---|---|
| movenet_lightning | 7.07 | 15.2 | 6.02 | 8.7 | 0.0539 | 7.76 |
| movenet_thunder | 5.35 | 10.6 | 4.39 | 6.65 | 0.0484 | 6.15 |
| mp_full | 3.8 | 9.12 | 2.66 | 5.52 | 0.0486 | 4.78 |
| mp_full_web | 3.81 | 9.23 | 2.69 | 5.4 | 0.0481 | 4.77 |
| mp_heavy | 3.09 | 8.73 | 2.12 | 4.65 | 0.043 | 4.14 |
| mp_lite | 4.28 | 11 | 3.26 | 5.8 | 0.0486 | 5.69 |
| rtmo_s | 4.1 | 7.77 | 3.36 | 5.19 | 0.0448 | 5.19 |
| rtmpose_m_body7 | 4.22 | 7.53 | 3.49 | 5.28 | 0.0395 | 4.96 |
| rtmpose_m_halpe26 | 4.19 | 7.33 | 3.42 | 5.36 | 0.0396 | 4.85 |
| rtmpose_s_body7 | 5.25 | 10.5 | 4.6 | 6.2 | 0.0482 | 6.11 |
| rtmpose_s_halpe26 | 4.66 | 9.68 | 3.9 | 5.78 | 0.0428 | 5.48 |

### Primary-metric difference vs reference (mp_full harness), mean over subjects with 95% subject-bootstrap CI (n=6 subjects; exploratory)

| model | front | diagonal | side | all |
|---|---|---|---|---|
| movenet_lightning | +3.18 [+2.54, +3.77] | +3.08 [+2.13, +4.33] | +3.56 [+2.89, +4.19] | +3.27 [+2.84, +3.67] |
| movenet_thunder | +1.85 [+1.54, +2.25] | +0.88 [+0.40, +1.32] | +1.92 [+1.38, +2.41] | +1.55 [+1.31, +1.83] |
| mp_full_web | +0.00 [-0.15, +0.13] | +0.08 [-0.10, +0.29] | -0.05 [-0.31, +0.18] | +0.01 [-0.08, +0.08] |
| mp_heavy | -0.29 [-0.49, -0.11] | -1.08 [-1.52, -0.73] | -0.75 [-1.20, -0.34] | -0.71 [-0.92, -0.49] |
| mp_lite | +0.51 [+0.21, +0.76] | +0.19 [-0.52, +0.91] | +0.75 [+0.42, +1.05] | +0.48 [+0.17, +0.80] |
| rtmo_s | +0.83 [+0.39, +1.24] | -0.38 [-0.82, +0.02] | +0.46 [-0.12, +1.01] | +0.30 [+0.09, +0.54] |
| rtmpose_m_body7 | +1.07 [+0.88, +1.29] | -0.40 [-0.93, +0.11] | +0.60 [+0.04, +1.17] | +0.42 [+0.22, +0.59] |
| rtmpose_m_halpe26 | +1.18 [+0.92, +1.42] | -0.41 [-0.98, +0.13] | +0.42 [-0.05, +0.90] | +0.40 [+0.17, +0.61] |
| rtmpose_s_body7 | +1.69 [+1.45, +1.96] | +0.67 [+0.03, +1.34] | +1.99 [+1.42, +2.52] | +1.45 [+1.24, +1.75] |
| rtmpose_s_halpe26 | +1.44 [+1.25, +1.64] | +0.05 [-0.45, +0.49] | +1.10 [+0.37, +1.87] | +0.86 [+0.68, +1.13] |

### Knee angle, side view (2D interior angle, image plane; near leg = higher reference visibility)

| model | near stand deg | far stand deg | near range deg | near noise deg/frame | far noise deg/frame | near conf | far conf | near knee+ankle jitter | far knee+ankle jitter |
|---|---|---|---|---|---|---|---|---|---|
| movenet_lightning | 174 | 174 | 110 | 1.34 | 1.82 | 0.712 | 0.532 | 7.21 | 10.2 |
| movenet_thunder | 172 | 175 | 106 | 0.94 | 1.51 | 0.762 | 0.627 | 5.02 | 6.79 |
| mp_full | 174 | 177 | 112 | 0.909 | 1.32 | 0.972 | 0.51 | 2.33 | 4.45 |
| mp_full_web | 174 | 176 | 112 | 0.923 | 1.37 | 0.972 | 0.509 | 2.41 | 4.64 |
| mp_heavy | 176 | 175 | 111 | 0.905 | 1.24 | 0.835 | 0.167 | 2.02 | 3.14 |
| mp_lite | 174 | 176 | 105 | 1.02 | 2.16 | 0.898 | 0.386 | 3.34 | 5.88 |
| rtmo_s | 175 | 176 | 105 | 0.962 | 1.35 | 0.99 | 0.986 | 3.36 | 5.19 |
| rtmpose_m_body7 | 175 | 176 | 109 | 0.944 | 1.36 | 0.819 | 0.705 | 3.11 | 5.94 |
| rtmpose_m_halpe26 | 175 | 176 | 108 | 0.857 | 1.25 | 0.797 | 0.699 | 2.78 | 4.77 |
| rtmpose_s_body7 | 176 | 175 | 108 | 0.952 | 1.95 | 0.844 | 0.682 | 4.22 | 7.34 |
| rtmpose_s_halpe26 | 175 | 176 | 107 | 0.925 | 1.52 | 0.78 | 0.663 | 3.79 | 5.64 |

### Anatomical consistency, whole clip (proposed today; exploratory). Side view: near-leg 2D thigh+shank length CV (leg stays near the image plane). Front view: |log L/R bone-length ratio| and its SD over time. All views: 3D world bone CV (MediaPipe only; others n/a)


**front**

| model | near-leg 2D bone CV | |log L/R ratio| median | log L/R ratio SD | 3D world bone CV |
|---|---|---|---|---|
| movenet_lightning | 0.17 | 0.0743 | 0.0951 | nan |
| movenet_thunder | 0.164 | 0.0665 | 0.0752 | nan |
| mp_full | 0.183 | 0.0581 | 0.0711 | 0.0642 |
| mp_full_web | 0.183 | 0.0586 | 0.0742 | 0.064 |
| mp_heavy | 0.174 | 0.0618 | 0.0663 | 0.0608 |
| mp_lite | 0.189 | 0.065 | 0.0789 | 0.0658 |
| rtmo_s | 0.175 | 0.0686 | 0.0704 | nan |
| rtmpose_m_body7 | 0.187 | 0.0612 | 0.0808 | nan |
| rtmpose_m_halpe26 | 0.173 | 0.0576 | 0.0844 | nan |
| rtmpose_s_body7 | 0.175 | 0.073 | 0.123 | nan |
| rtmpose_s_halpe26 | 0.179 | 0.0723 | 0.093 | nan |

**side**

| model | near-leg 2D bone CV | |log L/R ratio| median | log L/R ratio SD | 3D world bone CV |
|---|---|---|---|---|
| movenet_lightning | 0.0506 | 0.137 | 0.107 | nan |
| movenet_thunder | 0.0521 | 0.193 | 0.153 | nan |
| mp_full | 0.0435 | 0.21 | 0.125 | 0.0671 |
| mp_full_web | 0.0436 | 0.208 | 0.127 | 0.0671 |
| mp_heavy | 0.0406 | 0.197 | 0.139 | 0.0666 |
| mp_lite | 0.0558 | 0.143 | 0.138 | 0.0923 |
| rtmo_s | 0.0434 | 0.208 | 0.115 | nan |
| rtmpose_m_body7 | 0.0442 | 0.204 | 0.134 | nan |
| rtmpose_m_halpe26 | 0.0457 | 0.186 | 0.163 | nan |
| rtmpose_s_body7 | 0.0505 | 0.183 | 0.215 | nan |
| rtmpose_s_halpe26 | 0.0436 | 0.173 | 0.147 | nan |

**all**

| model | near-leg 2D bone CV | |log L/R ratio| median | log L/R ratio SD | 3D world bone CV |
|---|---|---|---|---|
| movenet_lightning | 0.118 | 0.189 | 0.145 | nan |
| movenet_thunder | 0.114 | 0.212 | 0.153 | nan |
| mp_full | 0.127 | 0.204 | 0.142 | 0.0616 |
| mp_full_web | 0.126 | 0.204 | 0.144 | 0.0615 |
| mp_heavy | 0.118 | 0.201 | 0.14 | 0.0605 |
| mp_lite | 0.137 | 0.181 | 0.159 | 0.079 |
| rtmo_s | 0.119 | 0.207 | 0.132 | nan |
| rtmpose_m_body7 | 0.12 | 0.205 | 0.146 | nan |
| rtmpose_m_halpe26 | 0.115 | 0.195 | 0.161 | nan |
| rtmpose_s_body7 | 0.119 | 0.208 | 0.199 | nan |
| rtmpose_s_halpe26 | 0.121 | 0.197 | 0.166 | nan |

### Left/right


**front**

| model | L/R swaps per 1000 frames | |L-R| knee range deg |
|---|---|---|
| movenet_lightning | 0 | 14.2 |
| movenet_thunder | 0 | 14.9 |
| mp_full | 0 | 15 |
| mp_full_web | 0 | 14.7 |
| mp_heavy | 0 | 15.4 |
| mp_lite | 0 | 16.3 |
| rtmo_s | 0 | 14.7 |
| rtmpose_m_body7 | 0 | 14.6 |
| rtmpose_m_halpe26 | 0.728 | 15 |
| rtmpose_s_body7 | 0 | 18.1 |
| rtmpose_s_halpe26 | 0 | 16 |

**diagonal**

| model | L/R swaps per 1000 frames | |L-R| knee range deg |
|---|---|---|
| movenet_lightning | 2.94 | 34.4 |
| movenet_thunder | 0 | 35.1 |
| mp_full | 0 | 29 |
| mp_full_web | 0 | 28.4 |
| mp_heavy | 0 | 30.5 |
| mp_lite | 0 | 33.5 |
| rtmo_s | 0 | 37.5 |
| rtmpose_m_body7 | 0 | 35 |
| rtmpose_m_halpe26 | 0 | 36 |
| rtmpose_s_body7 | 0 | 34.8 |
| rtmpose_s_halpe26 | 0 | 38 |

**side**

| model | L/R swaps per 1000 frames | |L-R| knee range deg |
|---|---|---|
| movenet_lightning | 0 | 4.94 |
| movenet_thunder | 0 | 11.9 |
| mp_full | 0 | 9.39 |
| mp_full_web | 0 | 8.84 |
| mp_heavy | 0.709 | 7.33 |
| mp_lite | 0.709 | 4.76 |
| rtmo_s | 0 | 18.2 |
| rtmpose_m_body7 | 0 | 13.1 |
| rtmpose_m_halpe26 | 0 | 11.8 |
| rtmpose_s_body7 | 0 | 5.73 |
| rtmpose_s_halpe26 | 0 | 13 |

**all**

| model | L/R swaps per 1000 frames | |L-R| knee range deg |
|---|---|---|
| movenet_lightning | 0.979 | 17.8 |
| movenet_thunder | 0 | 20.6 |
| mp_full | 0 | 17.8 |
| mp_full_web | 0 | 17.3 |
| mp_heavy | 0.236 | 17.7 |
| mp_lite | 0.236 | 18.2 |
| rtmo_s | 0 | 23.4 |
| rtmpose_m_body7 | 0 | 20.9 |
| rtmpose_m_halpe26 | 0.243 | 20.9 |
| rtmpose_s_body7 | 0 | 19.6 |
| rtmpose_s_halpe26 | 0 | 22.3 |

### Cross-view knee range (mean of both legs) minus side-view range, per subject: mean signed / mean absolute (deg). Separate unsynchronised performances: proxy only.

| model | front-side signed | front-side abs | diag-side signed | diag-side abs |
|---|---|---|---|---|
| movenet_lightning | -55.0 | 55.0 | -19.8 | 19.8 |
| movenet_thunder | -54.8 | 54.8 | -21.6 | 21.6 |
| mp_full | -56.5 | 56.5 | -18.7 | 18.7 |
| mp_full_web | -56.2 | 56.2 | -18.5 | 18.5 |
| mp_heavy | -58.4 | 58.4 | -20.0 | 20.0 |
| mp_lite | -41.9 | 41.9 | -13.9 | 13.9 |
| rtmo_s | -59.9 | 59.9 | -25.6 | 25.6 |
| rtmpose_m_body7 | -60.5 | 60.5 | -23.2 | 23.2 |
| rtmpose_m_halpe26 | -58.6 | 58.6 | -21.2 | 21.2 |
| rtmpose_s_body7 | -53.3 | 53.3 | -15.2 | 15.2 |
| rtmpose_s_halpe26 | -54.1 | 54.1 | -18.1 | 18.1 |

### Repeatability (C6): max |difference| between run 1 and run 2 on 3 clips (normalised coords / score)

| model | frames compared | max abs xy diff | max abs score diff | pose-present mismatches |
|---|---|---|---|---|
| movenet_lightning | 1342 | 0 | 0 | 0 |
| movenet_thunder | 1342 | 0 | 0 | 0 |
| mp_full | 1342 | 0 | 0 | 0 |
| mp_heavy | 1342 | 0 | 0 | 0 |
| mp_lite | 1342 | 0 | 0 | 0 |
| rtmo_s | 1342 | 0 | 0 | 0 |
| rtmpose_m_body7 | 1342 | 0 | 0 | 0 |
| rtmpose_m_halpe26 | 1342 | 0 | 0 | 0 |
| rtmpose_s_body7 | 1342 | 0 | 0 | 0 |
| rtmpose_s_halpe26 | 1342 | 0 | 0 | 0 |

### Bone-length CV, 2D pixel space, STILL windows (mean of L/R, mean over windows)


**all**

| model | upperarm | forearm | thigh | shin | mean of 4 |
|---|---|---|---|---|---|
| movenet_lightning | 0.0495 | 0.16 | 0.0548 | 0.0534 | 0.0794 |
| movenet_thunder | 0.0457 | 0.141 | 0.0539 | 0.0475 | 0.0722 |
| mp_full | 0.0449 | 0.135 | 0.0522 | 0.0496 | 0.0704 |
| mp_full_web | 0.0442 | 0.136 | 0.0515 | 0.0505 | 0.0705 |
| mp_heavy | 0.0465 | 0.132 | 0.053 | 0.0417 | 0.0682 |
| mp_lite | 0.0472 | 0.139 | 0.062 | 0.0524 | 0.0752 |
| rtmo_s | 0.0401 | 0.127 | 0.0535 | 0.0443 | 0.0662 |
| rtmpose_m_body7 | 0.0371 | 0.131 | 0.0488 | 0.044 | 0.0653 |
| rtmpose_m_halpe26 | 0.0365 | 0.132 | 0.0474 | 0.0439 | 0.065 |
| rtmpose_s_body7 | 0.046 | 0.159 | 0.0538 | 0.0456 | 0.076 |
| rtmpose_s_halpe26 | 0.0389 | 0.135 | 0.0498 | 0.0439 | 0.067 |

**front**

| model | upperarm | forearm | thigh | shin | mean of 4 |
|---|---|---|---|---|---|
| movenet_lightning | 0.0392 | 0.132 | 0.059 | 0.0511 | 0.0703 |
| movenet_thunder | 0.038 | 0.116 | 0.0583 | 0.0476 | 0.065 |
| mp_full | 0.0323 | 0.108 | 0.0577 | 0.0476 | 0.0614 |
| mp_full_web | 0.0324 | 0.108 | 0.0581 | 0.0467 | 0.0613 |
| mp_heavy | 0.0356 | 0.101 | 0.0551 | 0.0428 | 0.0587 |
| mp_lite | 0.0376 | 0.12 | 0.069 | 0.0475 | 0.0684 |
| rtmo_s | 0.0369 | 0.121 | 0.0527 | 0.0486 | 0.0647 |
| rtmpose_m_body7 | 0.0337 | 0.12 | 0.0566 | 0.0376 | 0.0618 |
| rtmpose_m_halpe26 | 0.0348 | 0.117 | 0.0558 | 0.0352 | 0.0607 |
| rtmpose_s_body7 | 0.0388 | 0.123 | 0.0595 | 0.0432 | 0.0662 |
| rtmpose_s_halpe26 | 0.0392 | 0.13 | 0.0599 | 0.0364 | 0.0664 |

**side**

| model | upperarm | forearm | thigh | shin | mean of 4 |
|---|---|---|---|---|---|
| movenet_lightning | 0.0458 | 0.149 | 0.0365 | 0.0483 | 0.07 |
| movenet_thunder | 0.0532 | 0.144 | 0.0414 | 0.0465 | 0.0712 |
| mp_full | 0.0468 | 0.151 | 0.0364 | 0.037 | 0.0677 |
| mp_full_web | 0.0442 | 0.15 | 0.0342 | 0.0387 | 0.0669 |
| mp_heavy | 0.0523 | 0.141 | 0.0381 | 0.0337 | 0.0662 |
| mp_lite | 0.0441 | 0.129 | 0.037 | 0.0506 | 0.0652 |
| rtmo_s | 0.0351 | 0.121 | 0.0387 | 0.034 | 0.0573 |
| rtmpose_m_body7 | 0.0346 | 0.135 | 0.032 | 0.0432 | 0.0613 |
| rtmpose_m_halpe26 | 0.027 | 0.138 | 0.0307 | 0.0475 | 0.0608 |
| rtmpose_s_body7 | 0.0431 | 0.193 | 0.0379 | 0.0419 | 0.0791 |
| rtmpose_s_halpe26 | 0.0288 | 0.13 | 0.0272 | 0.044 | 0.0574 |

### Bone-length CV, 2D pixel space, MOVING frames


**all**

| model | upperarm | forearm | thigh | shin | mean of 4 |
|---|---|---|---|---|---|
| movenet_lightning | 0.0766 | 0.225 | 0.122 | 0.101 | 0.131 |
| movenet_thunder | 0.0783 | 0.214 | 0.122 | 0.101 | 0.129 |
| mp_full | 0.0726 | 0.199 | 0.128 | 0.106 | 0.126 |
| mp_full_web | 0.0734 | 0.199 | 0.128 | 0.105 | 0.126 |
| mp_heavy | 0.0804 | 0.193 | 0.121 | 0.0993 | 0.124 |
| mp_lite | 0.0885 | 0.207 | 0.147 | 0.111 | 0.138 |
| rtmo_s | 0.0689 | 0.193 | 0.138 | 0.0932 | 0.123 |
| rtmpose_m_body7 | 0.0792 | 0.212 | 0.137 | 0.0991 | 0.132 |
| rtmpose_m_halpe26 | 0.0746 | 0.204 | 0.124 | 0.0978 | 0.125 |
| rtmpose_s_body7 | 0.0964 | 0.236 | 0.145 | 0.107 | 0.146 |
| rtmpose_s_halpe26 | 0.0843 | 0.219 | 0.135 | 0.104 | 0.135 |

**front**

| model | upperarm | forearm | thigh | shin | mean of 4 |
|---|---|---|---|---|---|
| movenet_lightning | 0.0575 | 0.176 | 0.2 | 0.133 | 0.142 |
| movenet_thunder | 0.0627 | 0.165 | 0.191 | 0.132 | 0.138 |
| mp_full | 0.0486 | 0.16 | 0.212 | 0.153 | 0.143 |
| mp_full_web | 0.0494 | 0.16 | 0.212 | 0.154 | 0.144 |
| mp_heavy | 0.0496 | 0.147 | 0.202 | 0.153 | 0.138 |
| mp_lite | 0.0484 | 0.152 | 0.228 | 0.154 | 0.146 |
| rtmo_s | 0.063 | 0.177 | 0.209 | 0.141 | 0.148 |
| rtmpose_m_body7 | 0.0834 | 0.194 | 0.238 | 0.139 | 0.164 |
| rtmpose_m_halpe26 | 0.0792 | 0.18 | 0.211 | 0.137 | 0.152 |
| rtmpose_s_body7 | 0.0914 | 0.2 | 0.218 | 0.14 | 0.162 |
| rtmpose_s_halpe26 | 0.0908 | 0.188 | 0.222 | 0.135 | 0.159 |

**side**

| model | upperarm | forearm | thigh | shin | mean of 4 |
|---|---|---|---|---|---|
| movenet_lightning | 0.0838 | 0.215 | 0.0585 | 0.0736 | 0.108 |
| movenet_thunder | 0.0992 | 0.213 | 0.0712 | 0.0806 | 0.116 |
| mp_full | 0.0902 | 0.195 | 0.0613 | 0.0638 | 0.103 |
| mp_full_web | 0.0913 | 0.197 | 0.0613 | 0.0628 | 0.103 |
| mp_heavy | 0.114 | 0.206 | 0.0555 | 0.0584 | 0.108 |
| mp_lite | 0.122 | 0.193 | 0.0799 | 0.0803 | 0.119 |
| rtmo_s | 0.0723 | 0.175 | 0.0824 | 0.0553 | 0.0962 |
| rtmpose_m_body7 | 0.0833 | 0.219 | 0.0699 | 0.0688 | 0.11 |
| rtmpose_m_halpe26 | 0.0725 | 0.213 | 0.0677 | 0.0739 | 0.107 |
| rtmpose_s_body7 | 0.119 | 0.256 | 0.0988 | 0.0881 | 0.14 |
| rtmpose_s_halpe26 | 0.0821 | 0.222 | 0.0668 | 0.0806 | 0.113 |

### Bone-length CV, 3D world (MediaPipe only), still / moving

| model | still mean4 | moving mean4 | upperarm moving | forearm moving | thigh moving | shin moving |
|---|---|---|---|---|---|---|
| movenet_lightning | nan | nan | nan | nan | nan | nan |
| movenet_thunder | nan | nan | nan | nan | nan | nan |
| mp_full | 0.0448 | 0.0717 | 0.0586 | 0.12 | 0.0688 | 0.039 |
| mp_full_web | 0.0447 | 0.0715 | 0.0585 | 0.12 | 0.0692 | 0.0389 |
| mp_heavy | 0.0429 | 0.0711 | 0.0679 | 0.116 | 0.0632 | 0.0378 |
| mp_lite | 0.0536 | 0.0884 | 0.0895 | 0.138 | 0.0808 | 0.0455 |
| rtmo_s | nan | nan | nan | nan | nan | nan |
| rtmpose_m_body7 | nan | nan | nan | nan | nan | nan |
| rtmpose_m_halpe26 | nan | nan | nan | nan | nan | nan |
| rtmpose_s_body7 | nan | nan | nan | nan | nan | nan |
| rtmpose_s_halpe26 | nan | nan | nan | nan | nan | nan |

### L/R log-ratio SD (lower = more stable symmetry), 2D, still / moving


**all**

| model | upperarm moving | forearm moving | thigh moving | shin moving | mean4 still | mean4 moving |
|---|---|---|---|---|---|---|
| movenet_lightning | 0.0967 | 0.307 | 0.0745 | 0.106 | 0.095 | 0.146 |
| movenet_thunder | 0.104 | 0.323 | 0.0826 | 0.108 | 0.0885 | 0.155 |
| mp_full | 0.0888 | 0.279 | 0.0888 | 0.11 | 0.0849 | 0.142 |
| mp_full_web | 0.0916 | 0.286 | 0.089 | 0.111 | 0.0863 | 0.144 |
| mp_heavy | 0.101 | 0.283 | 0.0845 | 0.0918 | 0.0815 | 0.14 |
| mp_lite | 0.105 | 0.29 | 0.122 | 0.111 | 0.093 | 0.157 |
| rtmo_s | 0.0891 | 0.258 | 0.0862 | 0.0949 | 0.0782 | 0.132 |
| rtmpose_m_body7 | 0.0907 | 0.296 | 0.0888 | 0.111 | 0.0747 | 0.146 |
| rtmpose_m_halpe26 | 0.0869 | 0.299 | 0.0957 | 0.107 | 0.107 | 0.147 |
| rtmpose_s_body7 | 0.124 | 0.456 | 0.104 | 0.12 | 0.101 | 0.201 |
| rtmpose_s_halpe26 | 0.0984 | 0.306 | 0.102 | 0.114 | 0.0939 | 0.155 |

**front**

| model | upperarm moving | forearm moving | thigh moving | shin moving | mean4 still | mean4 moving |
|---|---|---|---|---|---|---|
| movenet_lightning | 0.0596 | 0.175 | 0.0652 | 0.0759 | 0.0674 | 0.0939 |
| movenet_thunder | 0.0503 | 0.142 | 0.0516 | 0.0575 | 0.0441 | 0.0753 |
| mp_full | 0.0495 | 0.109 | 0.0612 | 0.0652 | 0.0413 | 0.0711 |
| mp_full_web | 0.0503 | 0.117 | 0.0622 | 0.0686 | 0.0415 | 0.0746 |
| mp_heavy | 0.0482 | 0.107 | 0.0546 | 0.0545 | 0.039 | 0.066 |
| mp_lite | 0.0436 | 0.128 | 0.0726 | 0.0752 | 0.0503 | 0.0798 |
| rtmo_s | 0.051 | 0.126 | 0.0431 | 0.0622 | 0.0378 | 0.0707 |
| rtmpose_m_body7 | 0.0545 | 0.127 | 0.063 | 0.0795 | 0.0399 | 0.0811 |
| rtmpose_m_halpe26 | 0.0542 | 0.148 | 0.0702 | 0.0697 | 0.0385 | 0.0854 |
| rtmpose_s_body7 | 0.0515 | 0.28 | 0.092 | 0.0776 | 0.05 | 0.125 |
| rtmpose_s_halpe26 | 0.0533 | 0.147 | 0.107 | 0.0649 | 0.0552 | 0.093 |

**side**

| model | upperarm moving | forearm moving | thigh moving | shin moving | mean4 still | mean4 moving |
|---|---|---|---|---|---|---|
| movenet_lightning | 0.107 | 0.168 | 0.0668 | 0.0922 | 0.0624 | 0.109 |
| movenet_thunder | 0.153 | 0.225 | 0.0997 | 0.133 | 0.0895 | 0.153 |
| mp_full | 0.119 | 0.218 | 0.0764 | 0.0925 | 0.0768 | 0.126 |
| mp_full_web | 0.127 | 0.218 | 0.0763 | 0.0921 | 0.0773 | 0.128 |
| mp_heavy | 0.154 | 0.25 | 0.0656 | 0.0893 | 0.0761 | 0.14 |
| mp_lite | 0.156 | 0.181 | 0.113 | 0.112 | 0.0749 | 0.14 |
| rtmo_s | 0.103 | 0.172 | 0.107 | 0.0778 | 0.0636 | 0.115 |
| rtmpose_m_body7 | 0.119 | 0.211 | 0.105 | 0.107 | 0.0661 | 0.135 |
| rtmpose_m_halpe26 | 0.106 | 0.28 | 0.11 | 0.123 | 0.115 | 0.155 |
| rtmpose_s_body7 | 0.202 | 0.399 | 0.125 | 0.131 | 0.117 | 0.214 |
| rtmpose_s_halpe26 | 0.141 | 0.247 | 0.0978 | 0.116 | 0.0605 | 0.15 |

### In-run inference ms/frame (measured while several model processes shared the CPU: NOT clean timing)

| model | median ms | p95 ms |
|---|---|---|
| movenet_lightning | 16 | 27.8 |
| movenet_thunder | 56.3 | 81.3 |
| mp_full | 81.9 | 157 |
| mp_full_web | nan | nan |
| mp_heavy | 169 | 264 |
| mp_lite | 46.2 | 72.4 |
| rtmo_s | 309 | 547 |
| rtmpose_m_body7 | 62 | 98.2 |
| rtmpose_m_halpe26 | 39.4 | 42.2 |
| rtmpose_s_body7 | 79.9 | 153 |
| rtmpose_s_halpe26 | 53.6 | 95.2 |
