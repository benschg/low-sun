# Vercel runs this on every push to main (vercel.json). There is nothing to build: it only makes sure that the whole game is there, for otherwise the last good version should stay online
bad=0
for f in assets/rider_0 assets/rider_1 assets/rider_2 assets/world_1 assets/world_2 assets-canyon/world_2 assets-forest/world_1; do [ -f "site/$f.png" ] || { echo "missing: site/$f.png (HANDOFF.md, \"The seven files\")"; bad=1; }; done
n=$(grep -rlI "^version https://git-lfs" site | wc -l)
[ "$n" -eq 0 ] || { echo "$n files are only Git LFS pointers: switch on Git LFS in the project settings on Vercel (Git), or this month's Git LFS allowance at GitHub is used up"; bad=1; }
# visits are counted (Vercel Web Analytics, without cookies). the tag goes only into the copy that Vercel puts online: at home and in the artifact there is nothing behind that address
tag='<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)}</script><script defer src="/_vercel/insights/script.js"></script>'
if [ -n "$VERCEL" ]; then sed "s#</head>#$tag</head>#" site/index.html > index.tmp && mv index.tmp site/index.html; grep -q "_vercel/insights" site/index.html || { echo "the tag for the analytics did not get into the page"; bad=1; }; fi
du -sh site
exit $bad
