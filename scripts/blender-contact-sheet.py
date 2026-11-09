from pathlib import Path
from PIL import Image, ImageDraw

root=Path(__file__).resolve().parents[1]/'artifacts'/'subsea-lookdev'
items=[('desktop-refined.png','01 / DESKTOP COMPOSITION'),('mobile.png','02 / PORTRAIT STUDY'),('rov-detail.png','03 / ROV DETAIL')]
sheet=Image.new('RGB',(1600,850),'#081d25')
draw=ImageDraw.Draw(sheet)
x=25
for filename,title in items:
    image=Image.open(root/filename).convert('RGB')
    width=730 if filename.startswith('desktop') else 390
    image.thumbnail((width,740))
    sheet.paste(image,(x,60+(740-image.height)//2))
    draw.text((x,24),title,fill='#bdd2bb')
    x+=width+20
sheet.save(root/'review-contact-sheet.jpg',quality=92)
print(root/'review-contact-sheet.jpg')
