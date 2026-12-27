# Vercel runs this on every push to main (vercel.json). There is nothing to build: it only makes sure that the whole game is there, for otherwise the last good version should stay online
bad=0
for f in assets/rider_0 assets/rider_1 assets/rider_2 assets/world_1 assets/world_2 assets-canyon/world_2 assets-forest/world_1; do [ -f "site/$f.png" ] || { echo "missing: site/$f.png (HANDOFF.md, \"The seven files\")"; bad=1; }; done
n=$(grep -rlI "^version https://git-lfs" site | wc -l)
[ "$n" -eq 0 ] || { echo "$n files are only Git LFS pointers: switch on Git LFS in the project settings on Vercel (Git), or this month's Git LFS allowance at GitHub is used up"; bad=1; }
du -sh site
exit $bad
