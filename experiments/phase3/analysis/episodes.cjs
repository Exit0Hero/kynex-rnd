// Raw arm-raise episodes (image-plane elevation > 90 deg for >= 0.3 s) per side, with the image half the wrist is in,
// compared with the tracker's rep/partial events. Read-only. args: file run
const fs=require("fs");const [file,run]=[process.argv[2],+process.argv[3]];
const r=JSON.parse(fs.readFileSync(file,"utf8")).runs[run];const asp=r.videoSize?r.videoSize[0]/r.videoSize[1]:0.75;
const ang=(R,sh,wr,hp)=>{const a=[(R[2*wr]-R[2*sh])*asp,R[2*wr+1]-R[2*sh+1]],b=[(R[2*hp]-R[2*sh])*asp,R[2*hp+1]-R[2*sh+1]];return Math.acos(Math.max(-1,Math.min(1,(a[0]*b[0]+a[1]*b[1])/Math.hypot(...a)/Math.hypot(...b))))*180/Math.PI};
const eps=[];const open={L:null,R:null};
for(const f of r.frames){if(!f.pose)continue;const t=(f.capture-r.running)/1000;const R=f.raw;
 for(const [s,sh,wr,hp] of [["L",1,3,5],["R",2,4,6]]){const a=ang(R,sh,wr,hp);
  if(a>90){if(!open[s])open[s]={s,from:t,peak:a,x:R[2*wr]};else{open[s].to=t;open[s].peak=Math.max(open[s].peak,a)}}
  else if(open[s]){if((open[s].to??open[s].from)-open[s].from>=0.3)eps.push(open[s]);open[s]=null}}}
eps.sort((a,b)=>a.from-b.from);
const ev=(r.events||[]).filter(e=>/^(rep|partial|counting|placement|lost)$/.test(e.kind)).map(e=>`${e.kind[0]}${e.value===true?"+":e.value===false?"-":""}@${((e.t-r.running)/1000).toFixed(1)}`);
console.log(`${file} run${run} ${r.engine}: ${eps.length} raises: `+eps.map(e=>`${e.s}${e.x<0.5?"<":">"}${e.from.toFixed(1)}-${e.to.toFixed(1)}(${e.peak.toFixed(0)})`).join(" "));
console.log("  events: "+ev.join(" "));
