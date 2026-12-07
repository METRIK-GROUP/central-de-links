"""Gera as versões da imagem central a partir de uma imagem nova (ex.: saída do Nano Banana).

Uso, a partir da pasta ed9:
    python assets/build/gerar-hero.py caminho/da/imagem-nova.png

Saídas (sobrescreve):
    assets/img/hero-rodrigo-1200.avif / .webp   (1200 x 670, usada no topo)
    assets/img/hero-rodrigo-800.avif  / .webp   (800 x 447, celulares)
    assets/img/og-central.jpg                   (1200 x 630, prévia no WhatsApp e redes)

O recorte é centralizado. Se o rosto ficar cortado, passe o deslocamento vertical (0 a 1):
    python assets/build/gerar-hero.py imagem.png 0.35
"""
import os
import sys

from PIL import Image

ORIGEM = sys.argv[1]
FOCO_Y = float(sys.argv[2]) if len(sys.argv) > 2 else 0.5
PASTA = os.path.join(os.path.dirname(__file__), '..', 'img')


def recorta(img, largura, altura, foco_y):
    alvo = largura / altura
    w, h = img.size
    if w / h > alvo:
        nova_w = round(h * alvo)
        x = (w - nova_w) // 2
        caixa = (x, 0, x + nova_w, h)
    else:
        nova_h = round(w / alvo)
        y = round((h - nova_h) * foco_y)
        caixa = (0, y, w, y + nova_h)
    return img.crop(caixa).resize((largura, altura), Image.LANCZOS)


img = Image.open(ORIGEM).convert('RGB')
if img.width < 1200:
    print(f'aviso: a imagem tem só {img.width}px de largura; o ideal é 1600px ou mais')

topo = recorta(img, 1200, 670, FOCO_Y)
for largura in (1200, 800):
    versao = topo if largura == 1200 else topo.resize((800, round(670 * 800 / 1200)), Image.LANCZOS)
    versao.save(os.path.join(PASTA, f'hero-rodrigo-{largura}.webp'), 'WEBP', quality=82, method=6)
    versao.save(os.path.join(PASTA, f'hero-rodrigo-{largura}.avif'), 'AVIF', quality=60)

recorta(img, 1200, 630, FOCO_Y).save(os.path.join(PASTA, 'og-central.jpg'), 'JPEG', quality=85)

for nome in sorted(os.listdir(PASTA)):
    if nome.startswith(('hero-rodrigo', 'og-central')):
        print(f'{nome:28s} {os.path.getsize(os.path.join(PASTA, nome)) // 1024} KB')
print('Pronto. Se o tamanho mudar de proporção, nada no HTML precisa mudar.')
