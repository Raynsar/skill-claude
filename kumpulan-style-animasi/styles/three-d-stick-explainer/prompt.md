# S03 — Master Prompt

Untuk generator gambar/video eksternal. Pipeline utama style ini adalah code-render `Stick3D`, jadi gunakan prompt ini hanya bila user memilih generator.

## Master prompt (gambar)
```
{SUBJECT AND ACTION}, {SETTING}.

STYLE LOCK — "3D Stick Explainer" (S03):
2D flat stick-figure cartoon characters standing inside a bright stylized low-poly 3D toon world.
Characters: large round cream-colored heads (#F4DCC0) with thick black outlines, minimal faces (dot eyes or closed happy arcs, small line mouth),
egg-shaped solid-color bodies that are the clothing ({OUTFIT: orange worker vest | purple robe with pink hijab | white buttoned shirt}),
thin black stick legs and arms, small black round hands and oval shoes, {HAT}, always facing the camera like paper cut-outs,
with a soft contact shadow and a cast shadow on the ground.
World: real 3D low-poly scene with cel/toon shading (2–3 flat tones), black ink outlines on object silhouettes and edges,
crisp sun shadows, lightly textured grass/dirt/asphalt, simple geometric houses with orange roofs, walls with green trim,
palm trees, rice fields, road markings; bright saturated colors, blue sky with puffy white cartoon clouds.
Lighting: {day: sunny clear daylight | golden hour: deep purple-to-orange saturated grade with long shadows}, soft vignette.
Camera: dynamic cinematic {low-angle dolly-in | flythrough | crane up | close-up orbit}, 35–45° lens, {ASPECT: 9:16 vertical | 16:9}.
Consistency: identical character designs, head shape, body colors and hats across all shots.
```

## Prompt video (image-to-video)
```
Animate in the exact same "3D Stick Explainer" style: smooth continuous camera move ({MOVE}), the 3D toon world with ink outlines
stays stable, the flat stick characters stay flat and face the camera, {ACTION}, small blinks and talking mouth.
No morphing, no 3D-ifying the characters, no flicker. {DURATION} s, {ASPECT}.
```

## Per-shot suffix
`Shot {N}: {camera move}, {location}, {characters + expressions}, {action}, {grade}. Same characters as {CHAR-IDs}. STYLE LOCK S03.`
