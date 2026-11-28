# S02 — Master Prompt

Ganti bagian `{…}`. Jangan menghapus blok STYLE LOCK. Prompt dalam Bahasa Inggris.

## Master prompt (gambar)
```
{SUBJECT AND ACTION}, {SETTING}.

STYLE LOCK — "Cinematic Miniature Storybook" (S02):
stylized cinematic storybook illustration with a miniature diorama feel.
Characters: simple comic figures with large perfectly round ivory-cream heads (#EDE3CF), no ears, no nose,
ultra-minimal black facial features ({EYES: tiny dots | closed happy arcs | half-lidded lines | big round goggle eyes with dot pupils},
{MOUTH: small curve | flat line | open mouth with square white teeth | tongue out}, optional thick black mustache),
small rounded tube-shaped bodies that are the clothing ({OUTFIT}), thin black stick-line arms and legs,
tiny dark round mitten hands, small black oval shoes; about 2.5 heads tall.
Line: clean thick black outline on characters only; the environment has no hard outlines.
Rendering: characters are flat and simple with very soft matte shading; the environment is a detailed painterly digital painting
with textured wood planks, storefronts, glowing paned windows, scalloped awnings, signage, barrels, dirt road —
much more detailed than the characters, stylized, not photorealistic.
Color: natural earthy browns, creams, greys and blacks, with small orange/red accents on clothing.
Lighting: cinematic {night: deep navy-blue moonlit sky with a full moon, warm amber light spilling from windows and lanterns,
pools of warm light on the ground | interior: warm soft shop lighting with glowing display lamps}, strong warm-vs-cool contrast,
soft contact shadows under the feet, gentle vignette, light atmospheric depth.
Composition: storybook panel framing, {SHOT TYPE} at chest-height slightly low camera, characters full-body in the lit area
interacting with each other, architecture framing the top of the frame, {ASPECT: 9:16 vertical | 16:9 horizontal}.
Consistency: keep each character's head shape, facial feature style, outfit, hat and props identical across all shots.
```

## Contoh terisi (rekonstruksi panel "First Bank")
```
Two cowboys facing each other at night in front of a wooden Wild West bank with a "FIRST BANK" sign:
a goofy bald one with a small black bowler hat, big round goggle eyes and toothy grin, dark grey buttoned vest, holding a revolver;
and a stern tall one with a wide cream cowboy hat, half-lidded eyes, thick black mustache, a cigarette, long brown coat over a light-blue shirt,
holding a revolver. [+ STYLE LOCK S02, night, full-body two-shot, 9:16]
```

## Prompt video / animasi (image-to-video)
```
Animate this frame in the exact same "Cinematic Miniature Storybook" style: {ACTION}; stick limbs move cleanly,
facial features switch snappily between expressions, heads stay perfect circles. Slow cinematic {push-in | lateral pan},
flickering warm lantern light, subtle dust in the air. Keep characters, outfits, colors and the painted set perfectly stable,
no morphing, no flicker. {DURATION} seconds, {FPS} fps, {ASPECT}.
```

## Per-shot suffix
`Shot {N}: {camera}, {characters + expressions}, {action}, {location + time}. Same characters as reference sheet {CHAR-IDs}. STYLE LOCK S02.`
