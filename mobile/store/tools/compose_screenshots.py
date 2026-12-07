"""Turns the raw simulator captures in store/screenshots/raw-6.9 into captioned
App Store screenshots: 1320x2868 in store/screenshots/ios-6.9 and 1206x2622 in
store/screenshots/ios-6.3 (the size the default upload slot accepts).
Run from mobile/: python3 store/tools/compose_screenshots.py"""
from PIL import Image, ImageDraw, ImageFont

W, H = 1320, 2868
TEAL = (11, 122, 132)
PAPER = (242, 245, 246)
INK = (16, 25, 28)
MUTED = (91, 107, 112)
WHITE = (255, 255, 255)
FONTS = 'node_modules/@expo-google-fonts/inter/'
SEMIBOLD = FONTS + '600SemiBold/Inter_600SemiBold.ttf'
REGULAR = FONTS + '400Regular/Inter_400Regular.ttf'

SHOTS = [
    ('01-vehicles', 'Park in one tap', 'Your last zone and car are remembered.', TEAL),
    ('02-provider', 'Both Skopje operators', 'City parking and POC, one flow.', PAPER),
    ('03-zones', 'Zones coloured like the signs', 'Every city zone on one screen.', PAPER),
    ('04-zone-selected', 'See the SMS before you send', 'Nothing is sent without you.', PAPER),
    ('05-active', 'Know how long you’ve stood', 'Hourly reminders, stop with one tap.', TEAL),
    ('06-settings', 'Reminded when you walk away', 'Location trigger. No account, no tracking.', PAPER),
]


def wrap(draw, text, font, max_width):
    words, lines, line = text.split(), [], ''
    for w in words:
        trial = (line + ' ' + w).strip()
        if draw.textlength(trial, font=font) <= max_width:
            line = trial
        else:
            lines.append(line)
            line = w
    lines.append(line)
    return lines


def rounded_mask(size, radius):
    S = 4
    m = Image.new('L', (size[0] * S, size[1] * S), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, size[0] * S - 1, size[1] * S - 1], radius=radius * S, fill=255)
    return m.resize(size, Image.LANCZOS)


def compose(name, title, subtitle, bg):
    dark = bg == TEAL
    im = Image.new('RGB', (W, H), bg)
    d = ImageDraw.Draw(im)
    title_font = ImageFont.truetype(SEMIBOLD, 96)
    sub_font = ImageFont.truetype(REGULAR, 46)
    y = 200
    for line in wrap(d, title, title_font, W - 200):
        d.text((100, y), line, font=title_font, fill=WHITE if dark else INK)
        y += 112
    y += 16
    for line in wrap(d, subtitle, sub_font, W - 200):
        d.text((100, y), line, font=sub_font, fill=(220, 236, 238) if dark else MUTED)
        y += 60

    # The phone: screenshot scaled down, rounded like the device, with an ink bezel.
    shot = Image.open(f'store/screenshots/raw-6.9/{name}.png').convert('RGB')
    scale = 0.82
    sw, sh = int(W * scale), int(H * scale)
    shot = shot.resize((sw, sh), Image.LANCZOS)
    bezel = 22
    radius = 150
    top = max(y + 90, 640)
    left = (W - sw) // 2
    frame = Image.new('RGB', (sw + 2 * bezel, sh + 2 * bezel), INK)
    frame_mask = rounded_mask(frame.size, radius + bezel)
    shot_mask = rounded_mask(shot.size, radius)
    im.paste(frame, (left - bezel, top - bezel), frame_mask)
    im.paste(shot, (left, top), shot_mask)
    im.save(f'store/screenshots/ios-6.9/{name}.png')
    # App Store Connect's "iPhone with Dynamic Island (medium display)" slot wants
    # the 6.3" size; the 6.9" one goes through Media Manager. Same picture, scaled.
    im.resize((1206, 2622), Image.LANCZOS).save(f'store/screenshots/ios-6.3/{name}.png')


for args in SHOTS:
    compose(*args)
print('screenshots written')
