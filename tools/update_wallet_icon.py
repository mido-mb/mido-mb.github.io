import glob, os, re
from PIL import Image, ImageDraw

# Process chosen icon: crop white margin, navy corners, 512px webp
srcs = [p for p in glob.glob('assets/media-generation-mido-wallet-icon*.webp')]
if srcs:
    src = srcs[0]
    im = Image.open(src).convert('RGB')
    mask = im.convert('L').point(lambda p: 255 if p < 240 else 0)
    crop = im.crop(mask.getbbox())
    side = max(crop.size)
    sq = Image.new('RGB', (side, side), (255, 255, 255))
    sq.paste(crop, ((side - crop.size[0]) // 2, (side - crop.size[1]) // 2))
    px = [sq.getpixel((x, 4)) for x in range(side // 3, 2 * side // 3, 10)]
    bg = tuple(sorted(c[i] for c in px)[len(px) // 2] for i in range(3))
    corner = side // 4
    pix = sq.load()
    for y in range(side):
        for x in range(side):
            if (x < corner or x >= side - corner) and (y < corner or y >= side - corner):
                r, g, b = pix[x, y]
                if r > 200 and g > 200 and b > 200:
                    pix[x, y] = bg
    S = 512
    base = Image.new('RGB', (S, S), bg)
    art = sq.resize((S, S), Image.LANCZOS)
    m = Image.new('L', (S, S), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, S - 1, S - 1], radius=int(S * 0.20), fill=255)
    base.paste(art, (0, 0), m)
    base.save('assets/mido-wallet-icon.webp', quality=90)
    os.remove(src)
    print('icon saved, bg', bg)

def patch(path, pairs):
    t = open(path, encoding='utf-8').read()
    orig = t
    for a, b in pairs:
        t = t.replace(a, b)
    if t != orig:
        open(path, 'w', encoding='utf-8').write(t)
        print('patched', path)
    return t

# Home card: coin emoji -> icon image, version + download link
patch('index.html', [
    ('<div class="app-icon">🪙</div>', '<div class="app-icon"><img src="assets/mido-wallet-icon.webp" alt="MIDO Wallet icon" width="64" height="64" loading="lazy"></div>'),
    ('v1.0.1', 'v1.0.2'),
])
# Details page: M coin -> icon image, version + download link, og image
patch('apps/mido-wallet.html', [
    ('<div class="coin">M</div>', '<div class="coin"><img src="../assets/mido-wallet-icon.webp" alt="MIDO Wallet icon" width="96" height="96" style="width:96px;height:96px;border-radius:28px;object-fit:cover;display:block"></div>'),
    ('https://mido-mb.github.io/logo.webp" property="og:image"', 'https://mido-mb.github.io/assets/mido-wallet-icon.webp" property="og:image"'),
    ('property="og:image" content="https://mido-mb.github.io/logo.webp"', 'property="og:image" content="https://mido-mb.github.io/assets/mido-wallet-icon.webp"'),
    ('v1.0.1', 'v1.0.2'),
    ('"softwareVersion":"1.0.1"', '"softwareVersion":"1.0.2"'),
])
# CSS for card icon image
css_path = 'assets/style.css'
css = open(css_path, encoding='utf-8').read()
if '.app-icon img' not in css:
    css += '\n.app-icon img{width:64px;height:64px;border-radius:19px;object-fit:cover;display:block}\n'
    open(css_path, 'w', encoding='utf-8').write(css)
    print('css patched')
print('done')
