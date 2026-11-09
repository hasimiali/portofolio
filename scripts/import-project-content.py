"""Read-only import from TreapLabs source; keep personal contributions in content.ts."""
import json, re
from pathlib import Path

source = Path(r'D:\Github\Treaplabs-Profile\src\content\projects.ts').read_text(encoding='utf-8')
result = {}
for locale, start, end in [('id', '  id: [', '  en: ['), ('en', '  en: [', '} as const satisfies')]:
    section = source.split(start, 1)[1].split(end, 1)[0]
    for block in section.split('      slug: ')[1:]:
        slug = re.match(r'"([^"]+)"', block).group(1)
        fields = {}
        for field in ['title', 'description', 'overview', 'alt', 'image', 'status']:
            match = re.search(r'\b' + field + r':\s*("(?:[^"\\]|\\.)*")', block)
            if match:
                fields[field] = json.loads(match.group(1))
        fields['image'] = fields['image'].replace('/images/portfolio/', '/images/projects/')
        result.setdefault(slug, {})[locale] = fields
target = Path(__file__).resolve().parents[1] / 'app' / 'project-details.ts'
target.write_text('// Imported from Treaplabs-Profile; product information, not authorship claims.\nexport const projectDetails = ' + json.dumps(result, ensure_ascii=False, indent=2) + ' as const;\n', encoding='utf-8')
