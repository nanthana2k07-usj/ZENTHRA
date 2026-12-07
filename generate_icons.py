from PIL import Image, ImageDraw
import math

def draw_zenthra_logo(size):
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    scale = size / 100.0

    # Outer Hexagon Shield (Emerald Green #059669)
    hex_outer = [
        (50 * scale, 5 * scale),
        (90 * scale, 25 * scale),
        (90 * scale, 75 * scale),
        (50 * scale, 95 * scale),
        (10 * scale, 75 * scale),
        (10 * scale, 25 * scale)
    ]
    draw.polygon(hex_outer, fill=(5, 150, 105, 255))

    # Inner Hexagon Inset (Dark Charcoal #0F172A)
    hex_inner = [
        (50 * scale, 12 * scale),
        (83 * scale, 29 * scale),
        (83 * scale, 71 * scale),
        (50 * scale, 88 * scale),
        (17 * scale, 71 * scale),
        (17 * scale, 29 * scale)
    ]
    draw.polygon(hex_inner, fill=(15, 23, 42, 255))

    # Thick Z path (#10B981)
    stroke_w = int(10 * scale)
    # Z lines: (30,32)->(70,32)->(38,68)->(70,68)
    p1 = (30 * scale, 32 * scale)
    p2 = (70 * scale, 32 * scale)
    p3 = (38 * scale, 68 * scale)
    p4 = (70 * scale, 68 * scale)

    draw.line([p1, p2], fill=(16, 185, 129, 255), width=stroke_w)
    draw.line([p2, p3], fill=(16, 185, 129, 255), width=stroke_w)
    draw.line([p3, p4], fill=(16, 185, 129, 255), width=stroke_w)

    # Flame Amber (#F59E0B)
    flame_center = (50 * scale, 33 * scale)
    r = 8 * scale
    draw.ellipse([flame_center[0]-r, flame_center[1]-r, flame_center[0]+r, flame_center[1]+r], fill=(245, 158, 11, 255))

    return img

if __name__ == '__main__':
    icon_192 = draw_zenthra_logo(192)
    icon_192.save('public/icon-192.png')

    icon_512 = draw_zenthra_logo(512)
    icon_512.save('public/icon-512.png')

    print("Icons generated successfully!")
