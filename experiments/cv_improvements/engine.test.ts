/** Safety + behaviour unit tests for the proposed algorithms (node:test; matches Kynex's runner).
 *  Run: node --test engine.test.ts   (or: node engine.test.ts) */
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  N_LM, LM, OcclusionProposed, ConfidenceEstimator, SubjectSelector,
  usableForClinical, usableForTracking, type PoseFrame, type Pt, type Person,
} from "./engine.ts";

function blank():Pt[]{ return Array.from({length:N_LM},()=>({x:0,y:0,z:0,visibility:0})); }
function frameWithKnee(t:number, x:number, y:number, vis:number):PoseFrame {
  const img=blank(); img[LM.kneeL]={x,y,z:0,visibility:vis}; return {t,aspect:0.75,image:img,world:img};
}

test("occlusion: a briefly-hidden joint is ESTIMATED with conf<0.5 and is non-clinical", () => {
  const occ=new OcclusionProposed({obsFloor:0.5,maxMs:300,maxFrames:9});
  // two observed frames establish velocity
  occ.process(frameWithKnee(0,0.5,0.5,0.9),[...blankConf(),]);
  occ.process(frameWithKnee(33,0.52,0.52,0.9),conf(LM.kneeL,0.9));
  // now hidden
  const tf=occ.process(frameWithKnee(66,0,0,0),conf(LM.kneeL,0));
  const k=tf.image[LM.kneeL];
  assert.equal(k.status,"estimated","should estimate within horizon");
  assert.ok(k.conf<0.5,"estimated conf must be <0.5");
  assert.equal(usableForClinical(k),false,"estimated must NOT be usable for clinical");
  assert.equal(usableForTracking(k),true,"estimated should maintain tracking continuity");
});

test("occlusion: beyond the horizon the joint becomes HIDDEN (pause, like current)", () => {
  const occ=new OcclusionProposed({obsFloor:0.5,maxMs:300,maxFrames:9});
  occ.process(frameWithKnee(0,0.5,0.5,0.9),conf(LM.kneeL,0.9));
  occ.process(frameWithKnee(33,0.52,0.52,0.9),conf(LM.kneeL,0.9));
  let last=occ.process(frameWithKnee(66,0,0,0),conf(LM.kneeL,0));
  for(let t=99;t<=600;t+=33) last=occ.process(frameWithKnee(t,0,0,0),conf(LM.kneeL,0));
  assert.equal(last.image[LM.kneeL].status,"hidden","past horizon must be hidden");
});

test("confidence: a teleporting 'visible' joint gets lower confidence than a smooth one", () => {
  const ce=new ConfidenceEstimator();
  ce.update(frameWithKnee(0,0.5,0.5,0.95));
  const smooth=ce.update(frameWithKnee(33,0.52,0.52,0.95))[LM.kneeL];
  const ce2=new ConfidenceEstimator();
  ce2.update(frameWithKnee(0,0.5,0.5,0.95));
  const teleport=ce2.update(frameWithKnee(33,0.1,0.1,0.95))[LM.kneeL];   // same high visibility, huge jump
  assert.ok(teleport<smooth,`teleport conf ${teleport} should be < smooth ${smooth}`);
  assert.ok(teleport<0.5,"a teleport should be down-weighted below the clinical floor");
});

test("subject selection: picks the larger, central person and ignores unset landmarks", () => {
  const person=(cx:number,scale:number,id:number):Person=>{
    const img=blank(); const set=(i:number,dx:number,dy:number)=>img[i]={x:cx+dx*scale,y:0.4+dy*scale,z:0,visibility:1};
    set(LM.shoulderL,-0.1,-0.1); set(LM.shoulderR,0.1,-0.1); set(LM.hipL,-0.08,0.1); set(LM.hipR,0.08,0.1);
    set(LM.ankleL,-0.08,0.3); set(LM.ankleR,0.08,0.3);
    return {image:img,world:img,trueId:id};
  };
  const sel=new SubjectSelector();
  const mf={t:0,aspect:0.75,people:[ person(0.5,1.0,0), person(0.85,0.5,1) ]}; // central+big vs side+small
  const r=sel.select(mf);
  assert.equal(r.person?.trueId,0,"should select the central, larger person");
});

// helpers
function blankConf(){ return new Array(N_LM).fill(0); }
function conf(i:number,v:number){ const c=new Array(N_LM).fill(0); c[i]=v; return c; }
