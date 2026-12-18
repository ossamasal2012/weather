from pathlib import Path
import math
import random

from PIL import Image, ImageDraw, ImageFilter


WIDTH, HEIGHT = 1440, 3200
WORK_WIDTH, WORK_HEIGHT = 720, 1600

CONDITIONS = [
    ("clear", "Clear"),
    ("mostly_clear", "Mostly Clear"),
    ("partly_cloudy", "Partly Cloudy"),
    ("overcast", "Overcast"),
    ("fog", "Fog"),
    ("drizzle", "Drizzle"),
    ("rain", "Rain"),
    ("freezing_rain", "Freezing Rain"),
    ("snow", "Snow"),
    ("rain_showers", "Rain Showers"),
    ("snow_showers", "Snow Showers"),
    ("thunderstorm", "Thunderstorm"),
    ("thunderstorm_hail", "Thunderstorm with Hail"),
]
TIMES = ["dawn", "day", "sunset", "night"]

PALETTES = {
    "clear": {
        "dawn": ((70, 94, 156), (178, 137, 174), (255, 192, 135)),
        "day": ((68, 171, 233), (36, 128, 204), (18, 82, 155)),
        "sunset": ((78, 69, 137), (190, 96, 145), (255, 139, 92)),
        "night": ((10, 21, 58), (5, 12, 36), (2, 5, 18)),
    },
    "mostly_clear": {
        "dawn": ((82, 112, 183), (187, 151, 183), (255, 201, 145)),
        "day": ((78, 176, 226), (55, 143, 207), (28, 101, 174)),
        "sunset": ((62, 75, 144), (180, 103, 153), (248, 148, 96)),
        "night": ((14, 27, 67), (8, 18, 48), (3, 8, 25)),
    },
    "partly_cloudy": {
        "dawn": ((93, 105, 159), (188, 147, 173), (238, 183, 139)),
        "day": ((91, 166, 210), (102, 145, 176), (72, 111, 145)),
        "sunset": ((70, 76, 127), (172, 111, 143), (224, 146, 104)),
        "night": ((21, 34, 73), (14, 25, 55), (7, 13, 31)),
    },
    "overcast": {
        "dawn": ((111, 119, 139), (156, 139, 151), (195, 160, 139)),
        "day": ((151, 163, 172), (112, 128, 140), (78, 92, 103)),
        "sunset": ((89, 91, 112), (138, 110, 125), (174, 126, 101)),
        "night": ((38, 47, 61), (24, 31, 42), (11, 15, 22)),
    },
    "fog": {
        "dawn": ((170, 175, 184), (194, 174, 174), (218, 189, 164)),
        "day": ((198, 205, 209), (163, 177, 184), (137, 153, 162)),
        "sunset": ((151, 151, 165), (174, 139, 151), (191, 151, 125)),
        "night": ((58, 65, 72), (42, 47, 53), (24, 28, 33)),
    },
    "drizzle": {
        "dawn": ((104, 119, 151), (147, 126, 145), (187, 151, 130)),
        "day": ((125, 149, 166), (92, 119, 138), (67, 89, 108)),
        "sunset": ((77, 86, 119), (132, 104, 130), (161, 119, 105)),
        "night": ((28, 39, 54), (18, 27, 39), (8, 13, 20)),
    },
    "rain": {
        "dawn": ((83, 99, 132), (132, 104, 126), (159, 126, 109)),
        "day": ((94, 114, 132), (70, 91, 108), (45, 62, 76)),
        "sunset": ((63, 70, 106), (104, 79, 113), (128, 95, 85)),
        "night": ((20, 29, 43), (12, 19, 29), (5, 8, 13)),
    },
    "freezing_rain": {
        "dawn": ((128, 154, 186), (167, 145, 164), (201, 174, 151)),
        "day": ((150, 183, 205), (112, 147, 167), (76, 104, 121)),
        "sunset": ((93, 112, 143), (143, 116, 146), (161, 131, 111)),
        "night": ((24, 38, 54), (16, 29, 42), (7, 13, 20)),
    },
    "snow": {
        "dawn": ((153, 174, 202), (202, 174, 190), (224, 194, 165)),
        "day": ((218, 229, 235), (183, 204, 218), (145, 169, 188)),
        "sunset": ((132, 145, 181), (183, 143, 169), (203, 161, 139)),
        "night": ((25, 36, 64), (17, 26, 48), (8, 13, 30)),
    },
    "rain_showers": {
        "dawn": ((94, 126, 178), (174, 144, 165), (226, 180, 140)),
        "day": ((110, 156, 194), (92, 124, 157), (65, 91, 119)),
        "sunset": ((70, 78, 138), (151, 105, 139), (208, 129, 91)),
        "night": ((20, 33, 70), (12, 22, 50), (6, 10, 25)),
    },
    "snow_showers": {
        "dawn": ((155, 177, 208), (194, 169, 188), (222, 193, 166)),
        "day": ((196, 213, 224), (159, 184, 202), (123, 148, 169)),
        "sunset": ((128, 145, 180), (178, 139, 166), (196, 151, 129)),
        "night": ((27, 38, 73), (18, 27, 53), (8, 13, 31)),
    },
    "thunderstorm": {
        "dawn": ((70, 74, 103), (99, 76, 108), (122, 91, 86)),
        "day": ((78, 88, 103), (57, 66, 79), (34, 42, 52)),
        "sunset": ((57, 61, 91), (82, 67, 91), (98, 76, 70)),
        "night": ((19, 22, 32), (10, 13, 21), (3, 5, 9)),
    },
    "thunderstorm_hail": {
        "dawn": ((65, 69, 103), (92, 70, 105), (112, 83, 82)),
        "day": ((69, 72, 88), (50, 51, 65), (27, 29, 38)),
        "sunset": ((52, 56, 86), (78, 61, 86), (89, 69, 64)),
        "night": ((16, 16, 25), (9, 9, 16), (2, 3, 7)),
    },
}


