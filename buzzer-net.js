/* Phone buzzers: the small network layer shared by the game (index.html)
   and the phone page (buzz.html).

   BuzzNet.available()  -> true when buzzers can run here
   BuzzNet.connect()    -> Promise of a store with:
       set(path, value)          write a value (null deletes)
       update(path, {child: v})  write several children in one step
       on(path, cb)              call cb(value) now and on every change
       onConnection(cb)          call cb(true/false) as the link goes up or down
       removeOnDisconnect(path)  delete this path when this device drops off
       TS                        placeholder the server replaces with its clock

   Two back ends:
   - Firebase Realtime Database, when firebase-config.js holds a config.
   - A same-computer stand-in (browser tabs talk over BroadcastChannel),
     used only on localhost so the buzzers can be tried without Firebase. */
(() => {
  "use strict";
  const FB_VERSION = "10.12.2";
  const isLocalHost = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
  const config = () => window.BUZZ_FIREBASE || null;
  let pending = null;

  async function firebaseStore(cfg) {
    const base = "https://www.gstatic.com/firebasejs/" + FB_VERSION + "/";
    const [appMod, d] = await Promise.all([import(base + "firebase-app.js"), import(base + "firebase-database.js")]);
    const db = d.getDatabase(appMod.initializeApp(cfg));
    return {
      kind: "firebase",
      TS: d.serverTimestamp(),
      set: (path, value) => d.set(d.ref(db, path), value),
      update: (path, children) => d.update(d.ref(db, path), children),
      on: (path, cb) => d.onValue(d.ref(db, path), (snap) => cb(snap.val()), () => cb(null)),
      onConnection: (cb) => d.onValue(d.ref(db, ".info/connected"), (snap) => cb(!!snap.val())),
      removeOnDisconnect: (path) => d.onDisconnect(d.ref(db, path)).remove()
    };
  }

  function localStore() {
    const ch = new BroadcastChannel("buzznet-local");
    const TS = { ".sv": "timestamp" };
    let tree = {};
    const subs = [];
    const keys = (path) => path.split("/").filter(Boolean);
    const get = (path) => keys(path).reduce((o, k) => (o && typeof o === "object" ? o[k] : undefined), tree);
    const put = (path, value) => {
      const ks = keys(path); let o = tree;
      ks.slice(0, -1).forEach((k) => { if (!o[k] || typeof o[k] !== "object") o[k] = {}; o = o[k]; });
      if (value === null || value === undefined) delete o[ks[ks.length - 1]]; else o[ks[ks.length - 1]] = value;
    };
    const stamp = (v) => {
      if (!v || typeof v !== "object") return v;
      if (v[".sv"] === "timestamp") return Date.now();
      if (Array.isArray(v)) return v.map(stamp);
      const out = {}; Object.keys(v).forEach((k) => { out[k] = stamp(v[k]); }); return out;
    };
    const fire = () => subs.forEach((s) => {
      const v = get(s.path); const json = JSON.stringify(v === undefined ? null : v);
      if (json !== s.last) { s.last = json; s.cb(JSON.parse(json)); }
    });
    const apply = (ops, remote) => { ops.forEach(([p, v]) => put(p, v)); if (!remote) ch.postMessage({ ops }); fire(); };
    let synced = false;
    ch.onmessage = (e) => {
      const m = e.data || {};
      if (m.hello) ch.postMessage({ sync: tree });
      else if (m.sync && !synced) { synced = true; tree = m.sync; fire(); }
      else if (m.ops) apply(m.ops, true);
    };
    ch.postMessage({ hello: 1 });
    const gone = [];
    window.addEventListener("pagehide", () => { if (gone.length) apply(gone.map((p) => [p, null])); });
    const store = {
      kind: "local",
      TS,
      set: (path, value) => { apply([[path, stamp(value)]]); return Promise.resolve(); },
      update: (path, children) => { apply(Object.keys(children).map((k) => [path + "/" + k, stamp(children[k])])); return Promise.resolve(); },
      on: (path, cb) => { const s = { path, cb, last: undefined }; subs.push(s); fire(); return () => subs.splice(subs.indexOf(s), 1); },
      onConnection: (cb) => { cb(true); },
      removeOnDisconnect: (path) => { gone.push(path); return Promise.resolve(); }
    };
    // Give an already-open tab a moment to send its copy before anyone writes.
    return new Promise((resolve) => setTimeout(() => { synced = true; resolve(store); }, 200));
  }

  window.BuzzNet = {
    available: () => !!config() || isLocalHost,
    mode: () => (config() ? "firebase" : isLocalHost ? "local" : "off"),
    connect() {
      if (!pending) {
        pending = (config() ? firebaseStore(config()) : isLocalHost ? localStore() : Promise.reject(new Error("Phone buzzers are not set up yet.")));
        pending.catch(() => { pending = null; });
      }
      return pending;
    },
    roomPath: (code) => "rooms/" + code,
    validCode: (code) => /^[A-Z]{4}$/.test(code || "")
  };
})();
