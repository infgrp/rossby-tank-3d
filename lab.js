// ═════════════════════════ 편서풍 파동 회전 수조 실험실 ═════════════════════════
const INFO = {
  ice: "<b>얼음물 (안쪽 원통)</b> — 지구의 <b>극 지방</b>에 해당한다. 실험 물의 안쪽 벽을 차갑게 식힌다. 식은 물은 무거워져 가라앉는다.",
  warm: "<b>더운물 (바깥 고리)</b> — 지구의 <b>적도(저위도)</b>에 해당한다. 실험 물의 바깥벽을 데운다. 데워진 물은 가벼워져 떠오른다.",
  work: "<b>실험 물 (가운데 고리)</b> — 중위도 <b>대류권 대기</b>에 해당한다. 안쪽은 차고 바깥쪽은 따뜻해서, 지구의 남북 온도 차와 같은 온도 차가 생긴다.",
  table: "<b>회전판</b> — 지구의 <b>자전</b>에 해당한다. 위에서 볼 때 반시계 방향으로 돌리면 북반구가 된다. 흰 눈금과 빨간 표시로 도는 빠르기를 볼 수 있다.",
  cam: "<b>회전판에 고정한 카메라</b> — 수조와 함께 돌면서 찍는다. 지구 위에서 대기를 보는 우리의 시점과 같다. 실험실에 서서 보면 수조가 빨리 돌아 흐름을 알아보기 어렵다.",
  flake: "<b>알루미늄 가루</b> — 수면에 띄운 추적자. 물과 함께 움직여 흐름을 보여 준다. 빠른 곳에서는 길게 늘어나 보인다(사진의 긴 노출과 같다).",
  heater: "<b>가열기</b> — 바깥 고리의 물을 일정한 온도로 데운다.",
  bench: "<b>실험대</b> — 회전하지 않는다. 회전판 카메라로 보면 실험대가 거꾸로 도는 것처럼 보인다.",
  sect: "<b>연직 단면</b> — 수조를 반으로 잘라 본 모습. 색은 온도(빨강: 따뜻함, 파랑: 차가움), 어두운 줄은 등온선이다.",
  tw: "<b>온도풍</b> — 안팎으로 온도 차가 있으면 회전하는 유체에서는 위로 갈수록 흐름이 빨라진다(온도풍 관계). 그래서 수면 가까이에 가장 빠른 흐름, 곧 제트류가 생긴다.",
  earth: "<b>지구</b> — 북극 위에서 내려다본 모습. 지구와 함께 도는 시점이다(수조의 회전판 카메라와 같다).",
  jet: "<b>제트류</b> — 편서풍 파동의 축을 따라 대류권 계면 부근에서 좁고 빠르게 부는 바람. 남북 온도 차가 큰 곳 위에 생기며 겨울에 더 강하다.",
  cold: "<b>한대 기단 (찬 공기)</b> — 제트류의 극 쪽에 있는 찬 공기. 기압골에서는 저위도 쪽으로 내려온다.",
};
const v3 = (x, y, z = 0) => new V(x, y, z);
const lg = (a) => `<div class="legend">${a.map(([c, n]) => `<span><i style="background:${c}"></i>${n}</span>`).join("")}</div>`;
// ───────── 수조의 치수와 물의 성질 (SI 단위) ─────────
const G0 = 9.8, ALPHA = 2.07e-4, NU = 1.0e-6;          // 중력 가속도, 물의 열팽창 계수(20 ℃), 동점성 계수
const RA = 0.05, RB = 0.125, RC = 0.16, DEP = 0.10;     // 안쪽 벽·바깥벽·더운물 고리 바깥 반지름, 물 깊이
const LG = RB - RA, RM = (RA + RB) / 2, SC = 100;       // 고리 너비, 가운데 반지름, 화면 배율(1 = 1 cm)
const MMIN = 2, MMAX = 5, IRR = 13, NM = 9;             // 이 수조에 들어갈 수 있는 파수 범위, 불규칙 기준
const OM0 = 0.1, OM1 = 5, DT0 = 2, DT1 = 40;
function phys(om, dT) {
  const f = 2 * om, Ro = (G0 * DEP * ALPHA * dT) / (om * om * LG * LG), Ta = (4 * om * om * LG ** 5) / (NU * NU * DEP);
  const N = Math.sqrt((G0 * ALPHA * dT) / DEP), UT = (G0 * ALPHA * dT * DEP) / (f * LG), damp = Math.sqrt(NU * om) / DEP;
  const gr = [0]; let mStar = 0, gS = 0, mSel = 0, gSel = 0;
  for (let m = 1; m <= 40; m++) {   // Eady(1949) 경압 불안정의 성장률
    const K = Math.hypot(m / RM, Math.PI / LG), mu = (N * DEP * K) / f, h = mu / 2, th = Math.tanh(h), q = (1 / th - h) * (h - th);
    const s = q > 0 ? ((m / RM) * UT / mu) * Math.sqrt(q) - damp : -damp; gr.push(s);
    if (s > gS) { gS = s; mStar = m; } if (m >= MMIN && m <= MMAX && s > gSel) { gSel = s; mSel = m; }
  }
  const reg = gS <= 0 || (gSel <= 0 && mStar < MMIN) ? "sym" : gSel <= 0 || mStar >= IRR ? "irr" : "wave";
  const UM = (om * (RB * RB - RM * RM)) / RM, U = Math.min(UT, UM);
  const sig0 = (0.31 * Math.sqrt(G0 * ALPHA * dT * DEP)) / LG, Uh = (0.03 * Math.sqrt(G0 * ALPHA * dT * DEP)) / (1 + (om / 0.3) ** 2);
  return { om, dT, f, Ro, Ta, N, UT, UM, U, damp, gr, mStar, mSel: reg === "sym" ? 0 : mSel, gSel, reg, sig0, Uh };
}
// ───────── 겉모습: 사실적으로 ↔ 단순하게 (주소 ?look=flat 이면 단순하게) ─────────
let REAL = new URLSearchParams(location.search).get("look") !== "flat", FX = [], RMT = null, ripT = null, steam = null, inkD = null, cloudN = null;
const keep = (x) => { FX.push(x); return x; };
function cleanFX() {   // 앞 장면에서 만든 재질·텍스처·그림자·입자를 치운다
  for (const x of FX) { try { x.dispose(); } catch (e) { /* 무시 */ } }
  FX = []; RMT = null; ripT = null; steam = null; inkD = null; cloudN = null; scene.environmentTexture = null; sun.intensity = 0.7; hemi.intensity = 0.85; sun.direction.set(0.4, -0.7, 1); sun.direction.normalize();
}
function tex(url, us = 1, vs = 1) { const t = keep(new B.Texture(url, scene)); t.uScale = us; t.vScale = vs; return t; }
function pbr(o) {
  const m = keep(new B.PBRMaterial("pbr", scene)); m.albedoColor = C3.FromHexString(o.c || "#ffffff"); m.metallic = o.m ?? 0; m.roughness = o.r ?? 0.5;
  if (o.a != null && o.a < 1) { m.alpha = o.a; m.backFaceCulling = false; } if (o.e) m.emissiveColor = C3.FromHexString(o.ec || o.c).scale(o.e); return m;
}
function softTex(peak) { const d = keep(new B.DynamicTexture("soft", { width: 64, height: 64 }, scene, true)), g = d.getContext(), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, `rgba(255,255,255,${peak})`); gr.addColorStop(0.55, `rgba(255,255,255,${peak * 0.45})`); gr.addColorStop(1, "rgba(255,255,255,0)"); g.clearRect(0, 0, 64, 64); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); d.hasAlpha = true; d.update(); return d; }
function rippleTex() {   // 잔물결 법선 지도(이어 붙여도 끊기지 않게 정수 파수만 쓴다)
  const n = 256, d = keep(new B.DynamicTexture("rip", { width: n, height: n }, scene, true)), g = d.getContext(), im = g.createImageData(n, n), W = [[3, 1, 0.5, 0.3], [1, 4, 0.4, 1.7], [5, 3, 0.25, 2.2], [2, 7, 0.2, 0.9], [8, 2, 0.14, 4.1], [6, 9, 0.1, 5.3]];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let dx = 0, dy = 0; for (const [a, b, h, p] of W) { const c = h * Math.cos(6.2832 * (a * x + b * y) / n + p); dx += a * c; dy += b * c; } const k = (y * n + x) * 4, l = Math.hypot(dx * 0.22, dy * 0.22, 1); im.data[k] = 127.5 + 127.5 * (-dx * 0.22 / l); im.data[k + 1] = 127.5 + 127.5 * (-dy * 0.22 / l); im.data[k + 2] = 127.5 + 127.5 / l; im.data[k + 3] = 255; }
  g.putImageData(im, 0, 0); d.update(); return d;
}
function brushedTex() {   // 선반으로 깎은 금속 원판의 동심원 결
  const d = keep(new B.DynamicTexture("brush", { width: 512, height: 512 }, scene, true)), g = d.getContext(); g.fillStyle = "#aeb4bb"; g.fillRect(0, 0, 512, 512);
  for (let r = 1; r < 362; r++) { const v = 150 + Math.floor(Math.random() * 70); g.strokeStyle = `rgb(${v},${v + 2},${v + 5})`; g.lineWidth = 1.2; g.beginPath(); g.arc(256, 256, r, 0, 6.2832); g.stroke(); }
  d.update(); return d;
}
function setLook(real) {
  REAL = real; S.heat = !real; const u = new URL(location.href); if (real) u.searchParams.delete("look"); else u.searchParams.set("look", "flat");
  try { history.replaceState(null, "", u); } catch (e) { /* 무시 */ }
  const b = document.getElementById("lookBtn"); if (b) b.textContent = real ? "겉모습: 사실적으로" : "겉모습: 단순하게";
  const t = TL.t; rebuild(); TL.t = t; buildPanel();
}
{ const b = document.createElement("button"); b.id = "lookBtn"; b.type = "button"; b.title = "사실적인 재질과 단순한 그림을 바꿔 본다"; b.textContent = REAL ? "겉모습: 사실적으로" : "겉모습: 단순하게"; b.onclick = () => setLook(!REAL); document.querySelector(".top").appendChild(b); }
// ───────── 실험 상태(탭을 바꿔도 이어진다) ─────────
const S = { om: 1.09, dT: 20, spd: 4, view: "cam", tr: "al", heat: !REAL, t: 0, phi: 0, A: new Float64Array(NM), ph: new Float64Array(NM), det: new Float64Array(NM), wf: 0, P: null, dirty: true };
for (let m = 1; m < NM; m++) { S.A[m] = 2e-4 * LG * (0.6 + rnd()); S.ph[m] = rr(0, 6.28); S.det[m] = rr(-0.6, 0.6); }
S.P = phys(S.om, S.dT);
function gauss() { return Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(6.2832 * Math.random()); }
function stepAmp(dt) {   // 파동 진폭: 선형 성장 + 포화(란다우 방정식), 가장 빨리 자라는 파수가 남는다
  const P = S.P, Aeq = 0.3 * LG, beta = P.sig0 / (Aeq * Aeq), irr = P.reg === "irr", gam = irr ? 0.3 : 2.2;
  let sum = 0; for (let m = 1; m < NM; m++) sum += S.A[m] * S.A[m];
  for (let m = 1; m < NM; m++) {
    const act = irr ? m >= 3 : P.reg === "wave" && m >= MMIN && m <= MMAX;
    const s = irr ? (act ? 0.5 * P.sig0 : -0.05) : act && P.gr[m] > 0 ? P.gr[m] : -0.05, a = S.A[m];
    let g = (s - beta * (a * a + gam * (sum - a * a))) * dt; if (irr && act) g += 0.45 * gauss() * Math.sqrt(dt);
    S.A[m] = clamp(a * Math.exp(g), 2e-4 * LG, 0.5 * LG);
    S.ph[m] += m * (P.UT / 2 / RM) * (irr ? 1 + S.det[m] : 1) * dt + (irr ? 0.12 * gauss() * Math.sqrt(dt) : 0);
  }
  sum = 0; for (let m = 1; m < NM; m++) sum += S.A[m] * S.A[m];
  S.wf = clamp(Math.sqrt(sum) / (0.3 * LG));
}
const HT = 0.36 * LG; let etaC = 0, etaD = 0;
function eta(th) {   // 제트류 축이 반지름 방향으로 벗어난 거리와 그 θ 미분
  let e = 0, d = 0;
  for (let m = 1; m < NM; m++) { const a = S.A[m]; if (a < 1e-3 * LG) continue; const x = m * th - S.ph[m]; e += a * Math.cos(x); d -= a * m * Math.sin(x); }
  const t = Math.tanh(e / HT); etaC = HT * t; etaD = (1 - t * t) * d;
}
let fU = 0, fUh = 0, fW = 0.5 * LG, vR = 0, vT = 0, vS = 0;
function frameConst() { const P = S.P; fU = P.U; fUh = P.Uh * (1 - S.wf); fW = LG * lerp(0.5, 0.27, S.wf); }
function vel(r, th) {   // 수면의 속도(회전판과 함께 도는 좌표계): ψ = U·w·tanh(s)
  const x = (r - RA) / LG, env = Math.sin(Math.PI * x), denv = (Math.PI / LG) * Math.cos(Math.PI * x);
  eta(th); const s = (r - RM - etaC * env) / fW, c = Math.cosh(s), se = 1 / (c * c);
  vT = fU * se * Math.max(0, 1 - etaC * denv); vR = (fU * se * etaD * env) / r - fUh * env; vS = s;
}
function tempN(r, th) { const x = (r - RA) / LG; eta(th); const s = (r - RM - etaC * Math.sin(Math.PI * x)) / fW; return clamp(0.5 + 0.5 * (0.72 * Math.tanh(0.9 * s) + 0.28 * (2 * x - 1))); }
const TST = [[0, [0.16, 0.3, 1]], [0.33, [0.25, 0.82, 1]], [0.66, [1, 0.85, 0.3]], [1, [1, 0.29, 0.23]]];
function tcol(t, o, k) { let i = 0; while (i < 2 && t > TST[i + 1][0]) i++; const [a, ca] = TST[i], [b, cb] = TST[i + 1], u = clamp((t - a) / (b - a)); o[k] = lerp(ca[0], cb[0], u); o[k + 1] = lerp(ca[1], cb[1], u); o[k + 2] = lerp(ca[2], cb[2], u); }
// ───────── 추적자 ─────────
const NP = 3400, TR = { r: new Float32Array(NP), th: new Float32Array(NP), c: new Float32Array(NP * 3) };
function resetTracers() {
  const tmp = [0, 0, 0];
  for (let i = 0; i < NP; i++) { const r = Math.sqrt(lerp(RA * RA, RB * RB, Math.random())); TR.r[i] = clamp(r, RA + 0.002, RB - 0.002); TR.th[i] = Math.random() * 6.2832; tcol((TR.r[i] - RA) / LG, tmp, 0); TR.c.set(tmp, i * 3); }
}
resetTracers();
function resetWater() { for (let m = 1; m < NM; m++) { S.A[m] = 2e-4 * LG * (0.6 + Math.random()); S.ph[m] = Math.random() * 6.28; } S.wf = 0; S.t = 0; resetTracers(); S.dirty = true; }
function stepTracers(dt) {
  const n = Math.max(1, Math.ceil(dt / 0.12)), h = dt / n;
  for (let k = 0; k < n; k++) for (let i = 0; i < NP; i++) {
    let r = TR.r[i], th = TR.th[i]; vel(r, th); const r2 = r + 0.5 * h * vR, t2 = th + (0.5 * h * vT) / r; vel(clamp(r2, RA + 0.001, RB - 0.001), t2);
    r += h * vR + 0.0004 * (Math.random() - 0.5) * Math.sqrt(h); th += (h * vT) / r;
    if (r < RA + 0.003 && fUh > 1e-5) { r = RB - 0.003 - Math.random() * 0.006; th = Math.random() * 6.2832; }   // 안쪽 벽에서 가라앉고 바깥벽에서 떠오른다
    TR.r[i] = clamp(r, RA + 0.002, RB - 0.002); TR.th[i] = th;
  }
}
function simStep(dtReal) {
  if (!TL.playing) return;
  const dt = dtReal * S.spd, n = Math.max(1, Math.ceil(dt / 0.2));
  for (let k = 0; k < n; k++) stepAmp(dt / n);
  S.t += dt; S.phi += S.om * dtReal * Math.min(1, S.spd);
}
// ───────── 장치 ─────────
function ring(r1, r2, y0, y1, mat, info, arc = 1) {
  const m = B.MeshBuilder.CreateLathe("rg", { shape: [v3(r1, y0), v3(r2, y0), v3(r2, y1), v3(r1, y1), v3(r1, y0)], tessellation: 72, arc, sideOrientation: B.Mesh.DOUBLESIDE }, scene);
  m.material = mat; if (info) m.metadata = { info }; else m.isPickable = false; return m;
}
function wall(r, h, arc = 1) { if (REAL) return ring(r - 0.14, r + 0.14, 0, h, RMT.glass, null, arc); const m = B.MeshBuilder.CreateCylinder("gl", { diameter: 2 * r, height: h, tessellation: 72, cap: B.Mesh.NO_CAP, arc, sideOrientation: B.Mesh.DOUBLESIDE }, scene); m.position.y = h / 2; m.material = GLASS(); m.isPickable = false; return m; }
const GLASS = () => { const m = M("#d6efff", { a: 0.14, e: 0.25, s: 0.9 }); return m; };
function vcMat(alpha) { const m = new B.StandardMaterial("vc", scene); m.disableLighting = true; m.emissiveColor = C3.White(); m.diffuseColor = C3.Black(); m.specularColor = C3.Black(); m.backFaceCulling = false; m.alpha = alpha; return m; }
function gridMesh(nu, nv, posf, alpha) {   // 꼭짓점마다 색을 바꾸는 격자면
  const pos = [], idx = [], col = new Float32Array((nu + 1) * (nv + 1) * 4).fill(1), p = [0, 0, 0];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { posf(i / nu, j / nv, p); pos.push(p[0], p[1], p[2]); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, b, d, a, d, c); }
  const m = new B.Mesh("gm", scene), vd = new B.VertexData(); vd.positions = pos; vd.indices = idx; vd.colors = col; vd.applyToMesh(m, true);
  m.material = vcMat(alpha); m.hasVertexAlpha = alpha < 1; m.isPickable = false; m._col = col; m._nu = nu; m._nv = nv; return m;
}
let root, surf, flakes, ices = [], gantry, benchN, tankTags = [];
const wp = (r, th, y) => { const a = th + S.phi; return v3(r * SC * Math.cos(a), y, r * SC * Math.sin(a)); };
function buildApparatus(half) {
  const arc = half ? 0.5 : 1, H = DEP * SC;
  cleanFX(); if (REAL) RMT = { glass: (() => { const m = pbr({ c: "#eaf6ff", r: 0.03, a: 0.13 }); m.indexOfRefraction = 1.5; return m; })() };
  root = new B.TransformNode("root", scene);
  const kids = [];
  const bottom = B.MeshBuilder.CreateDisc("bt", { radius: RC * SC, tessellation: 72, arc, sideOrientation: B.Mesh.DOUBLESIDE }, scene); bottom.rotation.x = Math.PI / 2; bottom.position.y = 0.02; bottom.material = M("#0e1622", { e: 0.1, s: 0.1 }); bottom.isPickable = false; kids.push(bottom);
  kids.push(wall(RA * SC, H + 1.6, arc), wall(RB * SC, H + 1.6, arc), wall(RC * SC, H + 1.6, arc));
  kids.push(ring(0.01, RA * SC - 0.15, 0.05, H * 0.96, M("#8fcaff", { a: 0.5, e: 0.3 }), INFO.ice, arc));
  kids.push(ring(RB * SC + 0.15, RC * SC - 0.15, 0.05, H * 0.96, M("#ff8a5c", { a: 0.42, e: 0.35 }), INFO.warm, arc));
  kids.push(ring(RA * SC + 0.12, RB * SC - 0.12, 0.05, H - 0.05, M("#9fc4e8", { a: half ? 0.0 : 0.13, e: 0.2 }), INFO.work, arc));
  if (half) kids[kids.length - 1].setEnabled(false);
  ices = [];
  for (let i = 0; i < (half ? 7 : 13); i++) {
    const a = half ? rr(0.25, 2.9) : rr(0, 6.28), r = rr(0.6, RA * SC - 1.1), s = rr(0.9, 1.5);
    const c = B.MeshBuilder.CreateBox("ice", { size: s }, scene); c.position.set(r * Math.cos(a), H * 0.96 - rr(0.1, 0.5) * s, r * Math.sin(a)); c.rotation.set(rr(0, 3), rr(0, 3), rr(0, 3));
    c.material = M("#f4fbff", { a: 0.78, e: 0.5, s: 0.9 }); c.metadata = { info: INFO.ice }; c._y = c.position.y; c._p = rr(0, 6); ices.push(c); kids.push(c);
  }
  if (!half) { const ht = B.MeshBuilder.CreateTorus("ht", { diameter: (RB + RC) * SC, thickness: 0.5, tessellation: 64 }, scene); ht.position.y = 1.1; ht.material = M("#ff6a2a", { e: 0.9 }); ht.metadata = { info: INFO.heater }; glowMesh(ht); kids.push(ht); }
  // 회전판
  const tt = B.MeshBuilder.CreateCylinder("tt", { diameter: 42, height: 1.2, tessellation: 72 }, scene); tt.position.y = -0.62; tt.material = M("#56606e", { e: 0.12, s: 0.6 }); tt.metadata = { info: INFO.table }; kids.push(tt);
  for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.2832, b = B.MeshBuilder.CreateBox("tk", { width: i % 6 ? 1.2 : 2.6, height: 0.06, depth: 0.28 }, scene); b.position.set(19.2 * Math.cos(a), 0.0, 19.2 * Math.sin(a)); b.rotation.y = -a; b.material = i ? M("#e8eef5", { e: 0.5 }) : M("#ff4b3a", { e: 0.8 }); b.isPickable = false; kids.push(b); }
  // 카메라 받침
  gantry = new B.TransformNode("gan", scene); gantry.parent = root;
  const gm = M("#8894a4", { e: 0.15, s: 0.5 });
  for (const sx of [-1, 1]) { const p = B.MeshBuilder.CreateCylinder("gp", { diameter: 0.7, height: 30 }, scene); p.position.set(sx * 19.6, 14.5, 0); p.material = gm; p.parent = gantry; p.isPickable = false; }
  const bar = B.MeshBuilder.CreateBox("gb", { width: 40, height: 0.7, depth: 0.7 }, scene); bar.position.y = 29.5; bar.material = gm; bar.parent = gantry; bar.isPickable = false;
  const cb = B.MeshBuilder.CreateBox("cb", { width: 3.4, height: 2.4, depth: 2.4 }, scene); cb.position.y = 28; cb.material = M("#232a36", { s: 0.6 }); cb.parent = gantry; cb.metadata = { info: INFO.cam };
  const ln = B.MeshBuilder.CreateCylinder("ln", { diameterTop: 1.3, diameterBottom: 1.7, height: 1.4 }, scene); ln.position.y = 26.2; ln.material = M("#3b4658", { s: 0.9 }); ln.parent = gantry; ln.metadata = { info: INFO.cam };
  if (half) gantry.setEnabled(false);
  const gparts = gantry.getChildMeshes();
  for (const k of kids) k.parent = root;
  // 실험대(돌지 않는다)
  benchN = new B.TransformNode("bench", scene);
  const dt = new B.DynamicTexture("wood", { width: 512, height: 512 }, scene, true), g = dt.getContext();
  g.fillStyle = "#7a5a3c"; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#70502f" : "#836343"; g.fillRect(i * 64, 0, 62, 512); g.strokeStyle = "rgba(40,24,10,.5)"; g.lineWidth = 2; for (let k = 0; k < 3; k++) { const y = ((i * 97 + k * 173) % 512); g.beginPath(); g.moveTo(i * 64, y); g.lineTo(i * 64 + 62, y); g.stroke(); } }
  dt.update();
  const wm = new B.StandardMaterial("wm", scene); wm.diffuseTexture = dt; wm.specularColor = new C3(0.08, 0.08, 0.08); wm.emissiveColor = new C3(0.12, 0.1, 0.08);
  const bn = B.MeshBuilder.CreateBox("bn", { width: 86, height: 2, depth: 70 }, scene); bn.position.y = -8.2; bn.material = wm; bn.metadata = { info: INFO.bench }; bn.parent = benchN;
  const base = B.MeshBuilder.CreateCylinder("bs", { diameterTop: 12, diameterBottom: 16, height: 6 }, scene); base.position.y = -4.2; base.material = M("#39424f", { s: 0.5 }); base.metadata = { info: INFO.table }; base.parent = benchN;
  const ps = B.MeshBuilder.CreateBox("ps", { width: 12, height: 6, depth: 8 }, scene); ps.position.set(-32, -4.2, 22); ps.material = M("#2c3a4c", { s: 0.4 }); ps.isPickable = false; ps.parent = benchN;
  const kn = B.MeshBuilder.CreateCylinder("kn", { diameter: 2.4, height: 1 }, scene); kn.rotation.x = Math.PI / 2; kn.position.set(-32, -3.4, 17.6); kn.material = M("#7fe7ff", { e: 0.6 }); kn.isPickable = false; kn.parent = benchN;
  const bk = B.MeshBuilder.CreateCylinder("bk", { diameter: 9, height: 10, tessellation: 40 }, scene); bk.position.set(33, -2.2, -22); bk.material = M("#cfe9ff", { a: 0.28, s: 0.9 }); bk.isPickable = false; bk.parent = benchN;
  if (REAL) realize(half, { kids, tt, gparts, bn, base, ps, bk });
}
function realize(half, o) {   // 사실적으로: 사진 재질, 유리·물·얼음·금속, 그림자, 김
  const H = DEP * SC, arc = half ? 0.5 : 1, k = o.kids;
  scene.environmentTexture = keep(B.CubeTexture.CreateFromPrefilteredData("textures/studio.env", scene)); scene.environmentIntensity = 0.85; sun.intensity = 1.5; hemi.intensity = 0.55;
  ripT = rippleTex(); ripT.uScale = 10; ripT.vScale = 2;
  k[0].material = pbr({ c: "#07090c", r: 0.85 });
  k[4].material = pbr({ c: "#8cc4f0", r: 0.2, a: 0.26 }); k[5].material = pbr({ c: "#ff9470", r: 0.2, a: 0.24 }); k[6].material = pbr({ c: "#9cc0da", r: 0.2, a: 0.05 });
  for (const i of [4, 5, 6]) { k[i].material.useRadianceOverAlpha = false; k[i].material.useSpecularOverAlpha = false; k[i].material.environmentIntensity = 0.3; }
  // 수면(잔물결과 반사)
  const wt = pbr({ c: "#0c2030", r: 0.05, a: 0.16 }); wt.bumpTexture = ripT; wt.bumpTexture.level = 0.5; wt.environmentIntensity = 0.5;
  for (const [r1, r2, y] of [[0.02, RA * SC - 0.15, H * 0.96], [RA * SC + 0.15, RB * SC - 0.15, H - 0.02], [RB * SC + 0.15, RC * SC - 0.15, H * 0.96]]) {
    const m = B.MeshBuilder.CreateLathe("wt", { shape: [v3(r1, y), v3(r2, y)], tessellation: 72, arc, sideOrientation: B.Mesh.DOUBLESIDE }, scene); m.material = wt; m.isPickable = false; m.parent = root;
  }
  // 얼음: 맑은 겉과 뿌연 속
  const im = pbr({ c: "#f3fbff", r: 0.1, a: 0.5, e: 0.12 }), core = M("#ffffff", { a: 0.5, e: 0.75, s: 0.1 });
  for (const c of ices) { c.material = im; const q = B.MeshBuilder.CreateSphere("ic", { diameter: 0.62, segments: 6 }, scene); q.scaling.set(1.05, 0.9, 1.1); q.material = core; q.isPickable = false; q.parent = c; }
  // 금속 회전판·받침
  const bm = pbr({ c: "#8d949c", m: 1, r: 0.46 }); bm.albedoTexture = brushedTex(); o.tt.material = bm;
  const steel = pbr({ c: "#b9c0c9", m: 1, r: 0.3 }), dark = pbr({ c: "#1c2026", m: 0.2, r: 0.45 });
  o.gparts.forEach((m) => (m.material = /^g[pb]$/.test(m.name) ? steel : dark));
  o.base.material = pbr({ c: "#2a2f37", m: 0.7, r: 0.42 }); o.ps.material = pbr({ c: "#39414c", m: 0.3, r: 0.5 }); o.bk.material = RMT.glass;
  // 나무 탁자(사진 재질)
  const wd = pbr({ c: "#ffffff", r: 0.62 }); wd.albedoTexture = tex("textures/wood_diff.jpg", 2.4, 2); wd.bumpTexture = tex("textures/wood_nor_gl.jpg", 2.4, 2); wd.invertNormalMapY = true; o.bn.material = wd;
  // 부드러운 그림자
  sun.position = sun.direction.scale(-90);
  const sg = keep(new B.ShadowGenerator(1024, sun)); sg.useBlurExponentialShadowMap = true; sg.blurKernel = 28; sg.darkness = 0.45; sg.bias = 0.002;
  [o.tt, o.base, o.ps, o.bk, ...o.gparts, ...ices].forEach((m) => sg.addShadowCaster(m)); o.bn.receiveShadows = true;
  // 더운물에서 오르는 김
  steam = keep(new B.ParticleSystem("steam", 260, scene)); steam.particleTexture = softTex(0.5); steam.emitter = new V(0, H, 0);
  steam.startPositionFunction = (wm, p) => { const a = half ? Math.random() * Math.PI : Math.random() * 6.2832, r = rr(RB * SC + 0.5, RC * SC - 0.5); p.set(r * Math.cos(a), H * 0.96, r * Math.sin(a)); };
  steam.startDirectionFunction = (wm, d) => d.set(rr(-0.25, 0.25), 1, rr(-0.25, 0.25));
  steam.minEmitPower = 0.8; steam.maxEmitPower = 1.6; steam.minLifeTime = 2.2; steam.maxLifeTime = 4.2; steam.minSize = 1.6; steam.maxSize = 4.2; steam.emitRate = 10 + S.dT * 1.2;
  steam.color1 = new B.Color4(1, 1, 1, 0.16); steam.color2 = new B.Color4(1, 0.97, 0.94, 0.1); steam.colorDead = new B.Color4(1, 1, 1, 0); steam.blendMode = B.ParticleSystem.BLENDMODE_STANDARD; steam.gravity = new V(0, 0.25, 0); steam.start();
}
function buildSurface(th0, th1, nt) {
  const y = DEP * SC + 0.03;
  surf = gridMesh(nt, 20, (u, v, p) => { const th = lerp(th0, th1, u), r = lerp(RA, RB, v) * SC; p[0] = r * Math.cos(th); p[1] = y; p[2] = r * Math.sin(th); }, 0.8);
  surf._th0 = th0; surf._th1 = th1; surf.parent = root;
}
function paintSurface(force) {
  const heat = S.heat || force; if (ripT) { ripT.uOffset += 0.0006; ripT.vOffset += 0.0009; } if (steam) steam.emitRate = 10 + S.dT * 1.2;
  const c = surf._col, nu = surf._nu, nv = surf._nv; let k = 0;
  for (let j = 0; j <= nv; j++) { const r = lerp(RA, RB, j / nv); for (let i = 0; i <= nu; i++, k += 4) { const t = tempN(r, lerp(surf._th0, surf._th1, i / nu)); tcol(t, c, k); c[k + 3] = heat ? 1 : 0.0; } }
  surf.updateVerticesData(B.VertexBuffer.ColorKind, c); surf.visibility = heat ? 1 : 0;
}
const tv = new V(), td = new V();
function drawFlakes() {
  const y = DEP * SC + 0.09, ink = S.tr === "ink", soft = ink && inkD;
  if (inkD) { inkD.m.setEnabled(!!soft); flakes.m.setEnabled(!soft); }
  if (soft) {   // 물에 퍼지는 물감
    for (let i = 0; i < NP; i++) { const r = TR.r[i] * SC, th = TR.th[i]; tv.set(r * Math.cos(th), y, r * Math.sin(th)); inkD.set(i, tv, null, 1.5, 1, 1.5); inkD.col[i * 4] = TR.c[i * 3]; inkD.col[i * 4 + 1] = TR.c[i * 3 + 1]; inkD.col[i * 4 + 2] = TR.c[i * 3 + 2]; }
    inkD.flush(true); return;
  }
  for (let i = 0; i < NP; i++) {
    const r = TR.r[i], th = TR.th[i]; vel(r, th); const cs = Math.cos(th), sn = Math.sin(th), sp = Math.hypot(vR, vT);
    tv.set(r * SC * cs, y, r * SC * sn); td.set(vR * cs - vT * sn, 0, vR * sn + vT * cs); if (sp < 1e-6) td.set(-sn, 0, cs);
    if (ink) flakes.set(i, tv, null, 0.3, 0.05, 0.3); else flakes.set(i, tv, td, 0.075, clamp(sp * 42, 0.1, 1.5), 0.075);
    if (ink) { flakes.col[i * 4] = TR.c[i * 3]; flakes.col[i * 4 + 1] = TR.c[i * 3 + 1]; flakes.col[i * 4 + 2] = TR.c[i * 3 + 2]; } else { const b = REAL ? Math.min(1, 0.6 + 0.9 * Math.abs(Math.sin(th * 1.5 + i * 1.7 + S.phi)) ** 12 + 0.22 * ((i * 7) % 10) / 10) : 0.72 + 0.28 * ((i * 7) % 10) / 10; flakes.col[i * 4] = b; flakes.col[i * 4 + 1] = b; flakes.col[i * 4 + 2] = b * 1.02; }
  }
  flakes.flush(true);
}
const VIEWS = { lab: [v3(0, 5, 0), 62, -1.15, 1.02], cam: [v3(0, 9, 0), 45, -Math.PI / 2, 0.02], co: [v3(0, 5, 0), 44, -Math.PI / 2, 0.82] };
function setView(v, tween) {
  S.view = v; const c = VIEWS[v];
  const a1 = c[2] + (v === "lab" ? 0 : S.phi);   // 함께 도는 시점은 회전판에 대해 늘 같은 방향에서 본다
  if (tween) { const d = camera.alpha - a1; camera.alpha = a1 + Math.atan2(Math.sin(d), Math.cos(d)); camTo(c[0], c[1], a1, c[3], 800); } else setCam([c[0], c[1], a1, c[3]]);
  if (gantry) gantry.setEnabled(v !== "cam");
  document.querySelectorAll("[data-view]").forEach((b) => b.classList.toggle("on", b.dataset.view === v));
}
function buildTank() {
  buildApparatus(false); buildSurface(0, 6.2832, 144);
  const bx = B.MeshBuilder.CreateBox("fl", { size: 1 }, scene); bx.parent = root; flakes = new Dyn(bx, NP, "#ffffff", INFO.flake, UNLIT); flakes.m.isPickable = false;
  if (REAL) { const q = B.MeshBuilder.CreateGround("ink", { width: 1, height: 1 }, scene); q.parent = root; const im = keep(new B.StandardMaterial("inkm", scene)); im.disableLighting = true; im.emissiveColor = C3.White(); im.diffuseColor = C3.Black(); im.specularColor = C3.Black(); im.opacityTexture = softTex(0.62); im.disableDepthWrite = true; im.backFaceCulling = false; inkD = new Dyn(q, NP, "#ffffff", null, im); }
  camera.lowerRadiusLimit = 8; camera.upperRadiusLimit = 110;
  tag("얼음물 <b>극</b>", () => wp(0, 0, 12.6), "hot"); tag("더운물 <b>적도</b>", () => wp((RB + RC) / 2, 2.4, 12.4), "na");
  tag("실험 물 (중위도 대기)", () => (S.view === "cam" ? null : wp(RM, 4.2, 11.6)), "dim");
  tag("회전판에 고정한 카메라", () => (S.view === "cam" ? null : wp(0, 0, 30.5)), "dim");
  tag("회전 방향 ↺", () => wp(0.2, 5.4, 0.4), "dim");
  tag("기압골<small> (찬물이 바깥으로)</small>", () => waveTag(0), "k"); tag("기압마루<small> (더운물이 안으로)</small>", () => waveTag(1), "na");
  tag("제트류", () => waveTag(2), "big");
  setView(S.view); S.dirty = true;
}
function domMode() { let b = 0, k = 0; for (let m = 1; m < NM; m++) if (S.A[m] > b) { b = S.A[m]; k = m; } return k; }
function waveTag(kind) {
  if (S.P.reg === "sym" || S.wf < 0.45) return null;
  if (S.P.reg === "irr" && kind < 2) return null;
  const m = domMode(), th = (S.ph[m] + (kind === 1 ? Math.PI : kind === 2 ? Math.PI / 2 : 0)) / m + (kind === 2 ? 0 : 0);
  eta(th); return wp(RM + etaC * (kind === 2 ? 1 : 1.25), th, 11.4);
}
function updTank(t, dt) {
  const phi0 = S.phi; simStep(dt); frameConst();
  if (TL.playing) stepTracers(dt * S.spd);
  root.rotation.y = -S.phi; if (S.view !== "lab") { camera.alpha += S.phi - phi0; if (camTw) camTw.to.a += S.phi - phi0; }
  for (const c of ices) { c.position.y = c._y + 0.08 * Math.sin(S.t * 0.25 + c._p); }
  paintSurface(); drawFlakes(); refreshUI();
}
// ───────── 화면 글과 그래프 ─────────
const REGN = { sym: "축대칭 순환 (해들리 순환형)", wave: "규칙적인 파동 (편서풍 파동형)", irr: "불규칙한 파동 (난류)" };
function capText() {
  const P = S.P;
  if (P.reg === "sym") return `<span class="st">축대칭 순환</span>회전이 느리거나 온도 차가 크면 파동이 생기지 않는다. 수면의 물은 회전 방향으로 돌면서 <b>차가운 가운데로</b> 모여들어 가라앉고, 바닥에서는 바깥으로 흘러 떠오른다. 저위도의 <b>해들리 순환</b>과 같다.`;
  if (P.reg === "wave") return `<span class="st">편서풍 파동 — 파수 ${P.mSel}</span>회전이 빨라지면 축대칭 흐름이 불안정해져 <b>파동</b>이 자란다(경압 불안정). 좁고 빠른 흐름(<b>제트류</b>)이 구불구불 흐르며, 찬물은 바깥으로 더운물은 안으로 혀처럼 뻗어 열을 나른다.`;
  return `<span class="st">불규칙한 파동</span>회전이 아주 빠르면 작은 소용돌이가 여럿 생기고 모양이 계속 바뀐다. 규칙적인 파동은 사라지지만 소용돌이들이 여전히 안팎으로 열을 나른다.`;
}
const fmtE = (x) => { const e = Math.floor(Math.log10(x)), m = x / 10 ** e; return `${m.toFixed(1)}×10<sup>${e}</sup>`; };
const omOfX = (x) => OM0 * (OM1 / OM0) ** x, xOfOm = (o) => Math.log(o / OM0) / Math.log(OM1 / OM0);
let uiT = 0, lastCap = "";
function refreshUI() {
  const P = S.P, now = performance.now();
  if (S.dirty) {
    const c = capText(); if (c !== lastCap || !$("cap").innerHTML) { $("cap").innerHTML = c; lastCap = c; }
    const set = (id, v) => { const e = $(id); if (e) e.innerHTML = v; };
    set("vOm", `${(P.om * 9.5493).toFixed(1)} 회/분`); set("vDT", `${P.dT.toFixed(0)} ℃`);
    if ($("sOm") && document.activeElement !== $("sOm")) $("sOm").value = xOfOm(S.om); if ($("sDT") && document.activeElement !== $("sDT")) $("sDT").value = S.dT;
    set("stPer", `${(6.2832 / P.om).toFixed(1)} s`); set("stRo", P.Ro < 0.1 ? P.Ro.toFixed(3) : P.Ro.toFixed(2)); set("stTa", fmtE(P.Ta));
    set("stReg", P.reg === "sym" ? "축대칭" : P.reg === "wave" ? "파동" : "불규칙"); set("stM", P.reg === "wave" ? P.mSel : P.reg === "irr" ? "여러 개" : "–"); set("stU", `${(P.U * 100).toFixed(1)} cm/s`);
    drawRegime(); drawGrowth(); drawHeat(); S.dirty = false;
  }
  if (now - uiT > 250) { uiT = now; const e = $("stT"); if (e) { const s = Math.floor(S.t); e.textContent = `${Math.floor(s / 60)}분 ${String(s % 60).padStart(2, "0")}초`; } const w = $("stW"); if (w) w.textContent = `${Math.round(S.wf * 100)} %`; if ($("heat")) drawHeat(); }
}
function setCond(om, dT) { S.om = clamp(om, OM0, OM1); S.dT = clamp(dT, DT0, DT1); S.P = phys(S.om, S.dT); S.dirty = true; }
function findOm(target, dT) {   // 그 온도 차에서 원하는 영역이 되는 회전 속도
  const hit = []; for (let x = 0; x <= 1.0001; x += 0.004) { const p = phys(omOfX(x), dT); const k = p.reg === "wave" ? p.mSel : p.reg; if (k === target) hit.push(x); }
  return hit.length ? omOfX(target === "irr" ? hit[Math.floor(hit.length * 0.45)] : target === "sym" ? hit[Math.floor(hit.length * 0.55)] : hit[Math.floor(hit.length / 2)]) : S.om;
}
function ctrlCard() {
  return `<section class="card"><h3>조건 바꾸기</h3>
    <div class="row"><span>회전 속도</span><input id="sOm" type="range" min="0" max="1" step="0.002" value="${xOfOm(S.om)}" aria-label="회전 속도"><b id="vOm"></b></div>
    <div class="row"><span>안팎 온도 차</span><input id="sDT" type="range" min="${DT0}" max="${DT1}" step="1" value="${S.dT}" aria-label="온도 차"><b id="vDT"></b></div>
    <div class="opts"><span class="lab">바로 가기</span><button data-pre="sym">축대칭</button><button data-pre="2">파수 2</button><button data-pre="3">파수 3</button><button data-pre="4">파수 4</button><button data-pre="5">파수 5</button><button data-pre="irr">불규칙</button></div>
    <div class="opts"><span class="lab">실험 빠르기</span><button data-spd="1">×1</button><button data-spd="4">×4</button><button data-spd="16">×16</button><button id="mix" title="물을 고르게 섞고 처음부터">⟲ 다시 섞기</button></div>
    <p style="font-size:12.5px">조건을 바꾸면 파동이 새로 자라는 데 실제로 수십 초~몇 분이 걸린다. 빠르기를 올려 기다린다. 스페이스: 멈춤/계속</p></section>`;
}
function viewCard() {
  return `<section class="card"><h3>보는 방법</h3>
    <div class="opts"><span class="lab">시점</span><button data-view="cam">회전판 카메라</button><button data-view="co">함께 돌며 비스듬히</button><button data-view="lab">실험실에서</button></div>
    <div class="opts"><span class="lab">추적자</span><button data-tr="al">알루미늄 가루</button><button data-tr="ink">잉크 (처음 자리의 색)</button></div>
    <div class="opts"><span class="lab">수면</span><button data-heat="0">실제처럼</button><button data-heat="1">온도 색</button></div>
    ${lg([["#2a4dff", "찬물"], ["#40d1ff", ""], ["#ffd94d", ""], ["#ff4a3b", "더운물"]])}</section>`;
}
function statCard() {
  return `<section class="card"><h3>지금 값</h3><div class="stats">
    <div><small>회전 주기</small><b id="stPer"></b></div><div><small>열 로스비 수 Ro<sub>T</sub></small><b id="stRo"></b></div><div><small>테일러 수 Ta</small><b id="stTa"></b></div>
    <div><small>흐름의 모양</small><b id="stReg"></b></div><div><small>파수</small><b id="stM"></b></div><div><small>수면 최대 유속</small><b id="stU"></b></div>
    <div><small>실험 시간</small><b id="stT"></b></div><div><small>파동의 발달</small><b id="stW"></b></div><div><small>물 깊이·고리 너비</small><b>10 · 7.5 cm</b></div></div></section>`;
}
function bindCtrl() {
  const on = (sel, f) => document.querySelectorAll(sel).forEach((b) => (b.onclick = () => f(b)));
  if ($("sOm")) $("sOm").oninput = (e) => setCond(omOfX(+e.target.value), S.dT);
  if ($("sDT")) $("sDT").oninput = (e) => setCond(S.om, +e.target.value);
  on("[data-pre]", (b) => { const k = b.dataset.pre; setCond(findOm(/^\d$/.test(k) ? +k : k, S.dT), S.dT); });
  const mark = () => { document.querySelectorAll("[data-spd]").forEach((b) => b.classList.toggle("on", +b.dataset.spd === S.spd)); document.querySelectorAll("[data-tr]").forEach((b) => b.classList.toggle("on", b.dataset.tr === S.tr)); document.querySelectorAll("[data-heat]").forEach((b) => b.classList.toggle("on", (b.dataset.heat === "1") === S.heat)); document.querySelectorAll("[data-view]").forEach((b) => b.classList.toggle("on", b.dataset.view === S.view)); };
  on("[data-spd]", (b) => { S.spd = +b.dataset.spd; mark(); }); on("[data-tr]", (b) => { S.tr = b.dataset.tr; mark(); }); on("[data-heat]", (b) => { S.heat = b.dataset.heat === "1"; mark(); });
  on("[data-view]", (b) => setView(b.dataset.view, true)); if ($("mix")) $("mix").onclick = resetWater;
  const cv = $("regime"); if (cv) cv.onclick = (e) => { const r = cv.getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * cv.width, y = ((e.clientY - r.top) / r.height) * cv.height; const Ta = 10 ** RG.ix(x), Ro = 10 ** RG.iy(y); const om = Math.sqrt((Ta * NU * NU * DEP) / (4 * LG ** 5)); setCond(om, (Ro * om * om * LG * LG) / (G0 * DEP * ALPHA)); };
  mark(); S.dirty = true; lastCap = "";
}
// 영역도: 가로 log Ta, 세로 log Ro_T
const RG = { L: 100, R: 740, T: 20, Bm: 590, x0: 5, x1: 10, y0: -2.6, y1: 2.6, img: null };
RG.X = (lx) => RG.L + ((RG.R - RG.L) * (lx - RG.x0)) / (RG.x1 - RG.x0); RG.Y = (ly) => RG.Bm - ((RG.Bm - RG.T) * (ly - RG.y0)) / (RG.y1 - RG.y0);
RG.ix = (x) => RG.x0 + ((x - RG.L) / (RG.R - RG.L)) * (RG.x1 - RG.x0); RG.iy = (y) => RG.y0 + ((RG.Bm - y) / (RG.Bm - RG.T)) * (RG.y1 - RG.y0);
const RCOL = { sym: "#22364f", 2: "#1f6f6a", 3: "#2f9a62", 4: "#8fb64a", 5: "#d9b443", irr: "#a8506c" };
const condOf = (lTa, lRo) => { const om = Math.sqrt((10 ** lTa * NU * NU * DEP) / (4 * LG ** 5)); return [om, (10 ** lRo * om * om * LG * LG) / (G0 * DEP * ALPHA)]; };
function regimeImage() {
  const c = document.createElement("canvas"); c.width = 760; c.height = 680; const g = c.getContext("2d"), st = 4;
  for (let x = RG.L; x < RG.R; x += st) for (let y = RG.T; y < RG.Bm; y += st) { const [om, dT] = condOf(RG.ix(x + st / 2), RG.iy(y + st / 2)), p = phys(om, dT); g.fillStyle = RCOL[p.reg === "wave" ? p.mSel : p.reg]; g.fillRect(x, y, st, st); }
  return c;
}
function drawRegime() {
  const cv = $("regime"); if (!cv) return; const g = cv.getContext("2d"), P = S.P; if (!RG.img) RG.img = regimeImage();
  g.clearRect(0, 0, cv.width, cv.height); g.drawImage(RG.img, 0, 0);
  // 점성이 지배하는 왼쪽(실험으로 알려진 아래 축대칭 영역)
  g.fillStyle = "rgba(10,18,30,.62)"; g.fillRect(RG.L, RG.T, RG.X(5.27) - RG.L, RG.Bm - RG.T);
  g.strokeStyle = "rgba(255,255,255,.5)"; g.setLineDash([6, 6]); g.lineWidth = 1.5; g.beginPath(); g.moveTo(RG.X(5.27), RG.T); g.lineTo(RG.X(5.27), RG.Bm); g.stroke(); g.setLineDash([]);
  // 이 수조로 만들 수 있는 범위
  const cs = [[OM0, DT0], [OM0, DT1], [OM1, DT1], [OM1, DT0]].map(([o, d]) => { const p = phys(o, d); return [RG.X(Math.log10(p.Ta)), RG.Y(Math.log10(p.Ro))]; });
  g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 2; g.beginPath(); cs.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.stroke();
  // 축
  g.font = "27px 'Noto Sans KR', sans-serif"; g.fillStyle = "#a9b9cc"; g.textAlign = "center";
  for (let e = 5; e <= 10; e++) { g.fillText("10", RG.X(e) - 6, RG.Bm + 36); g.font = "19px sans-serif"; g.fillText(String(e), RG.X(e) + 18, RG.Bm + 22); g.font = "27px 'Noto Sans KR', sans-serif"; }
  g.textAlign = "right"; for (const [v, s] of [[-2, "0.01"], [-1, "0.1"], [0, "1"], [1, "10"], [2, "100"]]) { g.fillText(s, RG.L - 8, RG.Y(v) + 7); g.strokeStyle = "rgba(255,255,255,.1)"; g.lineWidth = 1; g.beginPath(); g.moveTo(RG.L, RG.Y(v)); g.lineTo(RG.R, RG.Y(v)); g.stroke(); }
  g.strokeStyle = "#a9b9cc"; g.lineWidth = 1.5; g.strokeRect(RG.L, RG.T, RG.R - RG.L, RG.Bm - RG.T);
  g.textAlign = "center"; g.fillStyle = "#c9d6e6"; g.fillText("테일러 수 Ta  (회전이 빠를수록 →)", (RG.L + RG.R) / 2, RG.Bm + 76);
  g.save(); g.translate(26, (RG.T + RG.Bm) / 2); g.rotate(-Math.PI / 2); g.fillText("열 로스비 수 Ro_T", 0, 0); g.restore();
  // 영역 이름
  g.font = "700 28px 'Noto Sans KR', sans-serif"; g.fillStyle = "#e6eef8"; g.fillText("축대칭 순환", RG.X(7.6), RG.Y(1.6));
  g.fillStyle = "#0c1a14"; g.font = "700 25px 'Noto Sans KR', sans-serif";
  for (const m of [2, 3, 4, 5]) { let lo = 9, hi = -9; for (let ly = -2.5; ly < 1; ly += 0.01) { const [om, dT] = condOf(8.6, ly), p = phys(om, dT); if (p.reg === "wave" && p.mSel === m) { lo = Math.min(lo, ly); hi = Math.max(hi, ly); } } if (hi > lo) if (hi - lo > 0.2) g.fillText("파수 " + m, RG.X(9.3), RG.Y((lo + hi) / 2) + 9); }
  g.fillStyle = "#fff"; g.font = "700 28px 'Noto Sans KR', sans-serif"; g.fillText("불규칙한 파동", RG.X(8.2), RG.Y(-1.9));
  g.font = "22px 'Noto Sans KR', sans-serif"; g.fillStyle = "#c9d6e6"; g.save(); g.translate(RG.X(5.13), (RG.T + RG.Bm) / 2); g.rotate(-Math.PI / 2); g.fillText("점성이 커서 파동이 없음", 0, 7); g.restore();
  g.textAlign = "left"; g.fillText("흰 테두리: 이 수조로 만들 수 있는 범위", RG.L + 78, RG.T + 30);
  // 같은 온도 차에서 회전만 바꿀 때 지나는 길과 지금 위치
  const a = phys(OM0, S.dT), b = phys(OM1, S.dT);
  g.strokeStyle = "rgba(255,255,255,.9)"; g.setLineDash([3, 7]); g.lineWidth = 2; g.beginPath(); g.moveTo(RG.X(Math.log10(a.Ta)), RG.Y(Math.log10(a.Ro))); g.lineTo(RG.X(Math.log10(b.Ta)), RG.Y(Math.log10(b.Ro))); g.stroke(); g.setLineDash([]);
  const px = RG.X(Math.log10(P.Ta)), py = RG.Y(Math.log10(P.Ro));
  g.fillStyle = "#ff4b3a"; g.strokeStyle = "#fff"; g.lineWidth = 3; g.beginPath(); g.arc(px, py, 10, 0, 6.2832); g.fill(); g.stroke();
  g.fillStyle = "#fff"; g.font = "700 25px 'Noto Sans KR', sans-serif"; g.textAlign = px > 600 ? "right" : "left"; g.fillText("지금", px + (px > 600 ? -16 : 16), py - 12); g.textAlign = "left";
}
function drawGrowth() {
  const cv = $("growth"); if (!cv) return; const g = cv.getContext("2d"), W = cv.width, H = cv.height, P = S.P; g.clearRect(0, 0, W, H);
  const L = 86, R = W - 16, T = 40, Bm = H - 78, n = 12; let mx = 0.05; for (let m = 1; m <= n; m++) mx = Math.max(mx, P.gr[m]); mx *= 1.15;
  const bw = (R - L) / n, Y = (v) => Bm - ((Bm - T) * Math.max(0, v)) / mx;
  g.fillStyle = "rgba(127,231,255,.1)"; g.fillRect(L + (MMIN - 1) * bw, T - 8, (MMAX - MMIN + 1) * bw, Bm - T + 8);
  g.font = "24px 'Noto Sans KR', sans-serif"; g.textAlign = "center";
  for (let m = 1; m <= n; m++) { const s = P.gr[m], x = L + (m - 1) * bw; g.fillStyle = P.reg !== "sym" && m === P.mSel && P.reg === "wave" ? "#ff9a5a" : s > 0 ? (m >= MMIN && m <= MMAX ? "#7fe7ff" : "#51708c") : "#33465c"; if (s > 0) g.fillRect(x + 6, Y(s), bw - 12, Bm - Y(s)); else g.fillRect(x + 6, Bm - 3, bw - 12, 3); g.fillStyle = "#a9b9cc"; g.fillText(String(m), x + bw / 2, Bm + 30); }
  g.strokeStyle = "#a9b9cc"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(L, T - 8); g.lineTo(L, Bm); g.lineTo(R, Bm); g.stroke();
  g.textAlign = "right"; g.fillStyle = "#7c8ea4"; g.fillText(mx.toFixed(2), L - 8, T + 6); g.fillText("0", L - 8, Bm + 6);
  g.textAlign = "left"; g.fillStyle = "#c9d6e6"; g.fillText("자라는 빠르기 (1/s)", L + 8, 24); g.textAlign = "right"; g.fillText("파수 (수조 한 바퀴의 파동 수)", R, H - 8);
  g.textAlign = "center"; g.fillStyle = "#7fe7ff"; g.font = "22px 'Noto Sans KR', sans-serif"; g.fillText("이 수조에 들어가는 파수", L + (MMIN - 1 + (MMAX - MMIN + 1) / 2) * bw, T + 14); g.textAlign = "left";
}
function drawHeat() {
  const cv = $("heat"); if (!cv) return; const g = cv.getContext("2d"), W = cv.width, H = cv.height; g.clearRect(0, 0, W, H);
  const w = S.wf, L = 270, R = W - 80, bars = [["축대칭 순환 (뒤집힘)", 1 - 0.85 * w, "#7cc4ff"], ["파동 (소용돌이)", w, "#ff9a5a"]];
  g.font = "25px 'Noto Sans KR', sans-serif";
  bars.forEach(([n, v, c], i) => { const y = 14 + i * 66; g.fillStyle = "#c9d6e6"; g.textAlign = "right"; g.fillText(n, L - 12, y + 34); g.fillStyle = "rgba(255,255,255,.07)"; g.fillRect(L, y, R - L, 48); g.fillStyle = c; g.fillRect(L, y, (R - L) * clamp(v), 48); g.textAlign = "left"; g.fillStyle = "#e6eef8"; g.fillText(v > 0.66 ? "큼" : v > 0.25 ? "중간" : "작음", R + 10, y + 34); });
}
// ───────── ③ 단면 ─────────
let sec = [], secP, secW, twA = [];
function secT(x, z, w) {   // 단면의 온도(0~1): 축대칭일 때는 거의 수평, 파동일 때는 기울어진 등온면 — 개념 그림
  const sx = lerp(0.22, 0.62, w), sz = lerp(0.95, 0.62, w), bl = lerp(0.3, 0.12, w);
  return clamp(0.5 + sx * (x - 0.5) + sz * (z - 0.5) + bl * Math.exp(-(1 - x) / 0.07) - bl * Math.exp(-x / 0.07));
}
function buildSection() {
  buildApparatus(true); buildSurface(0, Math.PI, 72); const H = DEP * SC;
  sec = [-1, 1].map((sg) => { const m = gridMesh(120, 80, (u, v, p) => { p[0] = sg * lerp(RA, RB, u) * SC; p[1] = 0.05 + v * (H - 0.05); p[2] = -0.03; }, 1); m.metadata = { info: INFO.sect }; m.isPickable = true; m._sg = sg; return m; });
  // 얼음물·더운물 단면
  for (const [x0, x1, hex] of [[-RA, RA, "#8fcaff"], [RB, RC, "#ff8a5c"], [-RC, -RB, "#ff8a5c"]]) { const p = B.MeshBuilder.CreatePlane("sp", { width: (x1 - x0) * SC - 0.3, height: H * 0.96 }, scene); p.position.set(((x0 + x1) / 2) * SC, H * 0.48, -0.02); p.material = M(hex, { a: 0.75, e: 0.55 }); p.isPickable = false; }
  if (REAL) { const gp = B.MeshBuilder.CreatePlane("cutg", { width: 2 * RC * SC, height: H + 1.6 }, scene); gp.position.set(0, (H + 1.6) / 2, -0.07); gp.material = RMT.glass; gp.isPickable = false; }
  const sp = sphereM(8); secP = new Dyn(sp, 240, "#ffffff", null, UNLIT);
  secP.u = Float32Array.from({ length: 240 }, () => Math.random());
  twA = [];
  for (const sg of [-1, 1]) for (let k = 0; k < 5; k++) {
    const z = 0.14 + 0.19 * k, n = new B.TransformNode("tw", scene); n.position.set(sg * RM * SC, z * H, 0);
    const sh = B.MeshBuilder.CreateCylinder("ts", { diameter: 0.28, height: 1 }, scene), hd = B.MeshBuilder.CreateCylinder("th", { diameterTop: 0, diameterBottom: 0.8, height: 1.1 }, scene);
    sh.rotation.x = Math.PI / 2; hd.rotation.x = Math.PI / 2; sh.parent = n; hd.parent = n; sh.material = hd.material = M("#ffffff", { e: 0.7 }); sh.metadata = hd.metadata = { info: INFO.tw }; n._sh = sh; n._hd = hd; n._z = z; n._sg = sg; twA.push(n);
  }
  camera.lowerRadiusLimit = 8; camera.upperRadiusLimit = 90;
  tag("차가운 안쪽 벽 <b>극</b>", v3(0, 13.6, 0), "hot"); tag("따뜻한 바깥벽 <b>적도</b>", v3(14.3, 12.3, 0), "na"); tag("따뜻한 바깥벽 <b>적도</b>", v3(-14.3, 12.3, 0), "na");
  tag("온도풍: 위로 갈수록 빠른 흐름", () => v3(RM * SC, 11.2, -3), "dim");
  tag("뒤집힘 순환 (해들리 순환형)", () => (S.wf < 0.5 ? v3(-RM * SC, 5, -0.4) : null), "big");
  tag("기울어진 등온면을 따라 엇갈려 흐른다", () => (S.wf >= 0.5 ? v3(-RM * SC, 5, -0.4) : null), "big");
  tag("수면의 파동", () => (S.wf >= 0.5 ? v3(0, 9.4, 10) : null), "dim");
  S.dirty = true;
}
const sp3 = new V();
function updSection(t, dt) {
  simStep(dt); frameConst(); S.phi = 0; root.rotation.y = 0; paintSurface(true);
  const w = S.wf, H = DEP * SC, P = S.P;
  for (const m of sec) { const c = m._col; let k = 0; for (let j = 0; j <= m._nv; j++) for (let i = 0; i <= m._nu; i++, k += 4) { const T = secT(i / m._nu, j / m._nv, w); tcol(T, c, k); const fr = Math.abs(((T * 9) % 1) - 0.5); const dk = 1 - 0.55 * smooth(0.36, 0.5, fr); c[k] *= dk; c[k + 1] *= dk; c[k + 2] *= dk; } m.updateVerticesData(B.VertexBuffer.ColorKind, c); }
  const tmp = [0, 0, 0], sdt = TL.playing ? dt * S.spd : 0;
  for (let i = 0; i < 240; i++) {
    const sg = i % 2 ? 1 : -1, slant = i % 4 >= 2; let x, z, vis;
    secP.u[i] = (secP.u[i] + sdt * (slant ? 0.012 : 0.008) * (0.6 + P.dT / 40)) % 1; const u = secP.u[i];
    if (!slant) { const a = 6.2832 * u, ca = Math.cos(a), sa = Math.sin(a), q = 0.55, rad = 0.28 + 0.14 * ((i * 13) % 7) / 6; x = 0.5 + rad * Math.sign(ca) * Math.abs(ca) ** q; z = 0.5 + rad * Math.sign(sa) * Math.abs(sa) ** q; vis = 1 - w; }
    else { const warm = i % 8 >= 4, o = 0.05 * (((i * 7) % 5) - 2) / 2; if (warm) { x = lerp(0.92, 0.08, u); z = lerp(0.32, 0.9, u) + o; } else { x = lerp(0.08, 0.92, u); z = lerp(0.68, 0.1, u) + o; } vis = w * Math.sin(Math.PI * u) ** 0.5; }
    if (vis < 0.05) { secP.hide(i); continue; }
    sp3.set(sg * lerp(RA, RB, x) * SC, 0.05 + clamp(z, 0.03, 0.97) * (H - 0.05), -0.25); secP.set(i, sp3, null, 0.34 * Math.sqrt(vis));
    tcol(secT(x, clamp(z), w), tmp, 0); secP.setCol(i, [lerp(tmp[0], 1, 0.35), lerp(tmp[1], 1, 0.35), lerp(tmp[2], 1, 0.35)]);
  }
  secP.flush(true);
  for (const n of twA) { const len = Math.max(0.15, P.U * 100 * n._z * 1.5); n._sh.scaling.y = len; n._hd.rotation.x = n._sg * Math.PI / 2; if (n._sg > 0) { n._sh.position.z = -1.2 - len / 2; n._hd.position.z = -0.65; } else { n._sh.position.z = -0.1 - len / 2; n._hd.position.z = -(len + 0.6); } }
  refreshUI();
}
// ───────── ④ 지구의 편서풍 파동 ─────────
const ER = 10, EW = { s: 1 }; let E = {};
const D2R = Math.PI / 180;
function LL(lat, lon, h, o) { const c = Math.cos(lat * D2R), r = ER * h; o = o || new V(); o.set(r * c * Math.cos(lon * D2R), r * Math.sin(lat * D2R), EW.s * r * c * Math.sin(lon * D2R)); return o; }
const ES = { m: 5 };
const ST4 = [
  { t0: 0, n: "북극에서 본 중위도", d: "북극 위에서 내려다본 북반구이다. 지구는 <b>반시계 방향(서 → 동)</b>으로 자전한다. 극은 차고 적도는 따뜻해서 남북으로 온도 차가 있다. 수조의 얼음물과 더운물에 해당한다." },
  { t0: 8, n: "편서풍과 제트류", d: "중위도 상공에는 서쪽에서 동쪽으로 <b>편서풍</b>이 분다. 위로 갈수록 빨라져 대류권 계면 부근에서 좁고 빠른 <b>제트류</b>가 된다(온도풍). 수조 수면의 빠른 흐름과 같다." },
  { t0: 16, n: "편서풍 파동", d: "남북 온도 차가 커지면 편서풍이 남북으로 굽이치는 <b>편서풍 파동</b>이 된다. 저위도 쪽으로 내려온 곳이 <b>기압골</b>, 고위도 쪽으로 올라간 곳이 <b>기압마루</b>이다." },
  { t0: 25, n: "남북 열 수송", d: "기압골 서쪽에서는 <b>찬 공기가 저위도로</b>, 동쪽에서는 <b>따뜻한 공기가 고위도로</b> 움직인다. 이렇게 파동이 저위도의 남는 에너지를 고위도로 나른다." },
  { t0: 34, n: "지상의 날씨", d: "기압골의 <b>동쪽</b> 지상에서는 공기가 모여 올라가 <b>온대 저기압</b>이 발달하고, <b>서쪽</b> 지상에는 <b>고기압</b>이 발달한다. 파동이 서 → 동으로 움직이며 날씨도 함께 바뀐다." },
];
const jetLat = (lon, t, amp) => 52 - amp * (11 * Math.cos(ES.m * (lon - 4 * t) * D2R) + 2.5 * Math.cos((ES.m - 1) * (lon - 2.4 * t) * D2R + 1));
const jetDer = (lon, t, amp) => amp * (11 * ES.m * Math.sin(ES.m * (lon - 4 * t) * D2R) + 2.5 * (ES.m - 1) * Math.sin((ES.m - 1) * (lon - 2.4 * t) * D2R + 1)) * D2R;   // d(lat)/d(lon) (도/도)
function buildEarth() {
  cleanFX(); hemi.intensity = 1.05;
  const e = B.MeshBuilder.CreateSphere("earth", { diameter: 2 * ER, segments: 72 }, scene), em = new B.StandardMaterial("em", scene);
  em.diffuseTexture = new B.Texture("textures/earth.jpg", scene); em.specularColor = new C3(0.06, 0.06, 0.08); em.emissiveColor = new C3(0.22, 0.22, 0.24); e.material = em; e.metadata = { info: INFO.earth };
  e.rotation.z = Math.PI;   // 기본 구는 남극이 위로 온다 → 뒤집어 북극을 위로(경도는 LL 과 맞춤)
  const at = B.MeshBuilder.CreateSphere("at", { diameter: 2 * ER * 1.045, segments: 48 }, scene), am = new B.StandardMaterial("am", scene); am.diffuseColor = C3.FromHexString("#4aa3ff"); am.alpha = 0.10; am.emissiveColor = C3.FromHexString("#2a6fd0"); am.specularColor = C3.Black(); at.material = am; at.isPickable = false;
  if (REAL) {   // 사실적으로: 지형 요철, 바다 반짝임, 구름층, 대기 테두리, 별
    hemi.intensity = 0.8; sun.intensity = 1.25; sun.direction.set(0.55, -0.62, -0.5); sun.direction.normalize();
    em.diffuseTexture.dispose(); em.diffuseTexture = tex("textures/earth.jpg"); em.bumpTexture = tex("textures/earth_normal.jpg"); em.bumpTexture.level = 1.4; em.specularTexture = tex("textures/earth_specular.png"); em.specularColor = new C3(0.75, 0.72, 0.62); em.specularPower = 28; em.emissiveColor = new C3(0.1, 0.1, 0.11); keep(em);
    cloudN = new B.TransformNode("cloudN", scene);
    const cl = B.MeshBuilder.CreateSphere("clouds", { diameter: 2 * ER * 1.007, segments: 64 }, scene), cm = keep(new B.StandardMaterial("cm", scene));
    cm.diffuseColor = C3.White(); cm.emissiveColor = new C3(0.42, 0.42, 0.44); cm.specularColor = C3.Black(); cm.opacityTexture = tex("textures/earth_clouds.jpg"); cm.opacityTexture.getAlphaFromRGB = true; cm.alpha = 0.85;
    cl.material = cm; cl.rotation.z = Math.PI; cl.parent = cloudN; cl.isPickable = false;
    at.dispose();
    for (const [k, al] of [[1.025, 0.3], [1.05, 0.17], [1.085, 0.08]]) {   // 푸른 대기 테두리(뒤쪽 면만 그려 가장자리에만 보인다)
      const rim = B.MeshBuilder.CreateSphere("rim", { diameter: 2 * ER * k, segments: 48, sideOrientation: B.Mesh.BACKSIDE }, scene), rm = keep(new B.StandardMaterial("rm", scene));
      rm.disableLighting = true; rm.diffuseColor = C3.Black(); rm.specularColor = C3.Black(); rm.emissiveColor = C3.FromHexString("#5fb2ff"); rm.alpha = al; rim.material = rm; rim.isPickable = false;
    }
    const sk = B.MeshBuilder.CreateSphere("sky", { diameter: 900, segments: 24, sideOrientation: B.Mesh.BACKSIDE }, scene), sm = keep(new B.StandardMaterial("skm", scene));
    sm.disableLighting = true; sm.diffuseColor = C3.Black(); sm.specularColor = C3.Black(); sm.emissiveTexture = tex("textures/stars.jpg"); sm.emissiveColor = C3.Black(); sm.emissiveTexture.level = 1.6; sk.material = sm; sk.isPickable = false; sk.infiniteDistance = true;
  }
  // 찬 공기(극 쪽) 덮개
  const NL = 180, NRg = 8; E.NL = NL; E.NRg = NRg;
  E.cap = gridMesh(NL, NRg, (u, v, p) => { const q = LL(lerp(90, 52, v), u * 360, 1.012); p[0] = q.x; p[1] = q.y; p[2] = q.z; }, 0.42); E.cap.metadata = { info: INFO.cold }; E.cap.isPickable = true;
  E.pos = new Float32Array((NL + 1) * (NRg + 1) * 3);
  E.path = []; for (let i = 0; i <= 240; i++) E.path.push(new V());
  E.jet = null; E.jm = M("#fff3b0", { e: 0.95 });
  const bx = B.MeshBuilder.CreateBox("jp", { size: 1 }, scene); E.fl = new Dyn(bx, 520, "#ffffff", null, UNLIT);
  E.lon = Float32Array.from({ length: 520 }, () => Math.random() * 360); E.off = Float32Array.from({ length: 520 }, () => gauss() * 2.2);
  const sh = cylM(8), hd = B.MeshBuilder.CreateCylinder("ah", { diameterTop: 0, diameterBottom: 1, height: 1, tessellation: 12 }, scene);
  E.as = new Dyn(sh, 16, "#ffffff", null, UNLIT); E.ah = new Dyn(hd, 16, "#ffffff", null, UNLIT);
  camera.lowerRadiusLimit = 13; camera.upperRadiusLimit = 60;
  E.t = 0;
  for (let k = 0; k < ES.m; k++) {
    tag("기압골", () => etag(k, 0, 0), "k"); tag("기압마루", () => etag(k, 0.5, 0), "na");
    tag("저", () => etag(k, 0.25, 1), "low"); tag("고", () => etag(k, -0.25, 2), "high");
  }
  tag("북극", LL(90, 0, 1.03), "dim"); tag("찬 공기", () => LL(74, 200 + 4 * E.t, 1.04), "hot"); tag("따뜻한 공기", () => (stageIdx(TL.t) >= 0 ? LL(24, 150, 1.04) : null), "na");
  tag("우리나라", LL(36.5, 127.8, 1.02), "dim"); tag("제트류", () => (stageIdx(TL.t) >= 1 ? LL(jetLat(60, E.t, E.amp) + 3, 60, 1.07) : null), "big");
  tag("자전 방향 (서 → 동) ↺", LL(8, 100, 1.04), "dim");
}
function etag(k, frac, kind) {   // frac: 기압골에서 동쪽으로 몇 파장
  const st = stageIdx(TL.t); if (kind === 0 ? st < 2 : st < 4) return null; if (E.amp < 0.5) return null;
  const lon = 4 * E.t + ((k + frac) * 360) / ES.m, lat = jetLat(lon, E.t, E.amp);
  return kind === 0 ? LL(lat + (frac ? 5 : -5), lon, 1.06) : LL(47, lon, 1.03);
}
const ev = new V(), ed = new V(), e2 = new V();
function updEarth(t, dt) {
  if (TL.playing) E.t += dt * TL.speed; const st = stageIdx(t); if (cloudN && TL.playing) cloudN.rotation.y -= 0.012 * dt * TL.speed;   // 구름은 서 → 동으로 흐른다
  const amp = (E.amp = smooth(15.5, 19, t)), tt = E.t, NL = E.NL, NRg = E.NRg; let k = 0;
  for (let j = 0; j <= NRg; j++) for (let i = 0; i <= NL; i++, k += 3) { const lon = (i / NL) * 360; LL(lerp(90, jetLat(lon, tt, amp), j / NRg), lon, 1.012, ev); E.pos[k] = ev.x; E.pos[k + 1] = ev.y; E.pos[k + 2] = ev.z; }
  E.cap.updateVerticesData(B.VertexBuffer.PositionKind, E.pos);
  const c = E.cap._col; k = 0; for (let j = 0; j <= NRg; j++) for (let i = 0; i <= NL; i++, k += 4) { const v = j / NRg; c[k] = lerp(0.55, 0.12, v); c[k + 1] = lerp(0.75, 0.4, v); c[k + 2] = 1; c[k + 3] = lerp(0.3, 0.75, v); }
  E.cap.updateVerticesData(B.VertexBuffer.ColorKind, c);
  const jv = smooth(8, 10.5, t);
  for (let i = 0; i <= 240; i++) LL(jetLat(i * 1.5, tt, amp), i * 1.5, 1.035, E.path[i]);
  E.jet = B.MeshBuilder.CreateTube("jet", { path: E.path, radius: 0.1, tessellation: 8, instance: E.jet || undefined, updatable: true }, scene);
  if (!E.jet.material) { E.jet.material = E.jm; E.jet.metadata = { info: INFO.jet }; }
  E.jet.visibility = jv;
  for (let i = 0; i < 520; i++) {
    const sp = 34 * Math.exp(-(E.off[i] * E.off[i]) / 8) + 6; if (TL.playing) E.lon[i] = (E.lon[i] + sp * dt * TL.speed) % 360;
    const lon = E.lon[i], lat = jetLat(lon, tt, amp) + E.off[i] * 2.2; LL(lat, lon, 1.04, ev); LL(lat + jetDer(lon, tt, amp) * 0.5, lon + 0.5, 1.04, e2); e2.subtractToRef(ev, ed);
    if (jv < 0.02) E.fl.hide(i); else E.fl.set(i, ev, ed, 0.07, jv * (0.25 + sp * 0.022), 0.07);
  }
  E.fl.flush();
  const hv = st >= 3 ? 1 : 0;
  for (let i = 0; i < 16; i++) {
    const kk = i >> 1, warm = i & 1; if (kk >= ES.m || !hv) { E.as.hide(i); E.ah.hide(i); continue; }
    const lon = 4 * tt + ((kk + (warm ? 0.25 : -0.25)) * 360) / ES.m, pul = 3 * Math.sin(t * 1.6 + kk), la = 49 + (warm ? pul : -pul), d = warm ? 1 : -1;
    LL(la, lon, 1.075, ev); LL(la + d, lon, 1.075, e2); e2.subtractToRef(ev, ed); E.as.set(i, ev, ed, 0.32, 2.6, 0.32);
    LL(la + d * 9.5, lon, 1.075, ev); E.ah.set(i, ev, ed, 0.95, 1.4, 0.95);
    const col = warm ? [1, 0.36, 0.25] : [0.3, 0.55, 1]; E.as.setCol(i, col); E.ah.setCol(i, col);
  }
  E.as.flush(true); E.ah.flush(true);
}
// ───────── 탭 ─────────
const ONE = (n, d) => [{ t0: 0, n, d }];
const TABS = {
  tank: { name: "① 회전 수조 실험", unit: "", build: buildTank, update: updTank, dur: 1e7, loop: true, noTL: true, stages: ONE("회전 수조 실험", ""), cap: capText, get cam() { const c = VIEWS[S.view]; return [c[0], c[1], c[2] + (S.view === "lab" ? 0 : S.phi), c[3]]; }, noGlow: true, bind: bindCtrl,
    panel: () => `<section class="card"><h2>회전 수조로 만드는 편서풍 파동</h2>
      <p>회전판 위에 원통 수조 세 겹을 올렸다. 가운데에 <b>얼음물(극)</b>, 바깥 고리에 <b>더운물(적도)</b>을 넣고 그 사이 고리의 물에 알루미늄 가루를 띄운다. 수조와 함께 도는 카메라로 보면 지구 대기와 같은 흐름이 보인다.</p></section>
      ${ctrlCard()}${viewCard()}${statCard()}
      <section class="card"><h3>무엇을 볼까</h3><ul>
        <li><b>회전이 느릴 때</b>: 파동 없이 둥글게 도는 흐름. 가루가 가운데 벽으로 모여든다.</li>
        <li><b>회전을 빠르게 하면</b>: 흐름이 구불구불해지고, 회전이 빠를수록 <b>파수가 늘어난다</b>.</li>
        <li><b>온도 차를 키우면</b>: 같은 회전 속도에서 파수가 <b>줄어든다</b>. 흐름은 더 빨라진다.</li>
        <li>가루가 길게 늘어난 좁은 띠가 <b>제트류</b>이다. 온도 색의 경계(찬물과 더운물이 만나는 곳)를 따라 흐른다.</li></ul></section>
      <section class="card"><h3>이 모형의 계산과 가정</h3><ul>
        <li>열 로스비 수 Ro<sub>T</sub> = gαΔT·d / (Ω²L²), 테일러 수 Ta = 4Ω²L⁵ / (ν²d) 를 물의 값(α = 2.07×10⁻⁴ /℃, ν = 1.0×10⁻⁶ m²/s)과 수조 치수(d = 10 cm, L = 7.5 cm)로 계산한다.</li>
        <li>파동이 생기는지, 어느 파수가 가장 빨리 자라는지는 <b>경압 불안정의 선형 이론(Eady, 1949)</b>으로 계산한다. 연직 온도 차는 안팎 온도 차와 같다고 가정했다.</li>
        <li>수면의 흐름은 완전한 유체 계산이 아니라, 계산한 파수·속력·성장 시간으로 만든 <b>구불거리는 제트류 모형</b>이다. 유속은 어림값이다.</li></ul></section>
      ${selCard}` },
  regime: { name: "② 조건과 영역도", unit: "", build: buildTank, update: updTank, dur: 1e7, loop: true, noTL: true, stages: ONE("조건과 영역도", ""), cap: capText, get cam() { const c = VIEWS[S.view]; return [c[0], c[1], c[2] + (S.view === "lab" ? 0 : S.phi), c[3]]; }, noGlow: true, bind: bindCtrl,
    panel: () => `<section class="card"><h2>어떤 조건에서 파동이 생길까</h2>
      <p>흐름의 모양은 두 수로 정해진다. <b>열 로스비 수</b>는 온도 차가 만드는 흐름과 회전 효과의 비, <b>테일러 수</b>는 회전 효과와 점성의 비이다. 그래프를 누르면 그 조건으로 바뀐다.</p></section>
      <section class="card"><h3>영역도 (Fultz·Hide 의 실험과 같은 좌표)</h3><canvas id="regime" class="gr" width="760" height="680" style="cursor:crosshair"></canvas>
        <p style="font-size:12.5px">색은 이 수조 치수에 대해 Eady 이론으로 계산한 결과이다. 실제 실험(Hide, Fowlis)에서는 Ro<sub>T</sub> ≈ 1.6 아래에서 파동이 생기고, Ta 가 약 2×10⁵ 보다 작으면 점성 때문에 파동이 생기지 않는다. 불규칙 영역의 경계는 어림이다. 점선은 온도 차를 그대로 두고 회전만 바꿀 때 지나는 길이다.</p></section>
      ${ctrlCard()}
      <section class="card"><h3>파수마다 자라는 빠르기</h3><canvas id="growth" class="gr" width="760" height="380"></canvas>
        <p style="font-size:12.5px">막대가 가장 높은 파수가 살아남는다(주황). 회전이 빨라질수록 봉우리가 큰 파수 쪽으로 옮겨 간다. 고리 너비 때문에 이 수조에는 파수 2~5만 들어간다. 봉우리가 그보다 훨씬 큰 파수에 있으면 흐름이 불규칙해진다.</p></section>
      ${statCard()}${viewCard()}${selCard}` },
  section: { name: "③ 단면과 열 수송", unit: "", build: buildSection, update: updSection, dur: 1e7, loop: true, noTL: true, noGlow: true, stages: ONE("단면과 열 수송", ""), cap: capText, cam: [v3(0, 5.5, 0), 40, -Math.PI / 2, 1.25], bind: bindCtrl,
    panel: () => `<section class="card"><h2>잘라서 본 수조 — 열은 어떻게 안쪽으로 갈까</h2>
      <p>수조를 반으로 잘랐다. 색은 온도, 어두운 줄은 <b>등온선</b>이다. 바깥벽에서 데워진 물과 안쪽 벽에서 식은 물이 어떻게 움직여 열을 나르는지 본다. 흰 화살표는 종이면을 뚫고 지나가는 동서 방향 흐름이다.</p>${lg([["#ff4a3b", "더운물"], ["#ffd94d", ""], ["#40d1ff", ""], ["#2a4dff", "찬물"]])}</section>
      ${ctrlCard()}
      <section class="card"><h3>안팎으로 열을 나르는 방식</h3><canvas id="heat" class="gr" width="760" height="150"></canvas>
        <ul><li><b>축대칭 순환</b>: 바깥벽에서 떠오름 → 수면에서 안쪽으로 → 안쪽 벽에서 가라앉음 → 바닥에서 바깥으로. 물이 <b>뒤집히며</b> 열을 나른다(해들리 순환).</li>
        <li><b>파동</b>: 회전이 빠르면 물이 반지름 방향으로 곧장 가지 못한다. 대신 더운물은 안쪽으로 비스듬히 올라가고 찬물은 바깥으로 비스듬히 내려간다. <b>기울어진 등온면</b>보다 완만한 길이다(경사 대류).</li>
        <li>두 흐름은 실제로는 파동의 서로 다른 자리(기압마루 쪽과 기압골 쪽)에서 일어난다. 여기서는 한 단면에 겹쳐 그렸다.</li>
        <li><b>온도풍</b>: 안팎 온도 차가 있으면 위로 갈수록 동서 흐름이 빨라진다. 그래서 가장 빠른 흐름(제트류)이 위쪽에 있다.</li></ul>
        <p style="font-size:12.5px">단면의 온도 분포와 입자의 길은 개념을 보여 주는 그림이다(수치 계산이 아니다). 화살표 길이는 계산한 수면 유속에 비례한다.</p></section>
      ${statCard()}${selCard}` },
  earth: { name: "④ 지구의 편서풍 파동", unit: "s", build: buildEarth, update: updEarth, dur: 44, loop: true, stages: ST4, noGlow: true, cam: [v3(0, 1.5, 0), 40, 2.23, 0.42],
    bind: () => { document.querySelectorAll("[data-m]").forEach((b) => { b.classList.toggle("on", +b.dataset.m === ES.m); b.onclick = () => { ES.m = +b.dataset.m; const t = TL.t; rebuild(); TL.t = Math.max(t, 20); buildPanel(); }; }); },
    panel: () => `<section class="card"><h2>실제 대기의 편서풍 파동</h2>
      <p>수조에서 본 구불구불한 흐름이 지구 중위도 상공에도 있다. 북극 위에서, 지구와 함께 돌면서 내려다본 모습이다. 푸른 덮개는 제트류의 극 쪽에 있는 찬 공기이다.</p>
      <div class="opts"><span class="lab">파동의 수</span><button data-m="3">3</button><button data-m="4">4</button><button data-m="5">5</button><button data-m="6">6</button></div>
      <p style="font-size:12.5px">실제 편서풍 파동은 지구 둘레에 보통 3~6개가 있고, 계절과 날마다 달라진다. 여기서는 모양을 단순하게 그렸다.</p></section>
      ${stagesCard()}
      <section class="card"><h3>수조와 지구</h3><table class="cmp"><tr><th>회전 수조</th><th>지구</th></tr>
        <tr><td>가운데 얼음물</td><td>극 지방</td></tr><tr><td>바깥 더운물</td><td>적도(저위도)</td></tr><tr><td>사이 고리의 물</td><td>중위도 대류권 대기</td></tr>
        <tr><td>회전판 (반시계 방향)</td><td>지구의 자전 (북반구)</td></tr><tr><td>회전판에 고정한 카메라</td><td>지구 위의 관측자</td></tr>
        <tr><td>안팎 온도 차</td><td>남북 온도 차 (겨울에 크다)</td></tr><tr><td>느린 회전의 축대칭 순환</td><td>저위도의 해들리 순환</td></tr>
        <tr><td>수면의 좁고 빠른 흐름</td><td>제트류</td></tr><tr><td>구불구불한 파동</td><td>편서풍 파동 (기압골·기압마루)</td></tr>
        <tr><td>찬물·더운물의 혀</td><td>찬 공기의 남하, 따뜻한 공기의 북상</td></tr></table></section>
      <section class="card"><h3>정리</h3><ul><li>편서풍 파동은 <b>남북 온도 차</b>와 <b>지구 자전</b> 때문에 생긴다.</li>
        <li>파동은 저위도의 남는 에너지를 고위도로 나른다(<b>남북 열 수송</b>).</li>
        <li>기압골 동쪽 지상에는 <b>온대 저기압</b>, 서쪽 지상에는 <b>고기압</b>이 발달한다.</li>
        <li>수조와 다른 점: 지구는 공 모양이라 위도에 따라 전향력이 달라지고, 대륙·산맥·바다도 파동의 모양을 바꾼다.</li></ul></section>
      ${selCard}` },
};
