// Drawn (display-filtered) vs raw model output: lag estimate by least squares over shifts 0..1000 ms (wrist and knee y),
// plus the largest drawn-raw distance in body heights. Times = capture times. Read-only.
const fs=require("fs");
const K={nose:0,lsh:1,rsh:2,lwr:3,rwr:4,lhip:5,rhip:6,lkn:7,rkn:8,lank:9,rank:10};
function interp(ts,vs,t){if(t<=ts[0]||t>=ts.at(-1))return null;let lo=0,hi=ts.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(ts[m]<=t)lo=m;else hi=m}
 if(ts[hi]-ts[lo]>200)return null;const u=(t-ts[lo])/(ts[hi]-ts[lo]);return vs[lo]+u*(vs[hi]-vs[lo])}
for(const file of process.argv.slice(2)){const d=JSON.parse(fs.readFileSync(file,"utf8"));
 d.runs.forEach((r,i)=>{const F=r.frames.filter(f=>f.pose&&f.raw&&f.drawnPts);if(F.length<50)return;
  const t=F.map(f=>f.capture);
  for(const [name,idx] of [["Lwrist",K.lwr],["Rwrist",K.rwr],["Lknee",K.lkn]]){
   const raw=F.map(f=>f.raw[2*idx+1]),dr=F.map(f=>f.drawnPts[2*idx+1]);
   const rng=Math.max(...raw)-Math.min(...raw);let best=[1e9,0];
   for(let L=0;L<=1000;L+=5){let s=0,n=0;for(let k=0;k<F.length;k++){const v=interp(t,raw,t[k]-L);if(v==null)continue;s+=(dr[k]-v)**2;n++}if(n>F.length*0.8){const e=s/n;if(e<best[0])best=[e,L]}}
   const h=F.map(f=>Math.abs(f.raw[2*K.lank+1]-f.raw[2*K.lsh+1]));const H=h.sort((a,b)=>a-b)[h.length>>1];
   const dev=F.map((f,k)=>Math.abs(dr[k]-raw[k])/H).sort((a,b)=>a-b);
   console.log(`${file} run${i} ${r.engine} ${name}: range ${(rng/H*100).toFixed(0)}%H, lag ${best[1]} ms, drawn-raw p95 ${(dev[Math.floor(.95*dev.length)]*100).toFixed(1)}%H max ${(dev.at(-1)*100).toFixed(1)}%H`)}
 })}
