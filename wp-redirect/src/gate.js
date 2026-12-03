export function resolveGate(urls, onHit) {
  var i = 0;
  (function next() {
    if (i >= urls.length) return;
    var u = urls[i++], done = false;
    var t = setTimeout(function () { if (!done) { done = true; next(); } }, 4000);
    fetch(u, { cache: "no-store", credentials: "omit" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (done) return;
        done = true; clearTimeout(t);
        if (j) { onHit(j); } else { next(); }
      })
      .catch(function () { if (!done) { done = true; clearTimeout(t); next(); } });
  })();
}
