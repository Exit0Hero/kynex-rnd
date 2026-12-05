/**
 * cv_improvements/scenarios.ts — synthetic, GROUND-TRUTH pose recordings for the 7 test cases.
 * Synthetic data validates ALGORITHM BEHAVIOUR against known truth. It is NOT clinical validity
 * (no claim of accuracy on real patients is made from these — that needs goniometer/mocap, x1_cv).
 */
import { LM, N_LM, type Pt, type PoseFrame, type Person, type MultiFrame } from "./engine.ts";

function lcg(seed:number){ let s=seed>>>0; return ()=> (s=(1103515245*s+12345)>>>0)/4294967296; }
const FPS=30, DT=1000/FPS;

/** Build a frontal lower-body skeleton whose hip-knee-ankle angle == theta (deg), both legs.
 *  Exported so the bench can reconstruct ground-truth landmark positions for a known angle. */
export function skeleton(theta:number, cx=0.5, scale=1, noise=0, rnd?:()=>number):Pt[] {
  const pts:Pt[] = Array.from({length:N_LM},()=>({x:0,y:0,z:0,visibility:0}));
  const set=(i:number,x:number,y:number,z=0,v=1)=>{ pts[i]={x,y,z,visibility:v}; };
  const th=theta*Math.PI/180, thigh=0.16*scale, shank=0.16*scale, hipW=0.09*scale, shW=0.11*scale;
  const hy=0.45, sy=0.28;
  set(LM.nose, cx, sy-0.08);
  set(LM.shoulderL, cx-shW, sy); set(LM.shoulderR, cx+shW, sy);
  for (const [hip,knee,ankle,sgn] of [[LM.hipL,LM.kneeL,LM.ankleL,-1],[LM.hipR,LM.kneeR,LM.ankleR,1]] as const){
    const hx=cx+sgn*hipW; set(hip,hx,hy);
    const kx=hx, ky=hy+thigh; set(knee,kx,ky);        // knee below hip (KH points up)
    // KA makes angle theta with KH(=up): dir = (sgn*sin th, -cos th)
    const ax=kx+sgn*Math.sin(th)*shank, ay=ky-Math.cos(th)*shank; set(ankle,ax,ay);
  }
  if (noise && rnd) for (const p of pts) if (p.visibility){ p.x+=(rnd()-0.5)*noise; p.y+=(rnd()-0.5)*noise; }
  return pts;
}

/** A squat angle series: n reps, 170(stand)->100(deep)->170. Returns per-frame true knee angle. */
function squatSeries(reps=6, framesPerRep=40, fast=false):number[] {
  const out:number[]=[]; const top=170, bot=100;
  const half= fast? 6 : framesPerRep/2;
  for (let r=0;r<reps;r++){
    for (let i=0;i<half;i++) out.push(top+(bot-top)*(i/half));   // down
    for (let i=0;i<half;i++) out.push(bot+(top-bot)*(i/half));   // up
  }
  for (let i=0;i<10;i++) out.push(top);                           // settle
  return out;
}
function trueReps(series:number[], enter=130, exit=160):number {
  let n=0,state="up"; for (const v of series){ if(state==="up"&&v<=enter)state="down"; else if(state==="down"&&v>=exit){n++;state="up";} } return n;
}

export interface Scenario {
  name:string; kind:"single"|"multi";
  single?:PoseFrame[]; multi?:MultiFrame[];
  truthKnee:number[];                 // per-frame true knee angle (NaN if indeterminate)
  trueReps:number; trueSubjectId:number;
  degradedFrames:Set<number>;         // frames where input was degraded (occluded/dropped/noisy)
  desc:string;
}

function framesFromSeries(series:number[]):PoseFrame[] {
  return series.map((th,i)=>({t:i*DT,aspect:0.75,image:skeleton(th),world:skeleton(th)}));
}

