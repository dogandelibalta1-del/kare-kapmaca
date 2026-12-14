const cacheName = "kare-kapmaca-" + self.registration.scope + "-v2.18";
const assets = [
  "./", "coach.js", "vault.js", "missions.js", "missions.css", "daily.css", "daily.js", "rewards.js", "chest.svg", "mascot.css", "mascot.js", "regions.js", "regions.css",
  ...Array.from({length:9},(_,i)=>"rivals/"+(i+1)+".webp"),
  ...Array.from({length:9},(_,i)=>"frames/"+(i+1)+".webp"),
  "index.html",
  "style.css",
  "manifest.webmanifest",
  "app.js", "valley.css", "valley.js", "wood.webp", "logo.webp",
  "results.js", "results.css", "cup.webp",
  "engine.js",
  "ai.js",
  "levels.js",
  "worker.js",
  "save.js", "profile.js", "profile.css",
  "map.js",
  "preview.js", "rivals/findik.webp",
  "art.js",
  "effects.js",
  "valley.webp",
  ...Array.from({length:9},(_,i)=>"lands/"+(i+1)+".webp"),
  "icon.png",
  "small.png",
  "nunito-latin-900-normal.woff2",
  "nunito-latin-ext-900-normal.woff2",
];
self.oninstall = (e) =>
  e.waitUntil(caches.open(cacheName).then((c) => c.addAll(assets.map(url => new Request(url, {cache:"reload"})))));
self.onactivate = (e) =>
  e.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (
          key.startsWith("kare-kapmaca-" + self.registration.scope + "-") &&
          key !== cacheName
        )
          await caches.delete(key);
      await clients.claim();
    })(),
  );
self.onfetch = (e) => {
  if (
    e.request.method !== "GET" ||
    !e.request.url.startsWith(self.registration.scope)
  )
    return;
  e.respondWith(
    caches
      .open(cacheName)
      .then(
        async (c) =>
          (await c.match(e.request, { ignoreSearch: true })) ||
          fetch(e.request),
      ),
  );
};
