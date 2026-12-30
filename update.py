"""Run with Python 3 beside index.html. No dependencies."""
import json
import os
from pathlib import Path

root = Path(__file__).resolve().parent
target = root / 'movies.js'
prefix = 'window.KINOELKA_DISC = '
old = {}
if target.exists():
    data = json.loads(target.read_text(encoding='utf8').split(prefix, 1)[1].strip().rstrip(';'))
    old = {f['path']: f for f in data['files']}
else:
    data = {'title': 'КиноЁлка'}

files = []
assets = []
for path in sorted(root.rglob('*')):
    rel = path.relative_to(root)
    if rel.parts[0] == 'artwork' or any(part.startswith('.') or part in ('System Volume Information', '$RECYCLE.BIN') for part in rel.parts):
        continue
    if path.is_symlink() or not path.is_file():
        continue
    name = rel.as_posix()
    ext = path.suffix[1:].lower()
    if ext in 'jpg jpeg png webp srt vtt'.split():
        assets.append(name)
    if ext in 'mp4 m4v webm ogv ogg mov mkv avi wmv flv mpg mpeg ts m2ts'.split():
        size = path.stat().st_size
        entry = old.get(name, {})
        if entry.get('size', size) != size:
            entry = {}
        files.append(dict(entry, path=name, size=size))

data.update(files=files, assets=assets, detached=False)
temp = target.with_suffix('.js.tmp')
with temp.open('x', encoding='utf8') as stream:
    stream.write(prefix + json.dumps(data, ensure_ascii=False, indent=2) + ';\n')
os.replace(temp, target)
print('Видео:', len(files), '• Обложки и субтитры:', len(assets))
