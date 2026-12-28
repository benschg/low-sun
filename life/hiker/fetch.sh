#!/bin/sh
# Fetches figures and motions of Microsoft Rocketbox and reads them: WORK=<folder outside the repository>/w sh fetch.sh     (about 300 MB; check=1: only asks whether every file is there)
: "${WORK:?folder for the work files}"; H=$(cd "$(dirname "$0")" && pwd); BLENDER=${BLENDER:-$HOME/git/low-sun/.tools/blender/Blender.app/Contents/MacOS/Blender}
U=https://raw.githubusercontent.com/microsoft/Microsoft-Rocketbox/0943055db6ec570bcef9f2c8b41c9e5467c808f9/Assets; S=$WORK/../src; A=$WORK/../anim
get(){ if [ -n "$check" ]; then curl -sSf -o /dev/null -I "$U/$1" && echo "there: $1" || echo "MISSING $1"; elif [ ! -s "$2" ]; then mkdir -p "$(dirname "$2")"; curl -sSf "$U/$1" -o "$2.part" && mv "$2.part" "$2"; fi; }
figure(){ # short name, folder, figure, number of its pictures
    get "Avatars/$2/$3/Export/$3.fbx" "$S/$1/$3.fbx"; for k in body_color body_normal head_color head_normal $5; do get "Avatars/$2/$3/Textures/$4_$k.tga" "$S/$1/$4_$k.tga"; done; }
figure SF02 Professions Sports_Female_02 f013
figure FA01 Adults Female_Adult_01 f001
figure BF02 Professions Business_Female_02 f015 glasses_opacity_color
figure MA05 Adults Male_Adult_05 m009
figure MA01 Adults Male_Adult_01 m002
for m in f_walk_neutral_01 f_walk_neutral_03 m_walk_neutral_01 m_walk_neutral_02; do get "Animations/all_animations_max_motextr_xy/$m.max.fbx" "$A/$m.fbx"; done
for m in f_idle_look_around_01 f_idle_look_around_02 m_idle_look_around_01 m_idle_look_around_02 f_wave_02 f_gestic_talk_angry_01 m_gestic_talk_excited_01 m_wave_02; do get "Animations/all_animations_max_motextr_static/$m.max.fbx" "$A/$m.fbx"; done
[ -n "$check" ] && exit
mkdir -p "$WORK/mo"; for f in "$S"/*/*.fbx; do case $f in *_facial.fbx) continue;; esac; "$BLENDER" -b --factory-startup -Y -P "$H/get.py" -- figure "$f" "$WORK/$(basename "$(dirname "$f")").npz" </dev/null; done
"$BLENDER" -b --factory-startup -Y -P "$H/get.py" -- motion "$WORK/mo" "$A"/*.fbx </dev/null
