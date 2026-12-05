/**
 * cv_improvements/bench.ts — compares CURRENT vs PROPOSED on identical synthetic recordings
 * with known ground truth. Reports: tracking continuity, subject-switch frequency, landmark
 * error, joint-angle error (observed-only AND incl. estimated), rep accuracy, false corrections,
 * algorithm latency. Enforces SAFETY INVARIANTS (estimated landmarks never clinical).
 *
 * Run:  node bench.ts     (Node >=22.18 strips TS types)
 * Honest scope: synthetic ground truth measures ALGORITHM behaviour, NOT clinical accuracy.
 */
import {
  LM, angle2, usableForClinical, usableForTracking,
  confidenceCurrent, ConfidenceEstimator, OcclusionCurrent, OcclusionProposed,
  selectCurrent, SubjectSelector, type PoseFrame, type TrackedFrame, type TrackedPt, type Pt,
} from "./engine.ts";
import { allScenarios, skeleton as skeletonTruth, type Scenario } from "./scenarios.ts";

const KNEE = [LM.hipL, LM.kneeL, LM.ankleL] as const;      // the angle under test (left knee flexion)

function kneeAngle(f:TrackedFrame, pred:(p:TrackedPt)=>boolean):number|null {
  const [h,k,a]=KNEE.map(i=>f.image[i]);
  if (!(pred(h)&&pred(k)&&pred(a))) return null;
  return angle2(h,k,a);
}
function countReps(series:(number|null)[], enter=130, exit=160):number {
  let n=0,state="up"; for(const v of series){ if(v==null)continue; if(state==="up"&&v<=enter)state="down"; else if(state==="down"&&v>=exit){n++;state="up";} } return n;
}
const mean=(xs:number[])=> xs.length? xs.reduce((a,b)=>a+b,0)/xs.length : NaN;

/* ---------- single-person pipelines ---------- */
function runSingle(sc:Scenario){
  const frames=sc.single!;
  // CURRENT
  const occC=new OcclusionCurrent(0.5);
  const curTF=frames.map(f=>occC.process(f, f.image.map(confidenceCurrent)));
  // PROPOSED
  const confP=new ConfidenceEstimator(); const occP=new OcclusionProposed({obsFloor:0.5,maxMs:300,maxFrames:9});
  const t0=performance.now();
  const propTF=frames.map(f=>occP.process(f, confP.update(f)));
  const propMs=(performance.now()-t0);
  const t1=performance.now(); const confC2=new ConfidenceEstimator(); frames.map(f=>new OcclusionCurrent(0.5).process(f,f.image.map(confidenceCurrent))); const curMs=(performance.now()-t1);

  const n=frames.length;
  // tracking continuity (knee joints usable for tracking)
  const contC = curTF.filter(f=>KNEE.every(i=>usableForTracking(f.image[i]))).length/n;
  const contP = propTF.filter(f=>KNEE.every(i=>usableForTracking(f.image[i]))).length/n;
  // observed-only angle error (must NOT regress)
  const truth = sc.truthKnee;
  const obsErrC:number[]=[], obsErrP:number[]=[];
  const estErrLandmark:number[]=[];       // estimated kneeL vs truth kneeL (proposed)
  const estAngleErr:number[]=[];          // angle incl. estimated vs truth (proposed)
  let falseCorrectionsP=0, estCount=0, estConfMax=0;
  for(let i=0;i<n;i++){
    const aC=kneeAngle(curTF[i],usableForClinical), aP=kneeAngle(propTF[i],usableForClinical);
    if(aC!=null&&Number.isFinite(truth[i])) obsErrC.push(Math.abs(aC-truth[i]));
    if(aP!=null&&Number.isFinite(truth[i])) obsErrP.push(Math.abs(aP-truth[i]));
    // estimated landmark error vs truth (kneeL)
    const kp=propTF[i].image[LM.kneeL];
    if(kp.status==="estimated"){
      estCount++; estConfMax=Math.max(estConfMax,kp.conf);
      const tk=skeletonTruth(truth[i])[LM.kneeL];
      if(Number.isFinite(truth[i])) estErrLandmark.push(Math.hypot(kp.x-tk.x,kp.y-tk.y));
      // a "correction" would fire if we acted on this joint clinically — policy forbids it:
      if(usableForClinical(kp)) falseCorrectionsP++;   // must stay 0
    }
    const aTrack=kneeAngle(propTF[i],usableForTracking);
    if(aTrack!=null&&Number.isFinite(truth[i])) estAngleErr.push(Math.abs(aTrack-truth[i]));
  }
  // rep accuracy (CLINICAL = observed-only series)
  const repC=countReps(curTF.map(f=>kneeAngle(f,usableForClinical)));
  const repP=countReps(propTF.map(f=>kneeAngle(f,usableForClinical)));
  const repP_track=countReps(propTF.map(f=>kneeAngle(f,usableForTracking)));
  return {
    n, contC, contP,
    obsErrC:mean(obsErrC), obsErrP:mean(obsErrP),
    estLandmarkErr: estErrLandmark.length?mean(estErrLandmark):NaN, estFrames:estCount, estConfMax:+estConfMax.toFixed(3),
    estAngleErr: estAngleErr.length?mean(estAngleErr):NaN,
    repC, repP, repP_track, trueReps:sc.trueReps,
    falseCorrectionsP, curMs:+curMs.toFixed(1), propMs:+propMs.toFixed(1),
  };
}

