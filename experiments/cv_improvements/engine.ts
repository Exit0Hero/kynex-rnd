/**
 * cv_improvements/engine.ts — isolated, Kynex-compatible TypeScript algorithms for three
 * interconnected camera-intelligence capabilities, each as CURRENT vs PROPOSED so the bench
 * can compare them on identical recordings. Independently-owned (our repo). No Kynex code copied.
 *
 * Shapes mirror Kynex lib/motion (PoseFrame-like) so a winning algorithm can become a small PR:
 *   - Subject selection   -> would integrate at artifacts/web/src/lib/pose.ts (numPoses + pick)
 *   - Confidence          -> would integrate in lib/motion/src/tracker.ts metric gate / geometry.ts
 *   - Occlusion handling  -> would integrate between filters.ts (smoother) and tracker.ts gate
 *
 * SAFETY DESIGN (non-negotiable): a PROPOSED (estimated) landmark is tagged status:"estimated"
 * and MUST NOT be used for a full rep, a validated ROM, or a clinically significant correction.
 * The `usableForClinical()` policy enforces this; the bench verifies it as an invariant.
 */

// BlazePose-33 subset (matches Kynex LM indices)
export const LM = { nose:0, shoulderL:11, shoulderR:12, elbowL:13, elbowR:14,
  hipL:23, hipR:24, kneeL:25, kneeR:26, ankleL:27, ankleR:28 } as const;
export const N_LM = 33;

export interface Pt { x:number; y:number; z:number; visibility:number }
export interface PoseFrame { t:number; aspect:number; image:Pt[]; world:Pt[] }      // Kynex input shape
export interface Person { image:Pt[]; world:Pt[]; trueId?:number }                   // one detection
export interface MultiFrame { t:number; aspect:number; people:Person[] }             // raw multi-person detections

export type JointStatus = "observed" | "estimated" | "hidden";
export interface TrackedPt extends Pt { status:JointStatus; conf:number }
export interface TrackedFrame { t:number; aspect:number; image:TrackedPt[]; subjectId:number|null; switched:boolean }

/** A predicted/estimated landmark is never usable for clinical decisions. */
export function usableForClinical(p:TrackedPt, minConf=0.5):boolean {
  return p.status === "observed" && p.conf >= minConf;
}
/** A landmark usable for tracking continuity (observed OR within-horizon estimate). */
export function usableForTracking(p:TrackedPt, minConf=0.3):boolean {
  return p.status !== "hidden" && p.conf >= minConf;
}

const inFrame = (p:Pt)=> p.x>-0.02 && p.x<1.02 && p.y>-0.02 && p.y<1.02;

/* ============================ 1) SUBJECT SELECTION ============================ */
/** CURRENT: MediaPipe numPoses:1 behaviour == take the first/only detection (no logic). */
export function selectCurrent(mf:MultiFrame):Person|null { return mf.people[0] ?? null; }

function bboxScore(pr:Person):{area:number;cx:number;cy:number} {
  const pts = pr.image.filter(p => (p.visibility ?? 0) > 0.1 && inFrame(p));  // ignore unset/zero landmarks
  if (!pts.length) return {area:0,cx:0.5,cy:0.5};
  let x0=1,y0=1,x1=0,y1=0,sx=0,sy=0;
  for (const p of pts){ x0=Math.min(x0,p.x);y0=Math.min(y0,p.y);x1=Math.max(x1,p.x);y1=Math.max(y1,p.y);sx+=p.x;sy+=p.y; }
  return { area:Math.max(0,(x1-x0))*Math.max(0,(y1-y0)), cx:sx/pts.length, cy:sy/pts.length };
}
/** PROPOSED: score = bbox area x centeredness; sticky hysteresis avoids flicker-switching. */
export class SubjectSelector {
  private prev:number|null = null;         // index of current subject in the previous frame's people
  private prevCentroid:{cx:number;cy:number}|null = null;
  private challengeFrames = 0;
  private margin:number; private stickFrames:number;
  constructor(margin=0.25, stickFrames=5){ this.margin=margin; this.stickFrames=stickFrames; }
  select(mf:MultiFrame):{person:Person|null; idx:number|null; switched:boolean} {
    if (!mf.people.length){ this.prev=null; return {person:null,idx:null,switched:false}; }
    const scored = mf.people.map(pr=>{ const b=bboxScore(pr); const centered=1-Math.min(1,Math.hypot(b.cx-0.5,b.cy-0.5)/0.7); return {score:b.area*(0.5+0.5*centered),cx:b.cx,cy:b.cy}; });
    // re-locate previous subject by nearest centroid (people order is not stable across frames)
    let cur = 0;
    if (this.prevCentroid){
      let best=Infinity; scored.forEach((s,i)=>{ const d=Math.hypot(s.cx-this.prevCentroid!.cx,s.cy-this.prevCentroid!.cy); if(d<best){best=d;cur=i;} });
    } else { scored.forEach((s,i)=>{ if(s.score>scored[cur].score) cur=i; }); }
    // challenger: the highest-scoring other person
    let ch=cur; scored.forEach((s,i)=>{ if(i!==cur && s.score>scored[ch].score) ch=i; });
    let switched=false;
    if (ch!==cur && scored[ch].score > scored[cur].score*(1+this.margin)){
      this.challengeFrames++;
      if (this.challengeFrames>=this.stickFrames){ switched=true; cur=ch; this.challengeFrames=0; }
    } else this.challengeFrames=0;
    this.prev=cur; this.prevCentroid={cx:scored[cur].cx,cy:scored[cur].cy};
    return {person:mf.people[cur], idx:cur, switched};
  }
}

