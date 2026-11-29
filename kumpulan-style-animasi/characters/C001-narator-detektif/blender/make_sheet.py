"""Susun character reference sheet (turnaround + ekspresi + pose) dari render v2.2.

    python make_sheet.py <folder_render> <output.png>
"""
import sys

from PIL import Image, ImageDraw, ImageFont

src, out = sys.argv[1], sys.argv[2]
BG, INK, SUB = (236, 233, 228), (40, 32, 28), (110, 31, 43)


def font(size, bold=False):
    for name in (('arialbd.ttf' if bold else 'arial.ttf'), 'DejaVuSans.ttf'):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            continue
    return ImageFont.load_default()


def tile(name, box, w):
    im = Image.open(f'{src}/{name}').convert('RGB').crop(box)
    return im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)


W = 2400
sheet = Image.new('RGB', (W, 2460), BG)
d = ImageDraw.Draw(sheet)
d.text((60, 40), 'C001 — Narator Detektif', fill=INK, font=font(64, True))
d.text((60, 120), 'Style S04 Chibi 3D Clay Render · Blender EEVEE · master v2.2 · desain terkunci',
       fill=SUB, font=font(34))

views = [('turnaround_depan.png', 'DEPAN'), ('turnaround_tiga_perempat.png', '3/4'),
         ('turnaround_samping.png', 'SAMPING'), ('turnaround_belakang.png', 'BELAKANG')]
x, y = 60, 200
for f, label in views:
    t = tile(f, (60, 120, 1020, 1760), 540)
    sheet.paste(t, (x, y))
    d.text((x + 10, y + t.height + 10), label, fill=INK, font=font(34, True))
    x += 570
y += 922 + 70

exprs = ['normal', 'kaget', 'curiga', 'senang', 'ngantuk']
x = 60
for e in exprs:
    t = tile(f'face_{e}.png', (90, 120, 990, 1180), 440)
    sheet.paste(t, (x, y))
    d.text((x + 10, y + t.height + 8), e.upper(), fill=INK, font=font(30, True))
    x += 458
y += 518 + 66

poses = ['angkat_tangan', 'berpikir', 'garuk_kepala', 'menunjuk', 'buka_catatan']
x = 60
for p in poses:
    t = tile(f'pose_{p}.png', (140, 380, 1000, 1560), 440)
    t = t.crop((0, 0, t.width, min(t.height, 600)))
    sheet.paste(t, (x, y))
    d.text((x + 10, y + t.height + 8), p.replace('_', ' ').upper(), fill=INK, font=font(28, True))
    x += 458
sheet = sheet.crop((0, 0, W, y + 600 + 60))
sheet.save(out, quality=90)
print('ok', sheet.size)