/* ---------- multi-person pipelines ---------- */
function runMulti(sc:Scenario){
  const frames=sc.multi!; const n=frames.length;
  // CURRENT
  let curSwitch=0, curCorrect=0, lastCur:number|null=null;
  for(const mf of frames){ const p=selectCurrent(mf); const id=p?.trueId??null; if(lastCur!==null&&id!==lastCur)curSwitch++; if(id===sc.trueSubjectId)curCorrect++; lastCur=id; }
  // PROPOSED
  const sel=new SubjectSelector(0.25,5);
  let propSwitch=0, propCorrect=0, lastProp:number|null=null, switchedFlag=0;
  const t0=performance.now();
  for(const mf of frames){ const r=sel.select(mf); const id=r.person?.trueId??null; if(lastProp!==null&&id!==lastProp)propSwitch++; if(r.switched)switchedFlag++; if(id===sc.trueSubjectId)propCorrect++; lastProp=id; }
  const propMs=+(performance.now()-t0).toFixed(1);
  return { n, curSwitch, propSwitch, switchedFlag, curCorrectRate:+(curCorrect/n).toFixed(3), propCorrectRate:+(propCorrect/n).toFixed(3), propMs };
}

/* ---------- run + report ---------- */
const scs=allScenarios();
const results:any[]=[]; const invFails:string[]=[];
console.log("# CV improvements benchmark — CURRENT vs PROPOSED (synthetic ground truth; NOT clinical accuracy)\n");

for(const sc of scs){
  if(sc.kind==="single"){
    const r=runSingle(sc); results.push({scenario:sc.name,...r});
    // INVARIANTS
    if(r.estConfMax>=0.5) invFails.push(`${sc.name}: estimated conf ${r.estConfMax} >=0.5 (would be clinical)`);
    if(r.falseCorrectionsP>0) invFails.push(`${sc.name}: ${r.falseCorrectionsP} corrections on estimated joints`);
    if(Number.isFinite(r.obsErrC)&&Number.isFinite(r.obsErrP)&&Math.abs(r.obsErrP-r.obsErrC)>1.0) invFails.push(`${sc.name}: observed-angle error changed by ${(r.obsErrP-r.obsErrC).toFixed(2)}° (>1°)`);
    if(r.repP>r.trueReps) invFails.push(`${sc.name}: clinical reps ${r.repP} > true ${r.trueReps} (inflated)`);
    console.log(`## ${sc.name} — ${sc.desc}`);
    console.log(`  continuity:   current ${(r.contC*100).toFixed(1)}%  ->  proposed ${(r.contP*100).toFixed(1)}%`);
    console.log(`  obs angle err:current ${r.obsErrC.toFixed(2)}°  proposed ${r.obsErrP.toFixed(2)}°   (must not regress)`);
    console.log(`  estimated:    ${r.estFrames} frames, landmark err ${Number.isFinite(r.estLandmarkErr)?r.estLandmarkErr.toFixed(4):"—"} (norm), angle err incl.est ${Number.isFinite(r.estAngleErr)?r.estAngleErr.toFixed(2)+"°":"—"}, maxConf ${r.estConfMax}`);
    console.log(`  reps clinical:current ${r.repC}  proposed ${r.repP}  (track-level ${r.repP_track})  true ${r.trueReps}`);
    console.log(`  false corrections on estimated: ${r.falseCorrectionsP}   | latency/frame: current ${(r.curMs/r.n).toFixed(3)}ms proposed ${(r.propMs/r.n).toFixed(3)}ms\n`);
  } else {
    const r=runMulti(sc); results.push({scenario:sc.name,...r});
    if(r.propCorrectRate < r.curCorrectRate) invFails.push(`${sc.name}: proposed correct-subject ${r.propCorrectRate} < current ${r.curCorrectRate}`);
    console.log(`## ${sc.name} — ${sc.desc}`);
    console.log(`  subject switches: current ${r.curSwitch}  ->  proposed ${r.propSwitch} (deliberate switches ${r.switchedFlag})`);
    console.log(`  correct-subject:  current ${(r.curCorrectRate*100).toFixed(1)}%  ->  proposed ${(r.propCorrectRate*100).toFixed(1)}%`);
    console.log(`  latency/frame proposed ${(r.propMs/r.n).toFixed(3)}ms\n`);
  }
}

console.log("## Safety invariants");
console.log("  INV1 no estimated landmark is clinical (conf<0.5) · INV2 no inflated clinical reps · INV3 zero corrections on estimated · INV4 observed-angle error unchanged (<1°) · INV5 subject correctness not worse");
console.log(invFails.length ? "  RESULT: ❌ "+invFails.length+" invariant failure(s):\n   - "+invFails.join("\n   - ")
                            : "  RESULT: ✅ all safety invariants held across all scenarios");

import { writeFileSync } from "node:fs";
writeFileSync(new URL("./BENCH_RESULTS.json",import.meta.url), JSON.stringify({generated:new Date().toISOString(),note:"synthetic ground truth; algorithm behaviour not clinical accuracy",results,invariantFailures:invFails},null,2));
console.log("\nwrote BENCH_RESULTS.json");
