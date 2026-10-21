# -*- coding: utf-8 -*-
"""Генерация иконок расширения и материалов для Chrome Web Store.

Запуск:  python extension/tools/make_assets.py
Результат: extension/icons/icon{16,32,48,128}.png, extension/icon.png,
           store/promo-440x280.png (обязательная плитка),
           store/marquee-1400x560.png (большое изображение, необязательное)
Шрифт: Segoe UI Bold (есть в Windows).
"""
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
EXT = os.path.dirname(HERE)
ROOT = os.path.dirname(EXT)
ICONS_DIR = os.path.join(EXT, "icons")
STORE_DIR = os.path.join(ROOT, "store")

BRAND = (37, 99, 235)         # #2563EB — синий расширения
BRAND_DARK = (30, 64, 175)    # #1E40AF (мелкой иконке нужен умеренный контраст)
WHITE = (255, 255, 255)
FONT_BOLD = r"C:\Windows\Fonts\segoeuib.ttf"
FONT_REGULAR = r"C:\Windows\Fonts\segoeui.ttf"


def rounded_mask(size: int, radius_ratio: float = 0.22) -> Image.Image:
    mask = Image.new("L", (size * 4, size * 4), 0)
    d = ImageDraw.Draw(mask)
    d.rounded_rectangle(
        (0, 0, size * 4 - 1, size * 4 - 1), radius=int(size * 4 * radius_ratio), fill=255
    )
    return mask.resize((size, size), Image.LANCZOS)


def gradient(size: int) -> Image.Image:
    """Вертикальный градиент BRAND → BRAND_DARK."""
    img = Image.new("RGB", (1, size))
    for y in range(size):
        t = y / max(1, size - 1)
        img.putpixel(
            (0, y),
            tuple(round(BRAND[i] + (BRAND_DARK[i] - BRAND[i]) * t) for i in range(3)),
        )
    return img.resize((size, size), Image.BILINEAR)


def draw_glyph(draw: ImageDraw.ImageDraw, size: int) -> None:
    """Белая монограмма «H» с поперечной перекладиной чуть выше центра."""
    font = ImageFont.truetype(FONT_BOLD, int(size * 0.72))
    box = draw.textbbox((0, 0), "H", font=font)
    w, h = box[2] - box[0], box[3] - box[1]
    x = (size - w) / 2 - box[0]
    y = (size - h) / 2 - box[1]
    draw.text((x, y), "H", font=font, fill=WHITE)
    # Акцентная точка — читается как «очеловеченная» искра и оживляет квадрат.
    r = max(1, int(size * 0.075))
    cx, cy = int(size * 0.775), int(size * 0.255)
    draw.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(255, 255, 255, 235))


def make_icon(size: int, radius_ratio: float = 0.22) -> Image.Image:
    base = gradient(size).convert("RGBA")
    base.putalpha(rounded_mask(size, radius_ratio))
    draw = ImageDraw.Draw(base)
    draw_glyph(draw, size)
    return base


def make_promo_440x280() -> Image.Image:
    W, H = 440, 280
    img = gradient(H).resize((W, H), Image.BILINEAR).convert("RGBA")
    # Лёгкое затемнение книзу для контраста подписей. Затемняем RGB напрямую:
    # ImageDraw по RGBA-картинке ПЕРЕЗАПИСЫВАЕТ альфу, а не смешивает слои.
    px = img.load()
    for y in range(H):
        factor = 1.0 - 0.22 * (y / H) ** 2
        for x in range(W):
            r, g, b, a = px[x, y]
            px[x, y] = (int(r * factor), int(g * factor), int(b * factor), a)

    draw = ImageDraw.Draw(img)
    icon = make_icon(96, radius_ratio=0.24)
    img.alpha_composite(icon, (36, 52))

    f_title = ImageFont.truetype(FONT_BOLD, 42)
    f_sub = ImageFont.truetype(FONT_REGULAR, 17)
    f_tag = ImageFont.truetype(FONT_REGULAR, 14)

    draw.text((36, 168), "HomoText", font=f_title, fill=WHITE)
    draw.text((36, 222), "AI-текст → живой человеческий", font=f_sub,
              fill=(235, 228, 255))
    draw.text((36, 247), "Одно нажатие в Chrome", font=f_tag, fill=(205, 190, 245))
    return img


