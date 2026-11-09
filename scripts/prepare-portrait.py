"""Create an optimized monochrome portrait while preserving the original."""
from pathlib import Path
from PIL import Image, ImageOps, ImageEnhance, ImageFilter

root = Path(__file__).resolve().parents[1]
source = root / 'WhatsApp Image 2026-11-06 at 07.48.26.jpeg'
image = ImageOps.exif_transpose(Image.open(source)).convert('RGB')
width, height = image.size
# Keep the full hairstyle and shoulders, reducing the surrounding room and torso.
image = image.crop((int(width * .12), int(height * .065), int(width * .94), int(height * .82)))
image = ImageOps.fit(image, (900, 1125), centering=(.5, .38))
image = ImageOps.grayscale(image)
image = ImageOps.autocontrast(image, cutoff=.5)
image = ImageEnhance.Contrast(image).enhance(1.06)
image = ImageEnhance.Brightness(image).enhance(1.025)
image = image.filter(ImageFilter.UnsharpMask(radius=1.1, percent=85, threshold=3))
target = root / 'public/images/ali-portrait-bw.webp'
image.save(target, 'WEBP', quality=90, method=6)
print(target)
