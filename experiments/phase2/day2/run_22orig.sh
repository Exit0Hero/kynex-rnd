# Fix 2.2 recorded-video evaluation (CAMERA_ROADMAP.md G2-G4, G6, G8, G10). Same steps as run_all.sh; output p2out_22.
cd "$(dirname "$0")/../fakecam"
one() { c=$1; e=$2; tag=$3
  out=../p2out_22/${c}_${e}_$tag; [ $(stat -c %s $out/diag.json 2>/dev/null || echo 0) -gt 1000 ] && return
  GPU=1 node app_drive_https.mjs "$(cygpath -w "$PWD/../p2in/$c.y4m")" $out goto:/account wait:2500 click:$e wait:500 ls:kynex-camera-diag=1 goto:/ wait:2500 begin wait:2500 exact:Start wait:48000 text:end diag:diag exact:Stop wait:2000 exact:OK wait:2500 click:0 wait:300 "click:Finish and see my report" wait:3000 text:report > $out.log 2>&1
  echo "$c $e $tag: $(grep -c '^FAIL' $out.log) fails"
}
one 002_squat_good_side Original 1
