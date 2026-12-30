# Working in this repository

The owner works from an iPad only, through Claude cloud sessions. Do not ask them
to install anything, run commands or open a localhost address. Do the work here
and send the results in the chat.

## Three.js videos (`threejs-studio/`)

- FFmpeg and Chromium are already in the cloud session. Run `npm install` once in
  `threejs-studio/`, then `npm run check`. Do not run `playwright install`.
- Each animation is a file in `threejs-studio/scenes/`; `dna.js` is the example.
  Base all movement on `t` so exports are repeatable.
- Draft first: `npm run render -- <scene> --width 960 --height 540`. Look at some
  frames yourself, then send the MP4.
- Final: `npm run render -- <scene>` (1920x1080). Add `--width 1080 --height 1920`
  for vertical and `--audio <file>` for sound.
- MP4 files are not committed and are lost when the session ends, so always send
  them in the chat. Commit and push the scene files.
