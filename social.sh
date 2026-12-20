set -eu
export MAGICK_TEMPORARY_PATH="$TMPDIR"
base=$(mktemp -d "$TMPDIR/advent.XXXXXXXX")
trap 'rm -f "$base/scene.png"; rmdir "$base"' EXIT
count=$(node -p "require('./public/reports.json').filter(r=>r[2]!=='US filing').length")
days=$(node -p "Math.max(...require('./public/reports.json').map(r=>r[0]))")
tool=magick
command -v magick >/dev/null || tool=convert
node --input-type=module <<'JS' | rsvg-convert -o "$base/scene.png"
import {readFileSync} from 'node:fs'
console.log(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="627">
<defs>
<radialGradient id="sky" cx="73%" cy="51%" r="62%">
<stop stop-color="#6e42f5"/><stop offset=".37" stop-color="#382678"/><stop offset=".75" stop-color="#161434"/><stop offset="1" stop-color="#0c0c22"/></radialGradient>
<radialGradient id="glow"><stop stop-color="#42ffbe" stop-opacity=".33"/><stop offset="1" stop-color="#44ffc1" stop-opacity="0"/></radialGradient>
</defs><rect width="100%" height="100%" fill="url(#sky)"/>`)
let seed=24
function random(){seed=seed*16807%2147483647;return seed/2147483647}
for(let i=0;i<280;i++){
 const x=Math.floor(random()*1200),y=Math.floor(random()*627),s=Math.ceil(random()*5)
 if(x>35&&x<565&&y>40&&y<575)continue
 console.log(`<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="#f3efff" opacity="${.15+random()*.8}"/>`)
}
for(let x=-250;x<2700;x+=130)console.log(`<path d="M845 455 L${x} 627" stroke="#ad82ff" opacity=".28" stroke-width="2"/>`)
for(let y of [469,487,513,551,606])console.log(`<path d="M560 ${y}H1200" stroke="#ab7fff" stroke-width="2" opacity=".25"/>`)
console.log(readFileSync('public/terminal.svg','utf8').replace('<svg ','<svg x="554" y="95" width="648" height="420" '))
console.log('<circle cx="818" cy="301" r="141" fill="url(#glow)"/></svg>')
JS
"$tool" "$base/scene.png" -font public/jersey.ttf \
 -fill '#ff4565' -draw 'rectangle 73,69 91,87' \
 -fill '#ffefdf' -pointsize 40 -annotate +108+92 'DECEMBER 2026' \
 -fill '#147164' -pointsize 302 -annotate +63+317 "$count" \
 -fill '#6effcf' -annotate +63+307 "$count" \
 -fill '#fff8ed' -pointsize 96 -annotate +69+405 'Cyber Reports' -annotate +69+489 "in $days Days" \
 -fill '#cbbaff' -pointsize 40 -annotate +71+560 'Cyber Advent Calendar' \
 -strip -depth 8 public/cyber-advent-linkedin.png
