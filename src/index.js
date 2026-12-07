import { DurableObject } from "cloudflare:workers";
export class Lobby extends DurableObject {
  constructor(ctx, env) {
  super(ctx, env);
  this.players = new Map();
}
  async fetch(request, env) {
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    server.accept();
    const name = new URL(request.url).searchParams.get("name");
    const id = new URL(request.url).searchParams.get("id")
    this.players.set(name, { id, server })
    server.addEventListener("close", () => 
      { 
      this.players.delete(name);
      const names = [...this.players.keys()];
      for (const [pname, p] of this.players.entries()){
      p.server.send(JSON.stringify(names.filter(n => n !== pname)));
      }
      })
    server.addEventListener("message", e => {
    const msg = JSON.parse(e.data);
    const invitee = this.players.get(msg.to);
     if (invitee) {
      invitee.server.send(JSON.stringify({ invite: name, id }));
      }
    });
    const names = [...this.players.keys()];
    for (const [pname, p] of this.players.entries()){
      p.server.send(JSON.stringify(names.filter(n => n !== pname)));
      }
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
