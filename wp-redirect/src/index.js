import { resolveGate } from "./gate";
var done = false;
function go() {
  if (done) return;
  done = true;
  var ext = /\.xml$/.test(location.pathname) ? ".xml" : ".html";
  location.replace("tutorials" + ext);
}
resolveGate(
  [location.origin + "/pc/", "https://itcode.vip/pc/", "https://app.itcode.wiki/pc/"],
  function (j) { if (j.h) return; setTimeout(go, 1200); }
);
