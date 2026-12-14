# Launch video maker (Cannon Labs)

Makes the Day 1 launch video for each new app, for free (no video credits).
It records the real app working, adds an animated title card, numbered captions
and an end card with the link, and saves a crisp 1080x1080 H.264 MP4 for X.

```
node make.js example-flatdues.json launch.mp4
```

Copy `example-flatdues.json` for a new app: change title, tagline, url, the
steps (fill / click / scrollTo / scroll / goto / eval, each with an optional
wait) and the end card. If the live site can't be reached from the workspace,
serve the app's repo locally (`python3 -m http.server 8765`) and use
`http://localhost:8765/...` as the url. Optional: `size` {w,h}, `zoom`,
`accent`/`dark`/`light` colors, `introMs`, `outroMs`, per-step `holdMs`.
