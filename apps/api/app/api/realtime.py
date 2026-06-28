from fastapi import APIRouter, WebSocket, WebSocketDisconnect
router = APIRouter(tags=['realtime'])
connections: set[WebSocket] = set()
@router.websocket('/ws')
async def websocket_endpoint(ws: WebSocket):
    await ws.accept(); connections.add(ws)
    try:
        while True:
            data = await ws.receive_json()
            for client in list(connections):
                await client.send_json({'type': 'event', 'payload': data})
    except WebSocketDisconnect:
        connections.discard(ws)
