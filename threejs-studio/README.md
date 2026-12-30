# Three.js studio

Make Three.js animations and export them as MP4.

## Use it from an iPad

Nothing to install. In the Claude app, start a cloud session on this repository
and describe the animation: subject, length, horizontal or vertical, any text or
sound. Claude makes the scene, exports it and sends the MP4 in the chat, where
you can save it to Photos or Files. The steps below are only for a computer.

## Set up a computer (optional)

1. Install Node.js (20 or newer), FFmpeg and Git.

   **Windows** (PowerShell)
   ```
   winget install OpenJS.NodeJS.LTS
   winget install Gyan.FFmpeg
   winget install Git.Git
   ```

   **Mac** (Terminal, with [Homebrew](https://brew.sh))
   ```
   brew install node ffmpeg git
   ```

   **Ubuntu / Debian** (needs Node.js 20 or newer: check with `node -v`)
   ```
   sudo apt update && sudo apt install ffmpeg git nodejs npm
   ```

2. Close the terminal and open a new one. Go to this folder, then run:

   ```
   npm install
   npx playwright install chromium
   npm run check
   ```

   `check` should print `OK` three times.
   If Windows PowerShell blocks `npm`, use Command Prompt instead.

## Make a video

```
npm run preview -- dna     # watch it in the browser
npm run render -- dna      # save out/dna.mp4
```

| Option | Example |
| --- | --- |
| Vertical video | `npm run render -- dna --width 1080 --height 1920` |
| 4K at 60 fps | `npm run render -- dna --width 3840 --height 2160 --fps 60` |
| Quick test | `npm run render -- dna --width 640 --height 360 --duration 2` |
| Add sound | `npm run render -- dna --audio music.mp3` |
| Quality (lower is better, default 16) | `npm run render -- dna --crf 12` |
| File name | `npm run render -- dna --out my-video.mp4` |

## Make a new animation

Copy `scenes/dna.js` to `scenes/my-scene.js`, edit it, then use `my-scene` in the
commands above. Base all movement on `t`, the time in seconds. The export draws
every frame separately, so a slow computer still gives a smooth video.
