// Longest continuous time the ankle midpoint stays > 0.2 start heights from its rep-start position (raw KEYS, phone).
const fs=require("fs");const [label,diagF,runI,sessF]=process.argv.slice(2);
const r=JSON.parse(fs.readFileSync(diagF,"utf8")).runs[+runI];const sq=JSON.parse(fs.readFileSync(sessF,"utf8")).exercises.find(e=>e.exercise.slug==="squat");
const K=[0,11,12,15,16,23,24,25,26,27,28],ix=k=>K.indexOf(k);const asp=r.videoSize?r.videoSize[0]/r.videoSize[1]:0.75;
const P=(f,k)=>[f.raw[2*ix(k)]*asp,f.raw[2*ix(k)+1]];const fr=r.frames.filter(f=>f.pose&&f.raw);
const ev=r.events.filter(e=>e.kind==="rep"||e.kind==="partial").map(e=>e.t);const offs=sq.reps.map((rp,i)=>(ev[i]??NaN)-rp.endMs).filter(Number.isFinite).sort((a,b)=>a-b);const off=offs[offs.length>>1];
const ank=f=>[(P(f,27)[0]+P(f,28)[0])/2,(P(f,27)[1]+P(f,28)[1])/2];const sh=f=>(P(f,11)[1]+P(f,12)[1])/2;
console.log(label+": "+sq.reps.map((rp,i)=>{const a=rp.startMs+off,b=rp.endMs+off;const w=fr.filter(f=>f.start>=a&&f.start<=b);if(w.length<3)return "-";
 const S=ank(w[0]),h=Math.abs(S[1]-sh(w[0]));let run=0,best=0,since=null;
 for(const f of w){const d=Math.hypot(ank(f)[0]-S[0],ank(f)[1]-S[1])/h;if(d>0.2){since??=f.start;best=Math.max(best,f.start-since)}else since=null}
 return `${i+1}${rp.full?"F":"p"} ${best.toFixed(0)}ms`}).join(" | "));
