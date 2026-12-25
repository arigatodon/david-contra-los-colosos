"""PNG de Blender -> WebP con transparencia. Los fotogramas de David van en una sola hoja (13 columnas)."""
import glob, os
from PIL import Image
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img')
CUADROS = [f'quieto{i}' for i in range(4)] + [f'correr{i}' for i in range(8)] + ['saltar', 'caer', 'planear', 'rodar', 'preso'] + [f'trepar{i}' for i in range(4)]
if os.path.exists(f'{D}/d_quieto0.png'):
  hoja = Image.new('RGBA', (200 * len(CUADROS), 250))
  for i, n in enumerate(CUADROS):
    hoja.paste(Image.open(f'{D}/d_{n}.png').resize((200, 250), Image.LANCZOS), (200 * i, 0))
  hoja.save(f'{D}/david.webp', quality=90)
for f in glob.glob(f'{D}/*.png'):
    n = os.path.basename(f)[:-4]
    if n.startswith('d_') and not n.startswith('d_brazo'): continue
    Image.open(f).save(f'{D}/{n}.webp', quality=86)
print('webp:', sum(os.path.getsize(f) for f in glob.glob(f'{D}/*.webp')) // 1024, 'KB')
