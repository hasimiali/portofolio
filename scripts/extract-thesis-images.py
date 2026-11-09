"""Extract only research figures; do not publish signed or identity pages."""
from pathlib import Path
import pymupdf
from PIL import Image
import io

root = Path(__file__).resolve().parents[1]
doc = pymupdf.open(root / '5025211131-Ali-Hasyimi-Assegaf-Buku.pdf')
target = root / 'public/images/projects/thesis'
target.mkdir(parents=True, exist_ok=True)
for page, name in [(68, 'lstm-results'), (81, 'akaze-flann-stitching')]:
    images = doc[page - 1].get_images()
    xref = max(images, key=lambda item: item[2] * item[3])[0]
    data = doc.extract_image(xref)
    image = Image.open(io.BytesIO(data['image'])).convert('RGB')
    image.thumbnail((1400, 1800))
    image.save(target / (name + '.webp'), 'WEBP', quality=88)
