# Voices made by the computer

For the people on foot: two women and two men who shout in Swiss German (Graubünden). `cast.json` says who they are and what they call. No real person's voice is copied: the model makes one up from the description.

**In the voice recorder** (`python3 voice/serve.py`): the button "By computer" makes a new voice for all lines of a person (up to five; somebody with more lines gets the one that is open). Nothing goes into the game until it is ticked. About 15 s for the first voice, 6 s for each after it (M1 Pro).

Set up once, on a Mac with Apple Silicon: `sh voice/setup.sh` (about 4 GB in `.tools/voice`, outside git), with the recogniser `sh voice/setup.sh "" check`. By hand:

```bash
T=<main folder>/.tools/voice; export WORK=<a folder> HF_HOME=$T/hf HF_HUB_OFFLINE=1
$T/env/bin/python life/voices/speak.py anna,ueli 12       # takes of cast.json, to $WORK/row
cd $WORK && $T/env/bin/python <repo>/life/voices/check.py 'row/ueli_*.wav'   # what is understood, how high, how shouted. THREADS=3: how much of the computer
$T/env/bin/python life/voices/give.py anna:2,4 ueli:0,3   # into the running recorder, to be listened to
.venv/bin/python life/voices/into_game.py                 # what is ticked there, as small files for the game
```

- The cut between the lines goes by the pauses and by how many letters a line has: 12 of 13 recordings were cut in the right place. A take that is cut wrongly is thrown away by ear.
- **Spell as it sounds** ("uuf", "schnäll", "langsaam"). The model knows German, not dialect.
- `check.py` listens with a recogniser for Swiss German (gcoli/whisper-large-v3-turbo-swiss-german-mit, MIT), which writes standard German: "gäll" becomes "oder". `NOASR=1` leaves it out. It is no ear: somebody has to listen.
