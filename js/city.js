'use strict';
/* =====================================================================
   city (v2.7): landmark details placed from named OSM footprints —
   Chinese tiled roofs on temples, golden crowns on the Galaxy towers,
   and the A-Ma statue on Coloane's hilltop.
   ===================================================================== */
const CITY = { roofs: 0, domes: 0, statue: false };
function obbOf(ring) { let best = null; for (let a = 0; a < 90; a += 3) { const t = a * Math.PI / 180, c = Math.cos(t), s = Math.sin(t); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const p of ring) { const u = p[0] * c + p[1] * s, v = -p[0] * s + p[1] * c; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
    const ar = (u1 - u0) * (v1 - v0); if (!best || ar < best.ar) best = { ar, t, c, s, cu: (u0 + u1) / 2, cv: (v0 + v1) / 2, lu: u1 - u0, lv: v1 - v0 }; } return best; }
function buildCityDetail() {
  const P = [], Cc = []; const tile = C('#4F6658'), tile2 = C('#445A4D'), ridge = C('#B2462F'), gold = C('#D9A93A'), wall = C('#E9E2D2');
  const tri = (a, b, c, col) => { P.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); for (let i = 0; i < 3; i++) Cc.push(col.r, col.g, col.b); };
  const quad = (a, b, c, d, col) => { tri(a, b, c, col); tri(a, c, d, col); };
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xD9A93A, roughness: .3, metalness: .75, emissive: 0x3a2a05 }); glowMats.push([goldMat, 0x8a6412, .55]);
  D.b.forEach(b => { const info = D.i[b[3]]; const name = info ? info[0] : ''; if (!name) return; const base = b[0] / 10, top = b[1] / 10; const ring = decRing(b[5]); if (ring.length < 3) return;
    const area = Math.abs(ringArea(ring)); let cx = 0, cz = 0; for (const p of ring) { cx += p[0]; cz += p[1]; } cx /= ring.length; cz /= ring.length;
    if (/廟|觀音堂|會館/.test(name) && !/前地|廣場|大廈|花園|街|巷|酒店|停車|公園|市場|學校|中心/.test(name) && area < 2600 && area > 25 && top - base < 16) {
      // gable roof with flared eaves over the footprint's bounding box
      const o = obbOf(ring); const long = Math.max(o.lu, o.lv), short = Math.min(o.lu, o.lv); const alongU = o.lu >= o.lv; const ov = .9; const L = long / 2 + ov, Wd = short / 2 + ov; const h = Math.min(short * .42, 5);
      const W3 = (u, v, y) => { const uu = alongU ? u : v, vv = alongU ? v : u; const U = o.cu + uu, V = o.cv + vv; return [U * o.c - V * o.s, top + y, U * o.s + V * o.c]; };
      const prof = [[Wd, .35], [Wd * .82, .12], [Wd * .5, h * .42], [0, h]];
      for (const sd of [1, -1]) for (let k = 0; k < prof.length - 1; k++) { const a = prof[k], c2 = prof[k + 1]; quad(W3(-L, a[0] * sd, a[1]), W3(L, a[0] * sd, a[1]), W3(L, c2[0] * sd, c2[1]), W3(-L, c2[0] * sd, c2[1]), k % 2 ? tile2 : tile); }
      for (const e of [1, -1]) { const x = (L - ov * .6) * e; tri(W3(x, -Wd * .82, .12), W3(x, Wd * .82, .12), W3(x, 0, h), wall); }
      // ridge beam, upturned ends and a golden pearl
      const r = .28; quad(W3(-L, -r, h), W3(L, -r, h), W3(L, -r, h + .55), W3(-L, -r, h + .55), ridge); quad(W3(-L, r, h), W3(L, r, h), W3(L, r, h + .55), W3(-L, r, h + .55), ridge); quad(W3(-L, -r, h + .55), W3(L, -r, h + .55), W3(L, r, h + .55), W3(-L, r, h + .55), ridge);
      for (const e of [1, -1]) { tri(W3(L * e, -r, h + .55), W3(L * e, r, h + .55), W3((L + .9) * e, 0, h + 1.5), ridge); tri(W3((L - 1.2) * e, -r, h + .55), W3((L - 1.2) * e, r, h + .55), W3((L + .9) * e, 0, h + 1.5), ridge); }
      for (const [u, v] of [[-.35, 0], [.35, 0], [0, -.35], [0, .35]]) tri(W3(u, v, h + .55), W3(-v, u, h + .55), W3(0, 0, h + 1.35), gold);
      CITY.roofs++; }
    else if (/銀河/.test(name) && top - base > 80 && area > 600) { // Galaxy Macau's golden crowns
      const r = clamp(Math.sqrt(area) * .2, 7, 20); const g = new THREE.Group();
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.08, r * .7, 20), goldMat); drum.position.y = r * .35; const dome = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), goldMat); dome.position.y = r * .7; dome.scale.y = 1.15;
      const spire = new THREE.Mesh(new THREE.ConeGeometry(r * .12, r * 1.3, 8), goldMat); spire.position.y = r * .7 + r * 1.15 + r * .6; g.add(drum, dome, spire); g.position.set(cx, top, cz); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); world.add(g); CITY.domes++; }
    else if (name.startsWith('媽祖塑像') && !CITY.statue) { // A-Ma statue (about 20 m of white jade)
      const jade = new THREE.MeshStandardMaterial({ color: 0xF2F0E8, roughness: .45 }); const g = new THREE.Group();
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 4.2, 1.6, 12), jade); ped.position.y = .8; const robe = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 3.1, 13, 12), jade); robe.position.y = 8.1; const sh = new THREE.Mesh(new THREE.SphereGeometry(2, 12, 8), jade); sh.scale.set(1.15, .7, .8); sh.position.y = 14.4;
      const head = new THREE.Mesh(new THREE.SphereGeometry(1.15, 12, 10), jade); head.position.y = 16.3; const crown = new THREE.Mesh(new THREE.BoxGeometry(2.6, .25, 1.4), jade); crown.position.y = 17.6; const cr2 = new THREE.Mesh(new THREE.CylinderGeometry(.7, .9, .8, 8), jade); cr2.position.y = 17.2;
      g.add(ped, robe, sh, head, crown, cr2); g.position.set(cx, top, cz); g.scale.setScalar(.6); g.traverse(m => { if (m.isMesh) m.castShadow = true; }); world.add(g); CITY.statue = true; }
  });
  if (P.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7, side: THREE.DoubleSide, flatShading: true })); m.castShadow = true; m.receiveShadow = true; world.add(m); }
}
