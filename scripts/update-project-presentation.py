from pathlib import Path

root=Path(__file__).resolve().parents[1]
page=root/'app/page.tsx'
s=page.read_text(encoding='utf-8')
s=s.replace('<p>{selected.description[lang]}</p><h3>{c.contribution}</h3><ul>', '<p>{selected.overview?.[lang]??selected.description[lang]}</p>{selected.status&&<p className="project-status">{selected.status[lang]}</p>}{selected.features.length>0&&<h3>{c.contribution}</h3>}<ul>')
s=s.replace('{c.concept}<br/>{c.source}', '{selected.imageNote?.[lang]??c.concept}')
s=s.replace('<span className="more-number">0{i+6}</span>', '<span className="more-number">0{i+7}</span>')
page.write_text(s,encoding='utf-8')
content=root/'app/content.ts'
s=content.read_text(encoding='utf-8')
s=s.replace('concept:"ILLUSTRATIVE CONCEPT · NOT A PRODUCT SCREENSHOT"', 'concept:"Project previews include supplied mockups and demo content. Research graphics are illustrative."')
s=s.replace('concept:"KONSEP ILUSTRATIF · BUKAN TANGKAPAN LAYAR PRODUK"', 'concept:"Pratinjau menggunakan mockup dan konten demo yang tersedia. Grafis penelitian bersifat ilustratif."')
# Smantik is now a selected project, not a duplicate in additional work.
s='\n'.join(line for line in s.split('\n') if not line.startswith(' {name:"Math Drill"'))
content.write_text(s,encoding='utf-8')