def make_marquee_1400x560() -> Image.Image:
    """Очень большое рекламное изображение для карусели магазина.

    Требование Chrome Web Store: ровно 1400×560, JPEG или 24-битный PNG **без
    альфа-канала**. Поэтому результат конвертируется в RGB: альфа-канал в этом
    слоте недопустим (проверяется на загрузке).
    """
    W, H = 1400, 560
    img = gradient(H).resize((W, H), Image.BILINEAR).convert("RGBA")

    # Затемнение к правому нижнему углу: попап светлый, на ровном фоне он «висит».
    px = img.load()
    for y in range(H):
        fy = 1.0 - 0.18 * (y / H) ** 2
        for x in range(W):
            fx = 1.0 - 0.14 * (x / W) ** 1.5
            r, g, b, a = px[x, y]
            k = fx * fy
            px[x, y] = (int(r * k), int(g * k), int(b * k), a)

    draw = ImageDraw.Draw(img)
    icon = make_icon(112, radius_ratio=0.24)
    img.paste(icon, (72, 92), icon)

    f_title = ImageFont.truetype(FONT_BOLD, 66)
    f_sub = ImageFont.truetype(FONT_REGULAR, 30)
    f_tag = ImageFont.truetype(FONT_REGULAR, 22)

    draw.text((72, 232), "HomoText", font=f_title, fill=WHITE)
    draw.text((72, 326), "AI-текст → живой человеческий", font=f_sub,
              fill=(235, 228, 255))
    draw.text((72, 378), "Убирает штампы ChatGPT за один клик", font=f_tag,
              fill=(205, 190, 245))
    draw.text((72, 410), "homotext.ru", font=f_tag, fill=(205, 190, 245))

    # Скриншот попапа справа — настоящий popup.html, снятый make_screenshots.mjs.
    src = os.path.join(STORE_DIR, "raw", "popup-result.png")
    if os.path.isfile(src):
        popup = Image.open(src).convert("RGBA")
        target_h = 468
        pw = round(popup.width * target_h / popup.height)
        popup = popup.resize((pw, target_h), Image.LANCZOS)
        mask = Image.new("L", (pw * 2, target_h * 2), 0)
        ImageDraw.Draw(mask).rounded_rectangle(
            (0, 0, pw * 2 - 1, target_h * 2 - 1), radius=int(target_h * 2 * 0.06), fill=255
        )
        popup.putalpha(mask.resize((pw, target_h), Image.LANCZOS))

        x, y = W - pw - 96, (H - target_h) // 2
        shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(shadow).rounded_rectangle(
            (x + 8, y + 18, x + pw + 8, y + target_h + 18),
            radius=30, fill=(0, 0, 0, 95),
        )
        img = Image.alpha_composite(
            img, shadow.filter(ImageFilter.GaussianBlur(20))
        )
        img.paste(popup, (x, y), popup)

    return img.convert("RGB")


def main() -> None:
    os.makedirs(ICONS_DIR, exist_ok=True)
    os.makedirs(STORE_DIR, exist_ok=True)

    for size in (16, 32, 48, 128):
        # У мелких размеров чуть больше скругление — иначе углы «съедают» глиф.
        ratio = 0.24 if size <= 32 else 0.22
        icon = make_icon(size, ratio)
        icon.save(os.path.join(ICONS_DIR, f"icon{size}.png"))
        print(f"icons/icon{size}.png")

    # В тулбаре Chrome берёт icon.png рядом с манифестом (историческая ссылка).
    make_icon(128).save(os.path.join(EXT, "icon.png"))
    print("icon.png (128)")

    promo = make_promo_440x280()
    promo.save(os.path.join(STORE_DIR, "promo-440x280.png"))
    print("store/promo-440x280.png")

    marquee = make_marquee_1400x560()
    marquee.save(os.path.join(STORE_DIR, "marquee-1400x560.png"))
    print("store/marquee-1400x560.png")


if __name__ == "__main__":
    main()
