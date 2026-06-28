
from pathlib import Path
required = ['docs/DEPLOYMENT.md','docs/SECURITY.md','docs/QA_CHECKLIST.md','docs/RELEASE_NOTES_1.0.0_RC1.md']
missing = [p for p in required if not Path(p).exists()]
if missing:
    raise SystemExit(f'Missing release docs: {missing}')
print('Release docs OK')
