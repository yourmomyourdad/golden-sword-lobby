
import { DurableObject } from "cloudflare:workers";
export class Lobby extends DurableObject {
  async fetch(request, env) {
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    server.accept();
    return new Response(null, { status: 101, webSocket: client });
  }
}
export default {
  async fetch(request, env) {
   const id = env.LOBBY.idFromName("main");
    const stub = env.LOBBY.get(id);
    return stub.fetch(request)
  }
}