/* ============================ 2) CONFIDENCE ESTIMATION ============================ */
/** CURRENT: confidence == raw MediaPipe visibility; usable if >= floor. */
export function confidenceCurrent(p:Pt):number { return inFrame(p) ? (p.visibility ?? 1) : 0; }

/** PROPOSED: soft confidence = visibility down-weighted by a temporal jump (spike) detector.
 *  A joint can be "visible" yet teleport (bad detection); the velocity-residual catches it. */
export class ConfidenceEstimator {
  private last = new Map<number,{x:number;y:number;t:number;vx:number;vy:number}>();
  update(frame:PoseFrame):number[] {
    const out = new Array(frame.image.length).fill(0);
    for (let i=0;i<frame.image.length;i++){
      const p=frame.image[i]; const vis = inFrame(p)?(p.visibility??1):0;
      const h=this.last.get(i);
      let residualFactor=1;
      if (h){
        const dt=Math.max((frame.t-h.t)/1000,1e-3);
        const predX=h.x+h.vx*dt, predY=h.y+h.vy*dt;
        const resid=Math.hypot(p.x-predX,p.y-predY);           // how far from where velocity predicted
        // tolerate normal motion (~0.08 of frame), penalise teleports
        residualFactor = resid<=0.08 ? 1 : Math.max(0, 1 - (resid-0.08)/0.15);
        const dt2=Math.max((frame.t-h.t)/1000,1e-3);
        if (inFrame(p)) this.last.set(i,{x:p.x,y:p.y,t:frame.t,vx:(p.x-h.x)/dt2,vy:(p.y-h.y)/dt2});
      } else if (inFrame(p)) this.last.set(i,{x:p.x,y:p.y,t:frame.t,vx:0,vy:0});
      out[i] = vis*residualFactor;
    }
    return out;
  }
}

/* ============================ 3) SHORT-HORIZON OCCLUSION ============================ */
export interface OcclusionOpts { obsFloor?:number; maxMs?:number; maxFrames?:number; confTauMs?:number }
interface Hist { x:number;y:number;z:number;t:number;vx:number;vy:number;vz:number;conf:number }

/** CURRENT: a hidden/off-frame joint is immediately null -> "hidden" (Kynex pauses). No estimation. */
export class OcclusionCurrent {
  private obsFloor:number;
  constructor(obsFloor=0.5){ this.obsFloor=obsFloor; }
  process(frame:PoseFrame, conf:number[]):TrackedFrame {
    const image = frame.image.map((p,i)=>{
      const observed = inFrame(p) && (conf[i] ?? p.visibility) >= this.obsFloor;
      return observed ? {...p,status:"observed" as JointStatus,conf:conf[i]??p.visibility}
                      : {...p,status:"hidden" as JointStatus,conf:0};
    });
    return {t:frame.t,aspect:frame.aspect,image,subjectId:null,switched:false};
  }
}

/** PROPOSED: within a bounded horizon, estimate a briefly-hidden joint from its last velocity,
 *  tagged status:"estimated" with a DECAYING confidence. Beyond the horizon -> "hidden" (pause),
 *  exactly like current. Estimated landmarks are barred from clinical use by usableForClinical(). */
export class OcclusionProposed {
  private hist = new Map<number,Hist>();
  private readonly obsFloor:number; private readonly maxMs:number; private readonly maxFrames:number; private readonly tau:number;
  private missFrames = new Map<number,number>();
  constructor(o:OcclusionOpts={}){ this.obsFloor=o.obsFloor??0.5; this.maxMs=o.maxMs??300; this.maxFrames=o.maxFrames??9; this.tau=o.confTauMs??150; }
  process(frame:PoseFrame, conf:number[]):TrackedFrame {
    const image:TrackedPt[] = frame.image.map((p,i)=>{
      const c = conf[i] ?? p.visibility ?? 0;
      const observed = inFrame(p) && c >= this.obsFloor;
      if (observed){
        const h=this.hist.get(i); const dt=h?Math.max((frame.t-h.t)/1000,1e-3):1e-3;
        this.hist.set(i,{x:p.x,y:p.y,z:p.z,t:frame.t,vx:h?(p.x-h.x)/dt:0,vy:h?(p.y-h.y)/dt:0,vz:h?(p.z-h.z)/dt:0,conf:c});
        this.missFrames.set(i,0);
        return {...p,status:"observed",conf:c};
      }
      // hidden: try bounded extrapolation
      const h=this.hist.get(i); const miss=(this.missFrames.get(i)??0)+1; this.missFrames.set(i,miss);
      if (h){
        const age=frame.t-h.t;
        if (age<=this.maxMs && miss<=this.maxFrames){
          const dt=age/1000;
          const ex = h.x+h.vx*dt, ey=h.y+h.vy*dt, ez=h.z+h.vz*dt;
          const decay = Math.exp(-age/this.tau);
          return { x:ex,y:ey,z:ez,visibility:p.visibility, status:"estimated", conf: Math.min(h.conf,0.49)*decay }; // <0.5 so never clinical
        }
      }
      return {...p,status:"hidden",conf:0};
    });
    return {t:frame.t,aspect:frame.aspect,image,subjectId:null,switched:false};
  }
}

/* ============================ shared geometry (matches Kynex angle math) ============================ */
export function angle2(a:Pt,b:Pt,c:Pt):number {
  const bax=a.x-b.x,bay=a.y-b.y,bcx=c.x-b.x,bcy=c.y-b.y;
  const d=bax*bcx+bay*bcy,m=Math.hypot(bax,bay)*Math.hypot(bcx,bcy)+1e-9;
  return Math.acos(Math.max(-1,Math.min(1,d/m)))*180/Math.PI;
}
