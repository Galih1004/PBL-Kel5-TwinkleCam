// PeerJS tiruan di memori (registry di level Node, dibagi antar jendela jsdom = antar "perangkat")
const registry = new Map();
const mkEmitter = (o) => { o._h = {}; o.on = (e, f) => ((o._h[e] ||= []).push(f), o); o.emit = (e, ...a) => (o._h[e] || []).forEach((f) => f(...a)); };
class FakeConn {
  constructor(peerLabel) { mkEmitter(this); this.open = false; this.other = null; this.dataChannel = { bufferedAmount: 0 }; this.label = peerLabel; }
  send(d) { const o = this.other; if (!this.open || !o) throw new Error("conn closed"); const p = typeof d === "string" ? d : d.slice(0); setTimeout(() => o.open && o.emit("data", p), 1); }
  close() { if (!this.open) return; this.open = false; const o = this.other; setTimeout(() => { this.emit("close"); if (o && o.open) { o.open = false; o.emit("close"); } }, 1); }
}
function makePeerClass() {
  return class FakePeer {
    constructor(a, b) { const id = typeof a === "string" ? a : "g" + Math.random().toString(36).slice(2, 9); mkEmitter(this); this.id = id; this.destroyed = false; registry.set(id, this); setTimeout(() => this.emit("open", id), 5); }
    connect(id) {
      const target = registry.get(id), a = new FakeConn("a"), b = new FakeConn("b");
      if (!target || target.destroyed) { setTimeout(() => this.emit("error", { type: "peer-unavailable" }), 10); return a; }
      a.other = b; b.other = a;
      setTimeout(() => { target.emit("connection", b); setTimeout(() => { a.open = b.open = true; a.emit("open"); b.emit("open"); }, 2); }, 5);
      return a;
    }
    destroy() { this.destroyed = true; registry.delete(this.id); }
    reconnect() {}
  };
}
module.exports = { makePeerClass, registry };
