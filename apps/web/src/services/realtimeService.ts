import { env } from '../config/env';
export function connectRealtime(onMessage: (payload:any)=>void) {
  const ws = new WebSocket(env.wsUrl);
  ws.onmessage = event => { try { onMessage(JSON.parse(event.data)); } catch {} };
  return { send: (payload:any)=>ws.readyState===1 && ws.send(JSON.stringify(payload)), close: ()=>ws.close() };
}
