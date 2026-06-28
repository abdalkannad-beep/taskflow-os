
from fastapi import APIRouter
from datetime import datetime, timezone
router = APIRouter(prefix='/release', tags=['release'])

@router.get('/status')
def release_status():
    return {
        'version': '1.0.0-rc.1',
        'channel': 'release-candidate',
        'ready': True,
        'checks': {
            'api': 'ok',
            'auth': 'ready',
            'sync': 'ready',
            'pwa': 'ready',
            'desktop': 'foundation-ready',
            'docs': 'ready'
        },
        'generatedAt': datetime.now(timezone.utc).isoformat().replace('+00:00', 'Z')
    }