/* ---- single-person scenarios ---- */
export function scJointOcclusion():Scenario {
  const s=squatSeries(); const f=framesFromSeries(s); const deg=new Set<number>();
  // occlude the LEFT knee for ~230ms (7 frames) during rep 3's descent
  const start=2*40+5; for(let k=0;k<7;k++){ const idx=start+k; if(f[idx]){ f[idx].image[LM.kneeL]={...f[idx].image[LM.kneeL],visibility:0}; deg.add(idx);} }
  return {name:"joint_occlusion",kind:"single",single:f,truthKnee:s,trueReps:trueReps(s),trueSubjectId:0,degradedFrames:deg,desc:"left knee hidden ~230ms mid-descent"};
}
export function scPartialVisibility():Scenario {
  const s=squatSeries(); const f=framesFromSeries(s); const deg=new Set<number>();
  for(let i=60;i<90;i++){ if(f[i]){ const p=f[i].image[LM.ankleL]; f[i].image[LM.ankleL]={...p,y:1.1,visibility:0.2}; deg.add(i);} } // ankle off-frame
  return {name:"partial_visibility",kind:"single",single:f,truthKnee:s,trueReps:trueReps(s),trueSubjectId:0,degradedFrames:deg,desc:"left ankle off-frame for 30 frames"};
}
export function scRapidMovement():Scenario {
  const s=squatSeries(6,40,true); const f=framesFromSeries(s); const deg=new Set<number>();
  // brief knee occlusion during a FAST descent (stresses extrapolation)
  const start=20; for(let k=0;k<5;k++){const idx=start+k; if(f[idx]){f[idx].image[LM.kneeL]={...f[idx].image[LM.kneeL],visibility:0};deg.add(idx);}}
  return {name:"rapid_movement",kind:"single",single:f,truthKnee:s,trueReps:trueReps(s),trueSubjectId:0,degradedFrames:deg,desc:"fast reps + 5-frame knee occlusion mid-fast-descent"};
}
export function scPoorLighting():Scenario {
  const rnd=lcg(7); const s=squatSeries(); const f=framesFromSeries(s); const deg=new Set<number>();
  for(let i=0;i<f.length;i++){ for(const p of f[i].image){ if(p.visibility){ p.visibility*=0.45; p.x+=(rnd()-0.5)*0.03; p.y+=(rnd()-0.5)*0.03; } } deg.add(i); }
  return {name:"poor_lighting",kind:"single",single:f,truthKnee:s,trueReps:trueReps(s),trueSubjectId:0,degradedFrames:deg,desc:"all visibility x0.45 + positional noise"};
}
export function scInterruptions():Scenario {
  const s=squatSeries(); const f=framesFromSeries(s); const deg=new Set<number>();
  for(let i=100;i<104;i++){ if(f[i]){ f[i].image=f[i].image.map(p=>({...p,visibility:0})); deg.add(i);} } // whole-pose dropout 4 frames
  return {name:"tracking_interruption",kind:"single",single:f,truthKnee:s,trueReps:trueReps(s),trueSubjectId:0,degradedFrames:deg,desc:"whole-pose dropout for 4 frames"};
}
export function scConfidenceSpike():Scenario {
  const s=squatSeries(); const f=framesFromSeries(s); const deg=new Set<number>();
  // a "visible" but TELEPORTED knee (bad detection): high visibility, wrong position
  for(const idx of [50,51]){ if(f[idx]){ f[idx].image[LM.kneeL]={x:0.1,y:0.1,z:0,visibility:0.95}; deg.add(idx);} }
  return {name:"confidence_spike",kind:"single",single:f,truthKnee:s,trueReps:trueReps(s),trueSubjectId:0,degradedFrames:deg,desc:"knee teleports but reports high visibility (bad detection)"};
}

/* ---- multi-person scenarios (subject selection) ---- */
function personFromSeries(series:number[], cx:number, scale:number, id:number):Person[] {
  return series.map(th=>{ const img=skeleton(th,cx,scale); return {image:img,world:img,trueId:id}; });
}
export function scPersonEnters():Scenario {
  const s=squatSeries(); const subj=personFromSeries(s,0.5,1.0,0);     // true subject, central
  const intr=personFromSeries(squatSeries(),0.85,0.6,1);               // smaller, off to the side
  const multi:MultiFrame[]=s.map((_,i)=>({t:i*DT,aspect:0.75,people: i>=70 ? [subj[i],intr[i]] : [subj[i]]}));
  const deg=new Set<number>(); for(let i=70;i<s.length;i++)deg.add(i);
  return {name:"person_enters",kind:"multi",multi,truthKnee:s,trueReps:trueReps(s),trueSubjectId:0,degradedFrames:deg,desc:"2nd (smaller, side) person enters at frame 70"};
}
export function scWrongSubject():Scenario {
  const s=squatSeries(); const subj=personFromSeries(s,0.5,1.0,0);
  const multi:MultiFrame[]=s.map((_,i)=>{
    // intruder briefly larger & central (frames 80-95) to tempt a wrong switch
    const big = i>=80 && i<95; const intr={...skeleton(140, big?0.5:0.85, big?1.3:0.6), } as any;
    const intrP:Person={image:skeleton(140,big?0.52:0.85,big?1.35:0.6),world:skeleton(140,0.52,1.1),trueId:1};
    // NOTE: intruder is placed AFTER subject in people[] so "current" (index 0) stays correct unless order flips.
    // To stress current too, order swaps when intruder is bigger:
    return {t:i*DT,aspect:0.75,people: big ? [intrP,subj[i]] : [subj[i],intrP]};
  });
  const deg=new Set<number>(); for(let i=80;i<95;i++)deg.add(i);
  return {name:"wrong_subject_bait",kind:"multi",multi,truthKnee:s,trueReps:trueReps(s),trueSubjectId:0,degradedFrames:deg,desc:"intruder briefly larger+central and first in list (frames 80-95)"};
}

export function allScenarios():Scenario[] {
  return [scJointOcclusion(),scPartialVisibility(),scRapidMovement(),scPoorLighting(),scInterruptions(),scConfidenceSpike(),scPersonEnters(),scWrongSubject()];
}
