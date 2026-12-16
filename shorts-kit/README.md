# Cannon Labs Shorts kit (for the weekly YouTube Short task)

How the past Shorts were made (1080x1920, 30 fps, ~18-25 s, narrated, glowing 3D dark style):
1. Work in /home/claude/tts (film.py/shot.py load file:///home/claude/tts/promo.html).
2. Voice: `pip install --break-system-packages kokoro-onnx soundfile playwright` then download
   https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx and voices-v1.0.bin.
   gen.py: voice "af_heart", speed 1.05, 0.35 s gap between lines; prints each line's start/end times.
3. Visuals: promo.html exposes DUR and render(t). Add a new variant (?v=N) whose scenes are timed to the voice lines.
   shot.py renders stills to check; film.py renders the full video (needs Chrome at /usr/bin/google-chrome).
4. Music: `python3 music.py <seconds> m.wav <key>`; mix voice + music quietly (music around -20 dB) with ffmpeg, then mux onto the video with -c:v copy.
Rule: voice reads the on-screen words; no robotic or silent videos; no "AI slop".
