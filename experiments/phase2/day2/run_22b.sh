# Fix 2.2 recorded-video evaluation (CAMERA_ROADMAP.md G2-G4, G6, G8, G10). Same steps as run_all.sh; output p2out_22b.
cd "$(dirname "$0")/../fakecam"
one() { c=$1; e=$2; tag=$3
  out=../p2out_22b/${c}_${e}_$tag; [ $(stat -c %s $out/diag.json 2>/dev/null || echo 0) -gt 1000 ] && return
  GPU=1 node app_drive_https.mjs "$(cygpath -w "$PWD/../p2in/$c.y4m")" $out goto:/account wait:2500 click:$e wait:500 ls:kynex-camera-diag=1 goto:/ wait:2500 begin wait:2500 exact:Start wait:48000 text:end diag:diag exact:Stop wait:2000 exact:OK wait:2500 click:0 wait:300 "click:Finish and see my report" wait:3000 text:report > $out.log 2>&1
  echo "$c $e $tag: $(grep -c '^FAIL' $out.log) fails"
}
mkdir -p ../p2out_22b
for c in 004_squat_good_front 004_squat_good_front_30 002_squat_good_side 002_squat_good_side_30 003_squat_good_side 004_squat_good_side 002_squat_good_front; do
  one $c Experimental 1
done
