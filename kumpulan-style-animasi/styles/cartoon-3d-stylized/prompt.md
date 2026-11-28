# S01 — Master Prompt

Ganti bagian `{…}`. Jangan menghapus blok STYLE LOCK. Prompt dalam Bahasa Inggris agar kompatibel dengan generator gambar/video.

## Master prompt (gambar)
```
{SUBJECT AND ACTION}, {SETTING}.

STYLE LOCK — "Cartoon 3D Stylized" (S01):
flat 2D vector cartoon characters composited over a soft, hazy, stylized 3D-rendered background.
Characters: chunky chibi-adult proportions about 2.5 heads tall, large round slightly wide heads,
small solid black oval dot eyes without highlights, short thick eyebrow strokes, tiny curved nose,
single short line mouth, half-circle ears, almost no neck, thick tube arms with round mitten hands,
short legs, simple rounded clothing with 1–3 details.
Line: uniform thick warm near-black outline (#2A211C) with round caps on every character and foreground prop,
thinner inner lines for folds.
Shading: flat fills with exactly one darker cel-shade tone per material, hard clean edges, no gradients on characters,
no specular shine, no texture on characters.
Color: muted earthy pastel palette — warm brown skin, straw yellow, dusty blue-grey, cream, olive and rice-paddy greens,
hazy beige sky; one strong accent color only (e.g. red valve or yellow folder).
Lighting: soft diffuse overcast daylight, low global contrast, warm atmospheric haze, no dramatic shadows,
at most a faint contact shadow.
Environment: background has no outlines, strong depth-of-field blur and atmospheric fade
(sky gradient, faint distant hills, rice field terraces), while the foreground stage, characters and props stay razor sharp.
Composition: eye-level {SHOT TYPE: medium-wide full-body / medium close-up / wide establishing} shot,
characters standing on a light grey foreground platform, clear silhouettes, explainer-video staging,
{ASPECT: 9:16 vertical | 16:9 horizontal}.
Consistency: keep each character's face shape, proportions, skin tone, hair, outfit colors and accessories identical across all shots.
```

## Contoh terisi (rekonstruksi referensi)
```
An elderly rice farmer in a wide conical straw hat, blue-grey long-sleeve shirt and blue checkered sarong,
standing with hands on hips and a stern face, beside a young government clerk with neat black side-parted hair,
cream short-sleeve button shirt, dark green trousers and a yellow folder, looking bored with half-closed eyes;
between them a red water valve wheel on a concrete block; Southeast Asian rice terraces behind.
[+ STYLE LOCK S01, medium-wide full-body, 16:9]
```

## Prompt video / animasi (generator image-to-video)
```
Animate this frame in the exact same "Cartoon 3D Stylized" style: subtle idle breathing bob, natural blinks,
small eyebrow and mouth acting, {ACTION}. Slow cinematic {pan/push-in} with gentle parallax between the sharp foreground
and the blurred background. Keep outlines, flat cel shading, colors and character designs perfectly stable,
no morphing, no flicker. {DURATION} seconds, {FPS} fps, {ASPECT}.
```

## Per-shot suffix (dipakai di storyboard)
`Shot {N}: {camera}, {characters + expressions}, {action}, {background}. Same characters as reference sheet {CHAR-IDs}. STYLE LOCK S01.`
