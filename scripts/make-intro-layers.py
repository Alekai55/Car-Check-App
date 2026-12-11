"""Genera las capas de la animación de entrada a partir del símbolo del logo.

Uso: python3 scripts/make-intro-layers.py  (requiere numpy y Pillow)
Salida: assets/images/intro/*.png y assets/images/splash-icon.png (solo el coche).
"""
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'assets/expo.icon/Assets/car-check-symbol.png'
OUT = ROOT / 'assets/images/intro'
CROP = (176, 177, 847, 848)  # mismo encuadre que splash-icon.png
SIZE = 600  # 200 pt @3x
GREEN = (31, 138, 76)
ANDROID_CAR_RATIO = 0.6  # tamaño del coche en el splash de Android
HALO = 13  # ancho del hueco verde entre coche y portapapeles (px del símbolo)

# Huecos (líneas y ticks) dentro del papel, en coordenadas del símbolo.
ROWS = [
    ((609, 540, 722, 552), (739, 528, 787, 565)),
    ((609, 597, 722, 609), (739, 585, 786, 621)),
    ((609, 654, 722, 666), (739, 642, 787, 678)),
    ((609, 710, 722, 722), (739, 698, 787, 734)),
]


def components(mask):
    h, w = mask.shape
    lab = np.zeros((h, w), int)
    sizes = {}
    n = 0
    for y in range(h):
        for x in range(w):
            if mask[y, x] and not lab[y, x]:
                n += 1
                q = deque([(y, x)])
                lab[y, x] = n
                count = 0
                while q:
                    cy, cx = q.popleft()
                    count += 1
                    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        ny, nx = cy + dy, cx + dx
                        if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and not lab[ny, nx]:
                            lab[ny, nx] = n
                            q.append((ny, nx))
                sizes[n] = count
    return lab, sizes


def dilate(mask, px=5):
    img = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(px))
    return np.array(img) > 0


def box_mask(shape, box, pad=3):
    m = np.zeros(shape, bool)
    x0, y0, x1, y1 = box
    m[y0 - pad:y1 + pad + 1, x0 - pad:x1 + pad + 1] = True
    return m


def save(rgba, name):
    img = Image.fromarray(rgba).crop(CROP).resize((SIZE, SIZE), Image.LANCZOS)
    img.save(OUT / name, optimize=True)
    return img


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    src = np.array(Image.open(SRC).convert('RGBA'))
    alpha = src[..., 3]
    lab, sizes = components(alpha > 100)
    car_id = max(sizes, key=sizes.get)  # el coche es la pieza más grande
    car_mask = dilate(lab == car_id)
    board_mask = dilate((lab > 0) & (lab != car_id) & (np.array([sizes.get(i, 0) for i in range(lab.max() + 1)])[lab] > 50))

    # El portapapeles tapa parte del coche: se completa con su mitad izquierda en espejo.
    car = src.copy()
    car[~car_mask, 3] = 0
    ys, xs = np.nonzero(car_mask)
    mid = (xs.min() + xs.max()) // 2
    right = car[:, mid + 1:2 * mid + 2]
    right[:] = car[:, :mid + 1][:, ::-1][:, :right.shape[1]]
    save(car, 'car.png')

    board = src.copy()
    board[~board_mask, 3] = 0
    for line, check in ROWS:
        for box in (line, check):
            m = box_mask(alpha.shape, box)
            board[m] = (255, 255, 255, 255)
    # Halo verde alrededor del portapapeles: recrea el hueco que lo separa del coche.
    halo_alpha = Image.fromarray(board[..., 3]).filter(ImageFilter.MaxFilter(HALO * 2 + 1))
    halo = Image.new('RGBA', halo_alpha.size, GREEN + (0,))
    halo.putalpha(halo_alpha)
    halo.alpha_composite(Image.fromarray(board))
    save(np.array(halo), 'board.png')

    for i, (line, check) in enumerate(ROWS):
        for kind, box in (('line', line), ('check', check)):
            layer = np.zeros_like(src)
            m = box_mask(alpha.shape, box)
            layer[m, 0], layer[m, 1], layer[m, 2] = GREEN
            layer[m, 3] = 255 - alpha[m]
            save(layer, f'{kind}-{i}.png')

    # Splash nativo: solo el coche, centrado. La animación arranca desde aquí.
    x0, y0, x1, y1 = CROP
    cx, cy = (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2
    dx, dy = round((x0 + x1) / 2 - cx), round((y0 + y1) / 2 - cy)
    print(f'Desplazamiento del coche al centro: {dx}, {dy} px del símbolo (lado {x1 - x0})')
    Image.fromarray(car).crop((x0 - dx, y0 - dy, x1 - dx, y1 - dy)).resize((400, 400), Image.LANCZOS).save(
        ROOT / 'assets/images/splash-icon.png', optimize=True)

    # Android 12+ recorta el icono del splash en un círculo (2/3 del lienzo):
    # el coche va más pequeño para que no se corten los retrovisores.
    centred = Image.open(ROOT / 'assets/images/splash-icon.png')
    inner = round(400 * ANDROID_CAR_RATIO)
    android = Image.new('RGBA', (400, 400), (0, 0, 0, 0))
    android.alpha_composite(centred.resize((inner, inner), Image.LANCZOS), ((400 - inner) // 2,) * 2)
    android.save(ROOT / 'assets/images/splash-icon-android.png', optimize=True)


if __name__ == '__main__':
    main()
