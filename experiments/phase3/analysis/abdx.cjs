// For each raise (either wrist above its shoulder), where the raised wrist is in the image (x) and which label it has.
const fs=require("fs");const [file,run,from,until]=[process.argv[2],+process.argv[3],+(process.argv[4]||0),+(process.argv[5]||30)];
const r=JSON.parse(fs.readFileSync(file,"utf8")).runs[run];
let next=0;for(const f of r.frames){const t=(f.capture-r.running)/1000;if(t<from||t>until||!f.pose||t<next)continue;next=t+0.2;
 const R=f.raw;const lsx=R[2],lsy=R[3],rsx=R[4],rsy=R[5],lwx=R[6],lwy=R[7],rwx=R[8],rwy=R[9],nx=R[0];
 const up=[];if(lwy<lsy+0.02)up.push(`Lwrist x${lwx.toFixed(2)}`);if(rwy<rsy+0.02)up.push(`Rwrist x${rwx.toFixed(2)}`);
 if(up.length)console.log(t.toFixed(1),`Lsh x${lsx.toFixed(2)} Rsh x${rsx.toFixed(2)} nose x${nx.toFixed(2)} |`,up.join(" "), "pres", (f.presence||[]).slice(1,5).join(","))}
