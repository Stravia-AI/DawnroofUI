"""检查静态 OKLCH 字面量与两种表面上的 WCAG 对比度（仅需 Python 标准库）。"""
from math import cos, radians, sin
from pathlib import Path
import re

CSS = (Path(__file__).resolve().parents[1] / 'tokens/tokens.css').read_text()


def linear_rgb(value):
    # CSS Color 4：OKLCH → OKLab → linear sRGB；不裁剪，以便发现越界。
    if value == '#ffffff':
        return (1, 1, 1)
    light, chroma, hue = map(float, value[6:-1].split())
    a, b = chroma * cos(radians(hue)), chroma * sin(radians(hue))
    long = (light + 0.3963377774*a + 0.2158037573*b)**3
    medium = (light - 0.1055613458*a - 0.0638541728*b)**3
    short = (light - 0.0894841775*a - 1.2914855480*b)**3
    return (
        4.0767416621*long - 3.3077115913*medium + 0.2309699292*short,
        -1.2684380046*long + 2.6097574011*medium - 0.3413193965*short,
        -0.0041960863*long - 0.7034186147*medium + 1.7076147010*short,
    )


def contrast(a, b):
    def luminance(value):
        r, g, b = linear_rgb(value)
        return 0.2126*r + 0.7152*g + 0.0722*b
    low, high = sorted((luminance(a), luminance(b)))
    return (high + 0.05) / (low + 0.05)


colors = re.findall(r'oklch\([^)]*\)', CSS)
errors = []
for color in colors:
    if not all(0 <= channel <= 1 for channel in linear_rgb(color)):
        errors.append(f'{color} gamut=False {linear_rgb(color)}')
print(f'{len(colors)} OKLCH, gamut={not errors}, out-of-gamut={len(errors)}')


def block(selector):
    body = CSS.split('  ' + selector + ' {', 1)[1].split('}', 1)[0]
    return dict(re.findall(r'--([\w-]+): ([^;]+);', body))


for mode in [':root', ':root.dark']:
    states = block(mode)
    brands = re.findall(re.escape(mode) + r"\[data-palette='\w+'\] \{\s*--brand: ([^;]+);", CSS)
    if len(brands) != 9:
        errors.append(f'{mode}: expected 9 palettes, got {len(brands)}')
    for surface in ['slate', 'mineral']:
        tokens = block(f"{mode}[data-surface='{surface}']")
        cases = {'foreground': (7, [tokens['foreground']]),
                 'muted': (4.5, [tokens['muted-foreground']]),
                 'brand': (4.5, brands),
                 'semantic': (4.5, [states[k] for k in ['success', 'warning', 'destructive', 'peak']])}
        ratios = {'CTA': (7, contrast(tokens['cta'], tokens['cta-foreground']))}
        for name, (target, values) in cases.items():
            ratios[name] = (target, min(contrast(value, tokens[bg]) for value in values
                                        for bg in ['background', 'card', 'popover']))
        print(mode, surface, *(f'{name}={ratio:.2f}' for name, (_, ratio) in ratios.items()))
        for name, (target, ratio) in ratios.items():
            if ratio < target:
                errors.append(f'{mode} {surface} {name} {ratio:.3f} < {target}')
if errors or not colors:
    raise SystemExit('\n'.join(errors) or 'No colors')
