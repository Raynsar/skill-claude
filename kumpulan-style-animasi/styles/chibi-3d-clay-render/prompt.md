# S04 — Master Prompt

Pipeline utama style ini adalah render Blender prosedural. Gunakan prompt ini bila user memilih generator gambar/video eksternal.

## Master prompt (gambar)
```
{SUBJECT AND ACTION}, {SETTING}.

STYLE LOCK — "Chibi 3D Clay Render" (S04):
3D chibi character render that looks like a smooth matte clay / vinyl toy. Big egg-shaped head about half of the body height,
short body, capsule arms and legs, round mitten hands with a separate thumb, chunky rounded shoes.
Face made of small glossy 3D features on the head surface: oval black eyes with a tiny white highlight, solid skin-colored eyelids,
thin slanted capsule eyebrows, small simple mouth, small round nose, no blush.
All shapes are smooth rounded primitives with bevelled edges, no outlines, no cel shading, no photo textures.
Materials: high-roughness matte clay, subtle sheen on fabric, soft subsurface on skin, slightly glossy eyes and buttons.
Lighting: one warm soft sun with wide soft shadows, cool soft fill light from the front right, low front fill under the hat brim,
gentle back rim light, ambient occlusion in folds, neutral grey seamless studio cyclorama background, shallow depth of field focused on the face.
Color: calm monochrome palette (cream, grey, brown, navy) with only one muted accent color, AgX filmic tone, no saturated colors.
Camera: 85mm telephoto toy-photography look, eye level, slight three-quarter angle, {FULL_SHOT: whole body with hat fully in frame | CLOSE_UP: face and shoulders, hat brim may be cropped at the sides},
{ASPECT: 9:16 vertical 1080x1920 | 16:9}.
Consistency: identical character design, proportions, colors and accessories in every shot.
```

## Prompt video / animasi
```
Animate in the exact same "Chibi 3D Clay Render" style: matte clay toy look, soft warm sun and cool fill, grey studio background.
{ACTION} with calm, minimal motion (head tilt, one arm gesture, blink by swapping eyelids), slow {dolly-in | small orbit} camera.
No morphing, no outlines, no texture flicker, no change of outfit or colors. {DURATION} s, {ASPECT}.
```

## Per-shot suffix
`Shot {N}: {FULL_SHOT | CLOSE_UP}, {pose}, {expression}, {prop}, {setting}. Same character as {CHAR-ID}. STYLE LOCK S04.`