def mix(a, b, t):
    return tuple(int(a[i] * (1 - t) + b[i] * t) for i in range(3))


def gradient_image(colors, seed):
    rng = random.Random(seed)
    image = Image.new("RGB", (WORK_WIDTH, WORK_HEIGHT))
    px = image.load()
    stops = len(colors)
    for y in range(WORK_HEIGHT):
        t = y / (WORK_HEIGHT - 1)
        segment = min(stops - 2, int(t * (stops - 1)))
        local = (t * (stops - 1)) - segment
        c = mix(colors[segment], colors[segment + 1], local)
        horizon_lift = 14 * math.exp(-((y / WORK_HEIGHT - 0.58) ** 2) / 0.06)
        for x in range(WORK_WIDTH):
            noise = rng.randint(-2, 2)
            px[x, y] = tuple(
                max(0, min(255, int(v + noise + (horizon_lift if i == 0 else horizon_lift * 0.25))))
                for i, v in enumerate(c)
            )
    return image


def add_vignette(image):
    vignette = Image.new("RGBA", image.size)
    px = vignette.load()
    cx, cy = image.size[0] * 0.50, image.size[1] * 0.48
    max_dist = math.sqrt(cx * cx + cy * cy)
    for y in range(image.size[1]):
        for x in range(image.size[0]):
            dist = math.sqrt((x - cx) ** 2 + (y - cy) ** 2) / max_dist
            alpha = int(max(0, min(85, (dist - 0.46) * 115)))
            px[x, y] = (0, 0, 0, alpha)
    return Image.alpha_composite(image.convert("RGBA"), vignette)


