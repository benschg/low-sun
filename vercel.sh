# Vercel runs this on every push to main (vercel.json). There is nothing to build: it only makes sure that the whole game is there, for otherwise the last good version should stay online
bad=0
for f in rider.json rider.bin strong_folds.bin slim.json slim.bin slim_folds.bin heavy.json heavy.bin heavy_folds.bin keys.json body_c.webp body_n.webp print.png shoes_high.json shoes_high.bin; do [ -s "site/assets/own/$f" ] || { echo "missing: site/assets/own/$f (HANDOFF.md, \"The rider\")"; bad=1; }; done
# what is worn in the place of T-shirt and jeans, and the skin under it (looks.js, garments.js). without one of these the game goes on in T-shirt and jeans, but the wardrobe would offer what is not there
for p in skin tops/long tops/tank tops/button tops/buttonlong tops/hoodie legs/shorts legs/chino; do for f in .json .bin _slim.bin _strong.bin _heavy.bin _c.webp _n.webp; do [ -s "site/assets/own/$p$f" ] || { echo "missing: site/assets/own/$p$f"; bad=1; }; done; done
# the pads: the same pictures for knees and elbows
for f in knees.json knees.bin knees_slim.bin knees_strong.bin knees_heavy.bin elbows.json elbows.bin elbows_slim.bin elbows_strong.bin elbows_heavy.bin pads_c.webp pads_n.webp; do [ -s "site/assets/own/gear/$f" ] || { echo "missing: site/assets/own/gear/$f (figure/pads.py)"; bad=1; }; done
[ -s site/assets/own/shoes_bare.bin ] || { echo "missing: site/assets/own/shoes_bare.bin (node rider/ankles.mjs)"; bad=1; }
# the nets that let shirt and trousers swing (drape.js). without them the wind alone moves his clothes
for f in nets.json nets/shirt.bin nets/long.bin nets/tank.bin nets/button.bin nets/buttonlong.bin nets/hoodie.bin nets/legs.bin nets/shorts.bin; do [ -s "site/assets/own/$f" ] || { echo "missing: site/assets/own/$f (node rider/nets.mjs)"; bad=1; }; done
# what is worn in the snow (cold.js). without one of these the riders would sit on their sledges in a T-shirt
for f in winter/coat.json winter/coat.bin winter/coat_slim.bin winter/coat_strong.bin winter/coat_heavy.bin winter/coat_c.webp winter/coat_n.webp winter/shell.json winter/shell.bin winter/shell_slim.bin winter/shell_strong.bin winter/shell_heavy.bin winter/shell_c.webp winter/shell_n.webp winter/pants.json winter/pants.bin winter/pants_slim.bin winter/pants_strong.bin winter/pants_heavy.bin winter/pants_c.webp winter/pants_n.webp winter/kit.json winter/kit.bin winter/kit_c.webp winter/kit_n.webp nets/coat.bin nets/shell.bin nets/snow.bin winter/view.webp; do [ -s "site/assets/own/$f" ] || { echo "missing: site/assets/own/$f (figure/winter.py, rider/nets.mjs)"; bad=1; }; done
# people on foot, cows and sheep, and their voices (life/). without them the road is empty
for p in hiker_a hiker_b hiker_c hiker_d cow sheep; do for f in .json .bin _c.webp _n.webp; do [ -s "site/assets/life/$p$f" ] || { echo "missing: site/assets/life/$p$f (life/)"; bad=1; }; done; done
for f in shout_anna_1 shout_anna_2 shout_anna_3 shout_vreni_1 shout_vreni_2 shout_vreni_3 shout_ueli_1 shout_ueli_2 shout_ueli_3 shout_reto_1 shout_reto_2 shout_reto_3 moo_a moo_b moo_c baa_a baa_b baa_c baa_d bell_a bell_b bell_c bell_s bells_far; do [ -s "site/assets/$f.mp3" ] || { echo "missing: site/assets/$f.mp3 (life/sound/make.py)"; bad=1; }; done
# the sounds of the winter (sledge.js). without those of the runners a sledge would ride on made noise
for f in snow deep ice scrape tear crunch grain_a grain_b grain_c grain_d grain_e tick_a tick_b tick_c ash_a ash_b ash_c creak_a creak_b creak_c snow_a snow_b snow_c snow_d step_a step_b step_c brush van van_a van_b raven raven_b; do [ -s "site/assets/$f.mp3" ] || { echo "missing: site/assets/$f.mp3 (life/snow/make.py)"; bad=1; }; done
for f in cow_c2.webp cow_c3.webp cow_c4.webp cow_c5.webp sheep_c2.webp LICENSE.txt LICENSE-rocketbox.txt; do [ -s "site/assets/life/$f" ] || { echo "missing: site/assets/life/$f (life/)"; bad=1; }; done
# the small pictures a ride begins with, and Nico's plan for every road
for f in $(grep -o '[a-z]*-[0-9a-f]*\.webp' site/first.js | sort -u); do [ -s "site/first/$f" ] || { echo "missing: site/first/$f (node k2/first.mjs)"; bad=1; }; done
# the worlds: every piece that the list of a world or of one of its lights names (node schiers/k2/split.mjs)
for j in site/assets-*/world.json site/assets-*/*/light.json; do k=$(basename "$j" .json); l=$(grep -o '"f":"[0-9a-f]*"' "$j" | cut -d'"' -f4); [ -n "$l" ] || { echo "names no pieces: $j"; bad=1; }; for f in $l; do [ -s "$(dirname "$j")/$k-$f.png" ] || { echo "missing: $(dirname "$j")/$k-$f.png"; bad=1; }; done; done
# every light of a world has its far mountains too, the same ones in each (light/), and the sky each light names lies there (lights.js)
for d in site/assets-*/; do want=""; for l in "$d"*/light.json; do [ -s "$l" ] || continue; k=$(dirname "$l"); have=$(ls "$k" | grep '^far_' | tr '\n' ' '); [ -n "$want" ] || want=$have; [ "$have" = "$want" ] || { echo "not the same far mountains as in the other lights: $k"; bad=1; }; done; done
for f in $(grep -oh 'sky[a-z_-]*\.\(jpg\|webp\)' site/lights.js | sort -u); do [ -s "site/assets/$f" ] || { echo "missing: site/assets/$f (light/)"; bad=1; }; done
# the scripts: whatever a script or the list of what a road needs (scripts.js) names, so also the runs of the winter
for f in $(grep -oh "'\./[a-z0-9_-]*\.js'" site/*.js | tr -d "'" | sort -u) $(grep -oh '"[a-z0-9_-]*\.js"' site/scripts.js | tr -d '"' | sort -u); do [ -s "site/$f" ] || { echo "missing: site/$f"; bad=1; }; done
for r in $(grep -oh "{name:'[a-z]*'" site/roads.js | cut -d"'" -f2); do [ -s "site/run-$r.js" ] || { echo "missing: site/run-$r.js"; bad=1; }; done
# the pictures of the start screen: one for each mountain and each time of the year, and a small one for every ride
for f in $(grep -oh 'start_[a-z0-9_-]*\.webp' site/mountains.js | sort -u) $(grep '^export const PICTURED=' site/roads.js | grep -o '([a-z|]*)' | tr -d '()' | tr '|' '\n' | sed 's/.*/ride_&.webp/'); do [ -s "site/assets/$f" ] || { echo "missing: site/assets/$f (k2/startpic.py, k2/ridepics.py)"; bad=1; }; done
n=$(grep -rlI "^version https://git-lfs" site | wc -l)
[ "$n" -eq 0 ] || { echo "$n files are only Git LFS pointers: switch on Git LFS in the project settings on Vercel (Git), or this month's Git LFS allowance at GitHub is used up"; bad=1; }
# visits are counted (Vercel Web Analytics, without cookies). the tag goes only into the copy that Vercel puts online: at home and in the artifact there is nothing behind that address
tag='<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)}</script><script defer src="/_vercel/insights/script.js"></script>'
if [ -n "$VERCEL" ]; then sed "s#</head>#$tag</head>#" site/index.html > index.tmp && mv index.tmp site/index.html; grep -q "_vercel/insights" site/index.html || { echo "the tag for the analytics did not get into the page"; bad=1; }; fi
# reports of players (site/report.js) say which version it was
v=$(printf %.7s "$VERCEL_GIT_COMMIT_SHA");if [ -n "$v" ]; then sed "s#</head>#<meta name=\"version\" content=\"$v\"></head>#" site/index.html > index.tmp && mv index.tmp site/index.html; fi
du -sh site
exit $bad
