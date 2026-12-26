const assert = require("node:assert/strict");
const { test } = require("node:test");
const { readFileSync } = require("node:fs");
const { runInNewContext } = require("node:vm");

for (const path of ["/", "/oyunlar/yuva/"]) {
  test("Temiz kurulumdan sonra çevrimdışı açılış " + path, async () => {
    const scope = "https://example.org" + path;
    const on = {}, saved = new Map();
    const key = (r, ignoreSearch) => {
      const url = new URL(r.url || r, scope);
      if (ignoreSearch) url.search = "";
      return url.href;
    };
    const cache = {
      async addAll(requests) {
        for (const r of requests) saved.set(r.url, { source: r.url });
      },
      async match(r, options) { return saved.get(key(r, options.ignoreSearch)); },
      async put(r, response) { saved.set(key(r), response); }
    };
    let online = false;
    runInNewContext(readFileSync(__dirname + "/sw.js", "utf8"), {
      self: { registration: { scope }, addEventListener: (n, f) => on[n] = f, skipWaiting() {} },
      location: new URL("sw.js", scope), URL,
      Request: class { constructor(file) { this.url = new URL(file, scope).href; } },
      caches: { open: async () => cache },
      fetch: async r => {
        if (!online) throw new Error("Ağ kapalı");
        return new Response(r.url);
      },
      setTimeout: f => setTimeout(f, 5)
    });
    let installed;
    on.install({ waitUntil: p => installed = p });
    await installed;
    const ask = (file, mode = "navigate") => {
      let response;
      on.fetch({
        request: { url: new URL(file, scope).href, method: "GET", mode },
        resultingClientId: "oyun", clientId: mode === "navigate" ? "" : "oyun",
        respondWith: p => response = p
      });
      return response;
    };
    assert.ok(saved.has(scope));
    assert.ok(![...saved.keys()].some(url => url.includes("/kacis/")));
    assert.equal(ask("kacis/index.html"), undefined);
    await assert.rejects(ask("baska/index.html"), /Ağ kapalı/);
    for (const file of ["./", "index.html", "index.html?dil=tr"]) {
      assert.equal(await ask(file), saved.get(scope));
    }
    online = true;
    assert.equal(await ask("club.js", "cors"), saved.get(scope + "club.js"));
    assert.equal(await (await ask("index.html")).text(), scope + "index.html");
    assert.ok(!saved.has(scope + "index.html"));
  });
}
