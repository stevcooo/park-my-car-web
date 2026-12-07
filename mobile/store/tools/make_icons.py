"""Draws the app icon family from the design tokens: a white registration
plate with a bold P on the brand teal. Run from mobile/: python3 store/tools/make_icons.py"""
from PIL import Image, ImageDraw, ImageFont

TEAL = (11, 122, 132)
INK = (16, 25, 28)
WHITE = (255, 255, 255)
FONT = 'node_modules/@expo-google-fonts/inter/800ExtraBold/Inter_800ExtraBold.ttf'
S = 4  # supersample for smooth edges


def plate(size, scale=1.0, plate_fill=WHITE, text_fill=INK, border=None, bg=None):
    """A plate-with-P of the given canvas size; scale shrinks the plate inside it."""
    big = size * S
    im = Image.new('RGBA', (big, big), bg + (255,) if bg else (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    w, h = 0.72 * big * scale, 0.44 * big * scale
    x0, y0 = (big - w) / 2, (big - h) / 2
    r = 0.075 * big * scale
    d.rounded_rectangle([x0, y0, x0 + w, y0 + h], radius=r, fill=plate_fill,
                        outline=border, width=int(0.03 * big * scale) if border else 0)
    font = ImageFont.truetype(FONT, int(0.36 * big * scale))
    bbox = d.textbbox((0, 0), 'P', font=font, anchor='ls')
    tw = bbox[2] - bbox[0]
    th = -bbox[1]  # cap height above the baseline
    cx, cy = big / 2, big / 2
    d.text((cx - tw / 2 - bbox[0], cy + th / 2), 'P', font=font, fill=text_fill, anchor='ls')
    return im.resize((size, size), Image.LANCZOS)


# iOS / default icon: full-bleed teal, no transparency.
plate(1024, bg=TEAL).convert('RGB').save('assets/icon.png')

# Android adaptive: the plate must sit inside the central 66 % safe zone.
plate(1024, scale=0.78).save('assets/android-icon-foreground.png')
Image.new('RGB', (1024, 1024), TEAL).save('assets/android-icon-background.png')
# Monochrome: a single-colour alpha mask, so the P is cut out of the plate.
mono = plate(1024, scale=0.78, plate_fill=WHITE, text_fill=(0, 0, 0, 0))
Image.alpha_composite(Image.new('RGBA', mono.size, (0, 0, 0, 0)), mono).save('assets/android-icon-monochrome.png')

# Web favicons for Expo web and the Vite site.
plate(48, bg=TEAL).convert('RGB').save('assets/favicon.png')
for size, path in [(192, '../public/logo192.png'), (512, '../public/logo512.png')]:
    plate(size, bg=TEAL).convert('RGB').save(path)
plate(64, bg=TEAL).convert('RGB').save('../public/favicon.ico', sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])
print('icons written')
