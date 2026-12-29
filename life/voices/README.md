# Voices made by the computer

For the people on foot: two women and two men who shout in Swiss German (Graubünden). `cast.json` says who they are and what they call. No real person's voice is copied: the model makes one up from the description.

Needs a Mac with Apple Silicon and about 8 GB of space, all of it in one folder outside the repository:

```bash
export WORK=<a folder> HF_HOME=$WORK/hf; cd $WORK
python3 -m venv boot && boot/bin/pip install uv
boot/bin/uv venv --python 3.12 env && boot/bin/uv pip install --python env/bin/python mlx-audio faster-whisper scipy soundfile
env/bin/python <repo>/life/voices/speak.py anna,ueli 12     # takes
env/bin/python <repo>/life/voices/check.py 'row/ueli_*.wav' # what is understood, how high, how shouted
```

- **Spell as it sounds** ("uuf", "schnäll", "langsaam"). The model knows German, not dialect.
- `check.py` listens with a recogniser for Swiss German (gcoli/whisper-large-v3-turbo-swiss-german-mit, MIT), which writes standard German: "gäll" becomes "oder". `NOASR=1` leaves it out. It is no ear: somebody has to listen.
