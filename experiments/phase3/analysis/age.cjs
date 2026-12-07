// Per run: skeleton age (drawn - capture), gaps between drawn skeleton updates, start-up times. Read-only.
const fs=require("fs");
const q=(a,p)=>{if(!a.length)return NaN;const s=[...a].sort((x,y)=>x-y);return s[Math.min(s.length-1,Math.floor(p*s.length))]};
for(const file of process.argv.slice(2)){
  const d=JSON.parse(fs.readFileSync(file,"utf8"));
  (d.runs||[]).forEach((r,i)=>{
    const F=r.frames||[];
    const age=F.filter(f=>f.drawn&&f.capture).map(f=>f.drawn-f.capture);
    const posed=F.filter(f=>f.pose);
    const gaps=[];for(let k=1;k<posed.length;k++)gaps.push(posed[k].drawn-posed[k-1].drawn);
    const big=gaps.map((g,k)=>[g,posed[k].drawn-r.running]).filter(([g])=>g>500);
    const firstPose=posed[0]?posed[0].drawn-r.running:NaN;
    const lt=(r.longTasks||[]).map(x=>x.duration??x.d??x[1]??0);
    console.log(`${file.split(/[\/]/).pop()} run${i} ${r.engine} frames ${F.length} span ${((F.at(-1)?.drawn-F[0]?.start)/1000).toFixed(1)}s`);
    console.log(`  age ms median ${q(age,.5).toFixed(0)} p95 ${q(age,.95).toFixed(0)} p99 ${q(age,.99).toFixed(0)} max ${Math.max(...age).toFixed(0)}; >300 ms: ${age.filter(a=>a>300).length}`);
    console.log(`  first skeleton ${firstPose.toFixed(0)} ms after camera running; first inference ${F[0]?.inferMs?.toFixed(0)} ms`);
    console.log(`  skeleton gaps >500 ms (gap, at s): ${big.map(([g,t])=>g.toFixed(0)+"@"+(t/1000).toFixed(1)).join(" ")||"none"}`);
    console.log(`  long tasks: n ${lt.length}, max ${Math.max(0,...lt).toFixed(0)}, >200: ${lt.filter(x=>x>200).length}`);
    const ev=(r.events||[]).filter(e=>!["stream","running","delegate","scheduling"].includes(e.kind)).map(e=>`${e.kind}:${JSON.stringify(e.value)?.slice(0,30)}@${((e.t-r.running)/1000).toFixed(1)}`);
    console.log("  events:",ev.slice(0,25).join(" "));
  });
}
