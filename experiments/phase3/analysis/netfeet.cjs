// Net feet displacement over each recorded squat rep: ankle midpoint at the rep start vs at its end (median of frames
// within 300 ms inside each end), in shoulder-ankle heights at the start; plus the max. Raw KEYS. args like repwin.cjs.
const fs=require("fs");const [label,diagF,runI,sessF]=process.argv.slice(2);
const r=JSON.parse(fs.readFileSync(diagF,"utf8")).runs[+runI];const sq=JSON.parse(fs.readFileSync(sessF,"utf8")).exercises.find(e=>e.exercise.slug==="squat");
const K=[0,11,12,15,16,23,24,25,26,27,28],ix=k=>K.indexOf(k);const asp=r.videoSize?r.videoSize[0]/r.videoSize[1]:0.75;
const P=(f,k)=>[f.raw[2*ix(k)]*asp,f.raw[2*ix(k)+1]];const fr=r.frames.filter(f=>f.pose&&f.raw);
const ev=r.events.filter(e=>e.kind==="rep"||e.kind==="partial").map(e=>e.t);const offs=sq.reps.map((rp,i)=>(ev[i]??NaN)-rp.endMs).filter(Number.isFinite).sort((a,b)=>a-b);const off=offs[offs.length>>1];
const med=a=>{const s=[...a].sort((x,y)=>x-y);return s[s.length>>1]};
const ank=f=>[(P(f,27)[0]+P(f,28)[0])/2,(P(f,27)[1]+P(f,28)[1])/2];const sh=f=>(P(f,11)[1]+P(f,12)[1])/2;
const out=sq.reps.map((rp,i)=>{const a=rp.startMs+off,b=rp.endMs+off;const w=fr.filter(f=>f.start>=a&&f.start<=b);if(w.length<4)return `${i+1}:-`;
 const s=w.filter(f=>f.start<=a+300),e=w.filter(f=>f.start>=b-300);const S=[med(s.map(f=>ank(f)[0])),med(s.map(f=>ank(f)[1]))],Ee=[med(e.map(f=>ank(f)[0])),med(e.map(f=>ank(f)[1]))];
 const h=Math.abs(S[1]-med(s.map(sh)));const net=Math.hypot(Ee[0]-S[0],Ee[1]-S[1])/h;const mx=Math.max(...w.map(f=>Math.hypot(ank(f)[0]-S[0],ank(f)[1]-S[1])))/h;
 return `${i+1}${rp.full?"F":"p"} net ${net.toFixed(2)} max ${mx.toFixed(2)}`});
console.log(label+": "+out.join(" | "));
