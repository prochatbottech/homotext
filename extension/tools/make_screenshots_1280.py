# -*- coding: utf-8 -*-
"""Сборка скриншотов 1280x800 для листинга Chrome Web Store.

Берёт «сырые» снимки попапа из store/raw/ и раскладывает их на брендированном
холсте с подписью. Запуск после make_screenshots.mjs:

    node extension/tools/make_screenshots.mjs
    python extension/tools/make_screenshots_1280.py
"""
import os
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
EXT = os.path.dirname(HERE)
ROOT = os.path.dirname(EXT)
RAW = os.path.join(ROOT, "store", "raw")
STORE = os.path.join(ROOT, "store")

W, H = 1280, 800
BRAND = (37, 99, 235)         # #2563EB — синий расширения
BRAND_DARK = (23, 37, 84)     # #172554 (большому холсту нужен сильный контраст)
FONT_BOLD = r"C:\Windows\Fonts\segoeuib.ttf"
FONT_REGULAR = r"C:\Windows\Fonts\segoeui.ttf"

SLIDES = [
    (
        "popup-result",
        "screenshot-1-humanize-1280x800.png",
        "Живой текст за секунду",
        "Убирает AI-штампы, канцелярит и рубленый ритм,\nсохраняя смысл и язык оригинала.",
    ),
    (
        "popup-auth",
        "screenshot-2-login-1280x800.png",
        "Вход в один клик",
        "Email, пароль или Telegram. Аккаунт общий с сайтом\nhomotext.ru — токены и баланс синхронизированы.",
    ),
    (
        "popup-main",
        "screenshot-3-workflow-1280x800.png",
        "Вставь текст и нажми",
        "Расширение работает прямо из панели Chrome:\nбез переключения вкладок и копирования туда-сюда.",
    ),
    (
        "popup-result-dark",
        "screenshot-4-dark-1280x800.png",
        "Тёмная тема",
        "Расширение подстраивается под оформление браузера —\nглаза не устают в тёмном режиме.",
    ),
]


def _fit(draw: ImageDraw.ImageDraw, text: str, font_path: str, start: int, max_width: int) -> ImageFont.FreeTypeFont:
    """Подобрать максимальный размер шрифта, при котором строка влезает в колонку."""
    size = start
    while size > 18:
        font = ImageFont.truetype(font_path, size)
        if draw.textlength(text, font=font) <= max_width:
            return font
        size -= 2
    return ImageFont.truetype(font_path, size)


def background() -> Image.Image:
    """Вертикальный градиент + мягкое световое пятно слева сверху."""
    bg = Image.new("RGB", (1, H))
    for y in range(H):
        t = y / (H - 1)
        bg.putpixel((0, y), tuple(round(BRAND[i] + (BRAND_DARK[i] - BRAND[i]) * t) for i in range(3)))
    bg = bg.resize((W, H), Image.BILINEAR)

    glow = Image.new("L", (W, H), 0)
    ImageDraw.Draw(glow).ellipse((-300, -380, 700, 420), fill=90)
    glow = glow.filter(ImageFilter.GaussianBlur(160))
    bg = Image.composite(Image.new("RGB", (W, H), (255, 255, 255)), bg, glow.point(lambda v: v // 3))
    return bg.convert("RGBA")


def rounded(img: Image.Image, radius: int) -> Image.Image:
    mask = Image.new("L", (img.width * 2, img.height * 2), 0)
    ImageDraw.Draw(mask).rounded_rectangle(
        (0, 0, img.width * 2 - 1, img.height * 2 - 1), radius=radius * 2, fill=255
    )
    mask = mask.resize(img.size, Image.LANCZOS)
    out = img.convert("RGBA").copy()
    out.putalpha(mask)
    return out


def drop_shadow(size: tuple[int, int], radius: int) -> Image.Image:
    w, h = size
    pad = 60
    sh = Image.new("RGBA", (w + pad * 2, h + pad * 2), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle(
        (pad, pad + 10, pad + w, pad + h + 10), radius=radius, fill=(24, 8, 48, 150)
    )
    return sh.filter(ImageFilter.GaussianBlur(28))


def main() -> None:
    if not os.path.isdir(RAW):
        raise SystemExit(
            f"Нет папки {RAW}. Сначала выполните:\n  node extension/tools/make_screenshots.mjs"
        )

    f_body_base = ImageFont.truetype(FONT_REGULAR, 24)
    f_footer = ImageFont.truetype(FONT_REGULAR, 20)

    for src, dst, title, body in SLIDES:
        src_path = os.path.join(RAW, f"{src}.png")
        if not os.path.isfile(src_path):
            print(f"пропуск (нет файла): {src_path}")
            continue

        canvas = background()

        popup = Image.open(src_path).convert("RGBA")
        ph = 640
        pw = round(popup.width * ph / popup.height)
        popup = popup.resize((pw, ph), Image.LANCZOS)
        popup = rounded(popup, 16)

        px, py = W - pw - 110, (H - ph) // 2
        shadow = drop_shadow((pw, ph), 16)
        canvas.alpha_composite(shadow, (px - 60, py - 70))
        canvas.alpha_composite(popup, (px, py))

        draw = ImageDraw.Draw(canvas)
        tx = 96
        # Колонка текста не должна заезжать под попап.
        column = px - 70 - tx
        f_title = _fit(draw, title, FONT_BOLD, 54, column)
        body_width = max(
            draw.textlength(line, font=f_body_base) for line in body.split("\n")
        )
        f_body = f_body_base
        if body_width > column:
            f_body = _fit(draw, max(body.split("\n"), key=len), FONT_REGULAR, 24, column)

        draw.text((tx, 246), title, font=f_title, fill=(255, 255, 255))
        draw.multiline_text((tx, 336), body, font=f_body, fill=(226, 214, 255), spacing=12)

        # Плашка продукта внизу под текстом.
        draw.text((tx, 480), "homotext.ru", font=f_footer, fill=(196, 178, 246))
        draw.text((tx, 512), "HomoText — AI Text Humanizer", font=f_footer, fill=(163, 142, 224))

        out_path = os.path.join(STORE, dst)
        canvas.convert("RGB").save(out_path, "PNG")
        print(dst)

    # Маленькая плитка 440x280 уже сделана в make_assets.py
    print("готово")


if __name__ == "__main__":
    main()
