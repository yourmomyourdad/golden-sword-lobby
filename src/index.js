
import { DurableObject } from "cloudflare:workers";
export class Lobby extends DurableObject {
  async fetch(request, env) {
    return new Response("lobby here");
  }
}
export default {
  async fetch(request, env) {
   const id = env.LOBBY.idFromName("main");
    const stub = env.LOBBY.get(id);
    return stub.fetch(request)
  }
}
