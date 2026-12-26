#!/bin/bash
# a few pictures of the game, one browser at a time for everybody. snap.sh <folder/prefix> name@s:u:up:yaw:pitch:fov[:frames[:lane]] ...   runs in the background, writes <prefix>.log
out=$1;shift;c=$(IFS=,;echo "$*");mkdir -p "$(dirname "$out")"
setsid nohup flock /tmp/browser.lock nice -n 5 python3 /home/claude/streets/k2/j/shots.py size=${SIZE:-880x495} out="$out" c="$c" q="${Q:-}" > "$out.log" 2>&1 &
