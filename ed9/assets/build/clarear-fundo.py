"""Leva o fundo cinza-claro da imagem central para branco puro, sem mexer no rosto nem nas cores.

Como funciona: só os tons muito claros (a névoa cinza do fundo) são puxados para o branco,
com uma transição suave; tudo que é mais escuro que JOELHO_INI fica exatamente igual.

Uso, a partir da pasta ed9 (sobrescreve as imagens de saída):
    python assets/build/clarear-fundo.py assets/img/hero-rodrigo-1200.webp

Depois rode de novo o gerar-hero.py com a imagem clareada, ou use direto as saídas daqui.
"""
import os
import sys

import numpy as np
from PIL import Image

JOELHO_INI = 212   # abaixo disso nada muda
JOELHO_FIM = 238   # acima disso vira branco puro
PASTA = os.path.join(os.path.dirname(__file__), '..', 'img')


def clareia(img):
    rgb = np.asarray(img.convert('RGB'), dtype=np.float32)
    luz = rgb.mean(axis=2, keepdims=True)
    t = np.clip((luz - JOELHO_INI) / (JOELHO_FIM - JOELHO_INI), 0, 1)
    peso = t * t * (3 - 2 * t)          # smoothstep: entrada e saída suaves
    saida = rgb + (255 - rgb) * peso
    return Image.fromarray(np.clip(saida + 0.5, 0, 255).astype(np.uint8))


def main():
    origem = Image.open(sys.argv[1])
    topo = clareia(origem).resize((1200, 670), Image.LANCZOS) if origem.size != (1200, 670) else clareia(origem)
    for largura in (1200, 800):
        versao = topo if largura == 1200 else topo.resize((800, round(670 * 800 / 1200)), Image.LANCZOS)
        versao.save(os.path.join(PASTA, f'hero-rodrigo-{largura}.webp'), 'WEBP', quality=84, method=6)
        versao.save(os.path.join(PASTA, f'hero-rodrigo-{largura}.avif'), 'AVIF', quality=62)
    og = os.path.join(PASTA, 'og-central.jpg')
    clareia(Image.open(og)).save(og, 'JPEG', quality=86)
    print('ok')


if __name__ == '__main__':
    main()