def draw_clouds(image, condition, time_name, seed):
    rng = random.Random(seed)
    if condition in ("clear", "mostly_clear") and time_name in ("dawn", "day", "sunset"):
        count = 3 if condition == "clear" else 6
        base_alpha = 22
    elif condition == "partly_cloudy":
        count = 12
        base_alpha = 85
    elif condition in ("overcast", "fog", "drizzle", "rain", "freezing_rain", "snow", "rain_showers", "snow_showers"):
        count = 14 if condition != "fog" else 9
        base_alpha = 72
    else:
        count = 16
        base_alpha = 95

    cloud = Image.new("RGBA", image.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(cloud)
    for i in range(count):
        cx = rng.randint(-100, WORK_WIDTH + 100)
        cy = rng.randint(120, 780)
        if condition == "overcast" or "storm" in condition:
            cy = rng.randint(80, 520)
        scale = rng.uniform(0.65, 1.25)
        if time_name == "night":
            tint = (132, 145, 164)
        elif condition in ("snow", "snow_showers"):
            tint = (226, 232, 235)
        else:
            tint = (210, 216, 220)
        alpha = rng.randint(max(18, base_alpha - 24), min(150, base_alpha + 35))
        for j in range(rng.randint(5, 9)):
            ox = (j - 4) * 42 * scale + rng.uniform(-16, 16)
            oy = rng.uniform(-28, 20) * scale
            rx = rng.randint(48, 95) * scale
            ry = rng.randint(28, 52) * scale
            draw.ellipse((cx + ox - rx, cy + oy - ry, cx + ox + rx, cy + oy + ry),
                         fill=tint + (alpha,))
    return image if count == 0 else Image.alpha_composite(image, cloud.filter(ImageFilter.GaussianBlur(17)))


def draw_celestial(image, condition, time_name, seed):
    rng = random.Random(seed)
    if time_name in ("dawn", "day", "sunset") and condition in (
        "clear", "mostly_clear", "partly_cloudy", "rain_showers", "snow", "snow_showers"
    ):
        layer = Image.new("RGBA", image.size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(layer)
        cx = rng.randint(470, 650) if time_name != "dawn" else rng.randint(100, 300)
        cy = rng.randint(250, 430) if time_name == "day" else rng.randint(700, 980)
        radius = rng.randint(40, 58)
        for r in range(radius * 4, radius, -7):
            a = int(45 * (1 - r / (radius * 4)))
            draw.ellipse((cx-r, cy-r, cx+r, cy+r), outline=(255, 224, 155, a), width=5)
        draw.ellipse((cx-radius, cy-radius, cx+radius, cy+radius),
                     fill=(255, 245, 195, 255))
        image = Image.alpha_composite(image, layer.filter(ImageFilter.GaussianBlur(3)))
    if time_name == "night" and condition not in ("overcast", "fog", "rain", "freezing_rain",
                                                   "drizzle", "thunderstorm", "thunderstorm_hail"):
        layer = Image.new("RGBA", image.size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(layer)
        cx, cy, r = 540, 235, 48
        draw.ellipse((cx-r*2.2, cy-r*2.2, cx+r*2.2, cy+r*2.2),
                     fill=(230, 238, 255, 38))
        draw.ellipse((cx-r, cy-r, cx+r, cy+r), fill=(248, 247, 224, 255))
        draw.ellipse((cx-r*0.72, cy-r*0.72, cx+r*0.72, cy+r*0.72),
                     fill=(224, 224, 205, 90))
        image = Image.alpha_composite(image, layer)

        stars = Image.new("RGBA", image.size, (0, 0, 0, 0))
        sd = ImageDraw.Draw(stars)
        for i in range(95):
            sx = rng.randint(20, WORK_WIDTH-20)
            sy = rng.randint(30, 750)
            sr = rng.choice((1, 1, 2, 2, 3))
            a = rng.randint(150, 255)
            sd.ellipse((sx-sr, sy-sr, sx+sr, sy+sr), fill=(245, 248, 255, a))
        image = Image.alpha_composite(image, stars)
    return image


def draw_precipitation(image, condition, seed):
    rng = random.Random(seed)
    if condition in ("drizzle", "rain", "freezing_rain", "rain_showers",
                     "thunderstorm", "thunderstorm_hail"):
        count = {
            "drizzle": 220, "rain": 470, "freezing_rain": 390, "rain_showers": 330,
            "thunderstorm": 580, "thunderstorm_hail": 560,
        }[condition]
        layer = Image.new("RGBA", image.size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(layer)
        for _ in range(count):
            x = rng.randint(0, WORK_WIDTH)
            y = rng.randint(0, WORK_HEIGHT)
            length = rng.randint(10, 24)
            width = 1 if condition == "drizzle" else rng.choice((1, 1, 2))
            alpha = rng.randint(75, 175)
            draw.line((x, y, x-rng.randint(2, 6), y+length),
                      fill=(205, 224, 237, alpha), width=width)
        image = Image.alpha_composite(image, layer)
    if condition in ("snow", "snow_showers"):
        count = 430 if condition == "snow" else 300
        layer = Image.new("RGBA", image.size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(layer)
        for _ in range(count):
            x = rng.randint(0, WORK_WIDTH)
            y = rng.randint(0, WORK_HEIGHT)
            r = rng.randint(2, 7)
            alpha = rng.randint(120, 235)
            draw.ellipse((x-r, y-r, x+r, y+r), fill=(248, 251, 255, alpha))
        image = Image.alpha_composite(image, layer)
    if condition in ("thunderstorm", "thunderstorm_hail"):
        lightning = Image.new("RGBA", image.size, (0, 0, 0, 0))
        ld = ImageDraw.Draw(lightning)
        x = rng.randint(180, 620)
        points = [(x, 180)]
        for i in range(1, 9):
            points.append((points[-1][0]+rng.randint(-55, 55), 180+i*105))
        ld.line(points, fill=(235, 241, 255, 210), width=5)
        ld.line(points, fill=(255, 255, 255, 110), width=14)
        image = Image.alpha_composite(image, lightning.filter(ImageFilter.GaussianBlur(2)))
    if condition == "freezing_rain":
        ice = Image.new("RGBA", image.size, (0, 0, 0, 0))
        idraw = ImageDraw.Draw(ice)
        for _ in range(180):
            x = rng.randint(0, WORK_WIDTH)
            y = rng.randint(0, WORK_HEIGHT)
            r = rng.randint(3, 8)
            idraw.ellipse((x-r, y-r, x+r, y+r),
                          fill=(220, 245, 255, rng.randint(100, 190)),
                          outline=(255, 255, 255, 170), width=1)
        image = Image.alpha_composite(image, ice)
    if condition in ("thunderstorm_hail",):
        hail = Image.new("RGBA", image.size, (0, 0, 0, 0))
        hd = ImageDraw.Draw(hail)
        for _ in range(230):
            x = rng.randint(0, WORK_WIDTH)
            y = rng.randint(0, WORK_HEIGHT)
            r = rng.randint(4, 10)
            hd.ellipse((x-r, y-r, x+r, y+r),
                       fill=(225, 236, 242, rng.randint(130, 220)),
                       outline=(255, 255, 255, 180), width=1)
        image = Image.alpha_composite(image, hail)
    return image


def add_fog(image, seed):
    rng = random.Random(seed)
    fog = Image.new("RGBA", image.size, (0, 0, 0, 0))
    fd = ImageDraw.Draw(fog)
    for i in range(13):
        cy = rng.randint(300, 1450)
        rx = rng.randint(180, 520)
        alpha = rng.randint(24, 72)
        fd.ellipse((-rx + rng.randint(-100, 500), cy-rng.randint(80, 180),
                    WORK_WIDTH+rx+rng.randint(-100, 500), cy+rng.randint(80, 180)),
                   fill=(235, 238, 240, alpha))
    return Image.alpha_composite(image, fog.filter(ImageFilter.GaussianBlur(28)))


def add_bottom_contrast(image):
    overlay = Image.new("RGBA", image.size, (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    for y in range(WORK_HEIGHT):
        t = y / (WORK_HEIGHT - 1)
        alpha = int(max(0, (t - 0.58)) ** 1.5 * 115) if t >= 0.58 else 0
        od.line((0, y, WORK_WIDTH, y), fill=(0, 0, 0, alpha))
    return Image.alpha_composite(image, overlay)


def generate():
    output = Path("app/src/main/res/drawable-nodpi")
    output.mkdir(parents=True, exist_ok=True)
    manifest = []
    index = 0
    for condition, label in CONDITIONS:
        for time_name in TIMES:
            index += 1
            seed = index * 104729
            rng = random.Random(seed)
            colors = PALETTES[condition][time_name]
            image = gradient_image(colors, seed)
            image = image.convert("RGBA")
            image = draw_clouds(image, condition, time_name, seed)
            image = draw_celestial(image, condition, time_name, seed)
            if condition == "fog":
                image = add_fog(image, seed)
            image = draw_precipitation(image, condition, seed)
            image = add_vignette(image)
            image = add_bottom_contrast(image)
            image = image.convert("RGB").resize((WIDTH, HEIGHT), Image.Resampling.LANCZOS)
            name = f"{condition}_{time_name}.webp"
            image.save(output / name, "WEBP", quality=82, method=6)
            manifest.append(f"{name}|{label}|{time_name}|{(output/name).stat().st_size}")
    (output / "ASSET_MANIFEST.txt").write_text("\n".join(manifest), encoding="utf-8")
    print(f"Generated {index} assets in {output}")


if __name__ == "__main__":
    generate()
