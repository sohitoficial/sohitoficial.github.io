{
const $ = i => document.getElementById(i);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const semA = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const mmss = s => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
const dia = t => new Date(t).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "2-digit" });
const GEN = { S: "Sertanejo", P: "Pagode e samba", F: "Forró e piseiro", K: "Funk", G: "Gospel", M: "Modão", A: "Arrocha", B: "MPB", I: "Internacional" };
const S = { songs: {}, recs: {}, folders: {}, artists: {}, ranks: {} };
const PALAVRA = $("palavra");
const LINK = "https://claude.ai/artifact/UPapduSJogwiSiURWocJAa";
let parte = null, SH = {}, alvo = null, verP = null;
let view = "musicas", cur = null, pasta = null, modo = "esc", store = null, pronto = false;

/* ---------- guardar: conta (Claude) ou aparelho ---------- */
const status = t => { $("sv").textContent = t; };
const aviso = t => { $("aviso").textContent = t; $("aviso").hidden = !t; };
let abrir; const aberto = new Promise(r => abrir = r);
const b64 = blob => new Promise((ok, er) => { const f = new FileReader(); f.onload = () => ok(f.result.split(",")[1]); f.onerror = () => er(f.error); f.readAsDataURL(blob); });
const deB64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
const PED = 180000;
function pedacos(c) {
  return {
    async porAudio(i, blob, prog = () => {}) {
      const n = Math.ceil(blob.size / PED);
      for (let k = 0; k < n; k++) { await c.doc(i + "_" + k).set({ d: await b64(blob.slice(k * PED, (k + 1) * PED)) }); prog((k + 1) / n); }
      return n;
    },
    async lerAudio(i, r) {
      const p = [];
      for (let k = 0; k < r.n; k += 4) p.push(...await Promise.all(Array.from({ length: Math.min(4, r.n - k) }, (_, j) => c.doc(i + "_" + (k + j)).get())));
      if (p.some(x => !x.exists)) throw new Error("incompleto");
      return new Blob(p.map(x => deB64(x.data().d)), { type: r.mime });
    },
    async tirarAudio(i, n) { for (let k = 0; k < n; k++) await c.doc(i + "_" + k).delete(); }
  };
}
function nuvem(db, id) {
  const col = c => db.collection("data/users/" + id + "/lists/" + c);
  return {
    ouvir: () => Promise.all(Object.keys(S).map(c => new Promise((ok, er) => col(c).onSnapshot(q => {
      const m = {}; q.docs.forEach(d => m[d.id] = { ...d.data() });
      for (const k in fila) { const [cc, i] = k.split("/"); if (cc === c && fila[k].dado) m[i] = fila[k].dado; }
      S[c] = m; if (!q.metadata.fromCache || q.size) ok(); mudou(c);
    }, e => { er(e); if (pronto) aviso("A conexão com seus arquivos caiu. Feche e abra o app para continuar salvando."); })))),
    por: (c, i, d) => col(c).doc(i).set(d), tirar: (c, i) => col(c).doc(i).delete(),
    ...pedacos(col("audio"))
  };
}
function aparelho() {
  let bd;
  const nomes = [...Object.keys(S), "audio"];
  const op = (c, m, f) => new Promise((ok, er) => { const t = bd.transaction(c, m), q = f(t.objectStore(c)); t.oncomplete = () => ok(q.result); t.onerror = t.onabort = () => er(t.error); });
  return {
    async ouvir() {
      bd = await new Promise((ok, er) => { const r = indexedDB.open("compositor", 1); r.onupgradeneeded = () => nomes.forEach(n => r.result.createObjectStore(n)); r.onsuccess = () => ok(r.result); r.onerror = () => er(r.error); });
      try { navigator.storage?.persist?.(); } catch (e) {}
      for (const c in S) { const ks = await op(c, "readonly", s => s.getAllKeys()), vs = await op(c, "readonly", s => s.getAll()); ks.forEach((k, i) => S[c][k] = vs[i]); }
    },
    por: (c, i, d) => op(c, "readwrite", s => s.put(d, i)), tirar: (c, i) => op(c, "readwrite", s => s.delete(i)),
    async porAudio(i, blob) { const buf = await blob.arrayBuffer(); await op("audio", "readwrite", s => s.put(buf, i)); return 1; },
    async lerAudio(i, r) { const b = await op("audio", "readonly", s => s.get(i)); if (!b) throw new Error("incompleto"); return new Blob([b], { type: r.mime }); },
    tirarAudio: i => op("audio", "readwrite", s => s.delete(i))
  };
}
const fila = {};
async function por(c, i, d) {
  S[c][i] = d; const k = c + "/" + i, f = fila[k] || (fila[k] = {});
  f.dado = d; status("Salvando…");
  if (f.rodando) return f.rodando;
  f.rodando = (async () => {
    await aberto;
    try { while (f.dado) { const x = f.dado; await store.por(c, i, x); if (f.dado === x) f.dado = null; } delete fila[k]; if (!Object.keys(fila).length) { status("Salvo"); if (/^Não consegui salvar/.test($("aviso").textContent)) aviso(""); } }
    catch (e) { f.rodando = null; status("Não salvo"); aviso(e?.code === "quota_exceeded" ? "Não consegui salvar: o espaço acabou. Baixe e apague guias antigas." : "Não consegui salvar. Confira a internet; tento de novo na próxima mudança."); throw e; }
  })();
  return f.rodando;
}
const guarda = (c, i, d) => por(c, i, d).catch(() => {});
async function tirar(c, i) { delete S[c][i]; delete fila[c + "/" + i]; mudou(c); try { await aberto; await store.tirar(c, i); } catch (e) { aviso("Não consegui apagar. Tente de novo."); } }
async function usar(n) { try { return window.claude?.use ? await window.claude.use(n) : null; } catch (e) { return null; } }
let sample = null, down = null, temWeb = false;
async function iniciar() {
  const lento = setTimeout(() => aviso("Está demorando para abrir suas músicas. Continuo tentando…"), 10000);
  let local = !window.claude?.use;
  try {
    if (!local) {
      const [db, u] = await Promise.all([usar("db"), usar("user")]); const id = u ? await u.id() : null;
      if (db && id) { ligaPartilha(db, id, await u.can("data.write"), await u.isOwner()); }
      if (db && id && parte.escreve) { store = nuvem(db, id); await store.ouvir(); } else local = true;
    }
    if (local) { store = aparelho(); await store.ouvir(); }
    clearTimeout(lento); aviso(local && window.claude ? parte ? "Suas músicas ficam salvas só neste aparelho. O que compartilharam com você está na pasta Compartilhadas." : "Aqui o app salva só neste aparelho. Entre na sua conta do Claude para guardar na nuvem." : "");
  } catch (e) {
    clearTimeout(lento); aviso("Não consegui abrir o lugar onde as músicas ficam salvas. Feche e abra o app antes de criar algo novo."); $("lista").innerHTML = ""; return;
  }
  pronto = true; abrir(); Object.keys(S).forEach(mudou);
  if (volta?.sid && S.songs[volta.sid]) abreLetra(volta.sid);
}
(async () => {
  [sample, down] = await Promise.all([usar("sample"), usar("downloads")]);
  if (sample) temWeb = !!(await sample.limits().catch(() => null))?.webSearch;
  desenhaParadas(); mostraRimas($("rres"), ultRima);
})();
async function baixar(nome, blob) {
  nome = nome.replace(/[^\p{L}\d ._-]/gu, "").trim() || "musica";
  try {
    if (down) return await down.save({ filename: nome, data: blob });
    if (window.claude) return aviso("O download não está liberado aqui. Abra pelo navegador.");
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nome; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  } catch (e) {}
}

/* ---------- janelas ---------- */
const dlg = $("dlg");
dlg.addEventListener("click", e => { if (e.target === dlg) dlg.close(); });
function pergunta({ titulo, texto, valor, ok, perigo }) {
  return new Promise(r => {
    dlg.innerHTML = `<form method="dialog"><h2>${esc(titulo)}</h2>${texto ? `<p>${esc(texto)}</p>` : ""}${valor != null ? `<input id="dval" aria-label="${esc(titulo)}" maxlength="80" value="${esc(valor)}">` : ""}<div class="row"><button class="b ${perigo ? "r" : "p"}" value="ok">${esc(ok)}</button><button class="b" value="">Cancelar</button></div></form>`;
    dlg.returnValue = ""; dlg.onclose = () => { const v = dlg.returnValue === "ok"; r(v ? (valor != null ? $("dval").value.trim() : true) : null); };
    dlg.showModal(); $("dval")?.select();
  });
}

/* ---------- navegação ---------- */
const IC = { musicas: ["Músicas", '<path d="M3 6h6l2 3h10v10H3z"/>'], gravar: ["Gravar", '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>'], rimas: ["Rimas", '<path d="M4 6h16M4 12h9M4 18h13"/><circle cx="19" cy="12" r="1.5"/>'], ranking: ["Ranking", '<path d="M5 20v-7M12 20V4M19 20v-10"/>'], artistas: ["Artistas", '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0M16 5a3.5 3.5 0 010 6.5M18 14.500a6 6 0 013.500 5.500"/>'], afinador: ["Afinador", '<path d="M8 3v7a4 4 0 008 0V3M12 14v7"/>'] };
const TIT = { parte: "Compartilhada", musicas: "Só Hit", letra: "Letra e cifra", gravar: "Gravar guia", rimas: "Dicionário de rimas", ranking: "Mais tocadas", artistas: "Artistas no ranking", afinador: "Afinador" };
$("nav").innerHTML = Object.entries(IC).map(([k, [n, p]]) => `<a href="#${k}" data-v="${k}"><svg class="i" viewBox="0 0 24 24">${p}</svg>${n}</a>`).join("");
function vai(v) {
  if (view === "afinador" && v !== "afinador") paraAfin();
  if (view === "letra" && v !== "letra") salvaLetra();
  view = v; for (const k in TIT) $("v-" + k).hidden = k !== v;
  $("tit").replaceChildren(v === "musicas" ? PALAVRA : TIT[v]); $("volta").hidden = v !== "letra" && v !== "parte"; $("marca").style.display = $("volta").hidden && v !== "musicas" ? "" : "none";
  document.querySelectorAll("nav a").forEach(a => a.dataset.v === (v === "letra" || v === "parte" ? "musicas" : v) ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  $("main").scrollTop = 0; if (v === "musicas") desenhaLista(); if (v === "gravar") { opcoes(); letraNaTela(); } if (v === "letra") cresce();
}
const rota = () => { const h = location.hash.slice(1); if (/^m-\w+$/.test(h)) { alvo = h.slice(2); vai("musicas"); return abreAlvo(); } vai(IC[h] ? h : "musicas"); };
$("nav").onclick = e => { const a = e.target.closest("a"); if (a) { e.preventDefault(); ir(a.dataset.v); } };
function ir(v) { if (location.hash === "#" + v) vai(v); else { try { history.replaceState(null, "", "#" + v); } catch (e) {} vai(v); } }
addEventListener("hashchange", rota);
$("volta").onclick = () => { if (view === "parte") pasta = "*"; ir("musicas"); };

/* ---------- pastas e lista ---------- */
const ord = o => Object.entries(o).sort((a, b) => (b[1].at || 0) - (a[1].at || 0));
const pastasOrd = () => Object.entries(S.folders).sort((a, b) => a[1].nome.localeCompare(b[1].nome, "pt"));
const opPastas = sel => `<option value="">Sem pasta</option>` + pastasOrd().map(([i, f]) => `<option value="${i}"${i === sel ? " selected" : ""}>${esc(f.nome)}</option>`).join("");
const conta = f => { const s = Object.values(S.songs).filter(x => f === null || x.pasta === f).length, r = Object.values(S.recs).filter(x => f === null || x.pasta === f).length; return `${s} ${s === 1 ? "letra" : "letras"}, ${r} ${r === 1 ? "áudio" : "áudios"}`; };
function linhaRec(i, r) {
  const m = r.song && S.songs[r.song];
  return `<div class="item" data-r="${i}"><div class="row"><button class="nome" data-a="tocar"><b>${esc(r.nome)}</b><span class="dim sm">Áudio, ${mmss(r.dur || 0)}, ${dia(r.at)}${m && view !== "letra" ? ", " + esc(m.nome || "Sem nome") : ""}</span></button><button class="b" data-a="tocar">Ouvir</button><button class="t" data-a="menu">Opções</button></div></div>`;
}
function desenhaLista() {
  if (!pronto) return;
  if (pasta && pasta !== "*" && !S.folders[pasta]) pasta = null;
  $("pastas").innerHTML = `<button class="pasta" data-f="" aria-pressed="${!pasta}">Tudo<span>${conta(null)}</span></button>` + pastasOrd().map(([i, f]) => `<button class="pasta" data-f="${i}" aria-pressed="${pasta === i}">${esc(f.nome)}<span>${conta(i)}</span></button>`).join("") + (parte ? `<button class="pasta" data-f="*" aria-pressed="${pasta === "*"}">Compartilhadas<span>${Object.keys(SH).length} ${Object.keys(SH).length === 1 ? "música" : "músicas"}</span></button>` : "") + `<button class="pasta nova" data-f="+">Criar pasta</button>`;
  $("pastaAcoes").hidden = !pasta || pasta === "*"; $("pastaNome").textContent = S.folders[pasta] ? S.folders[pasta].nome : "";
  if ($("lista").querySelector("audio")?.paused === false) return; // não interrompe quem está ouvindo
  if (pasta === "*") return listaPartilha();
  const q = semA($("busca").value), ok = (x, t) => (!pasta || x.pasta === pasta) && (!q || semA(t).includes(q));
  const it = [...ord(S.songs).filter(([, s]) => ok(s, s.nome + " " + s.texto.replace(/\[[^\]]*\]/g, "") + " " + (GEN[s.gen] || ""))).map(([i, s]) => [s.at, `<div class="item" data-s="${i}"><div class="row"><button class="nome"><b>${esc(s.nome || "Sem nome")}</b><span class="dim sm">Letra${s.tom ? ", tom " + esc(s.tom) : ""}${s.gen ? ", " + GEN[s.gen] : ""}, ${dia(s.at)}</span></button><button class="b">Abrir</button></div></div>`]),
    ...ord(S.recs).filter(([, r]) => ok(r, r.nome + " " + (S.songs[r.song]?.nome || ""))).map(([i, r]) => [r.at, linhaRec(i, r)])].sort((a, b) => b[0] - a[0]);
  $("lista").innerHTML = it.map(x => x[1]).join("") || `<div class="vazio"><h2>${q ? "Nada encontrado" : pasta ? "Pasta vazia" : "Seu caderno está em branco"}</h2><p>${q ? "Tente outro nome ou um trecho da letra." : pasta ? "Crie uma letra ou grave uma guia agora: ela já entra nesta pasta." : "Escreva a primeira letra ou grave uma ideia antes que ela fuja."}</p></div>`;
}
$("busca").oninput = desenhaLista;
$("pastas").onclick = async e => {
  const f = e.target.closest("button")?.dataset.f; if (f == null) return;
  if (f === "+") { const n = await pergunta({ titulo: "Nova pasta", valor: "", ok: "Criar pasta" }); if (n) { const i = uid(); guarda("folders", i, { nome: n, at: Date.now() }); pasta = i; desenhaLista(); } return; }
  pasta = f || null; desenhaLista();
};
$("renPasta").onclick = async () => { const i = pasta, n = await pergunta({ titulo: "Renomear pasta", valor: S.folders[i].nome, ok: "Salvar nome" }); if (n) { guarda("folders", i, { ...S.folders[i], nome: n }); desenhaLista(); } };
$("delPasta").onclick = async () => {
  const i = pasta; if (!await pergunta({ titulo: "Apagar esta pasta?", texto: "As letras e os áudios dela não são apagados; ficam em Tudo.", ok: "Apagar pasta", perigo: 1 })) return;
  for (const c of ["songs", "recs"]) for (const k in S[c]) if (S[c][k].pasta === i) guarda(c, k, { ...S[c][k], pasta: "" });
  pasta = null; tirar("folders", i);
};
$("lista").onclick = e => { const h = e.target.closest("[data-h]"); if (h) return abreParte(h.dataset.h); const s = e.target.closest("[data-s]"); if (s) return abreLetra(s.dataset.s); cliqueRec(e); };
$("lrecs").onclick = e => cliqueRec(e);
async function cliqueRec(e) {
  const b = e.target.closest("[data-a]"), it = e.target.closest("[data-r]"); if (!b || !it) return;
  const i = it.dataset.r, r = S.recs[i]; if (!r) return;
  if (b.dataset.a === "tocar") {
    document.querySelectorAll("audio").forEach(a => a.pause());
    let a = it.querySelector("audio"); if (a) return a.play().catch(() => {});
    a = document.createElement("audio"); a.controls = true; it.append(a);
    const m = document.createElement("p"); m.className = "dim sm"; m.textContent = "Carregando áudio…"; it.append(m);
    try { a.src = URL.createObjectURL(await audioDe(i)); m.remove(); a.onerror = () => { a.replaceWith(Object.assign(document.createElement("p"), { textContent: "Este aparelho não toca esse formato. Baixe o áudio em Opções." })); }; a.play().catch(() => {}); }
    catch (x) { a.remove(); m.textContent = "Não consegui carregar o áudio. Tente de novo."; }
    return;
  }
  dlg.innerHTML = `<div><h2>${esc(r.nome)}</h2><label>Nome<input id="onome" maxlength="80" value="${esc(r.nome)}"></label><label>Pasta<select id="opasta">${opPastas(r.pasta)}</select></label><label>Música<select id="osong">${opSongs(r.song)}</select></label><div class="row"><button class="b p" id="osalva">Salvar</button><button class="b" id="obaixa">Baixar áudio</button><button class="b" id="ocomp">Compartilhar</button><button class="t d" id="oapaga">Apagar</button></div></div>`;
  dlg.onclose = null; dlg.showModal();
  $("osalva").onclick = () => { guarda("recs", i, { ...S.recs[i], nome: $("onome").value.trim() || r.nome, pasta: $("opasta").value, song: $("osong").value }); dlg.close(); mudou("recs"); };
  $("obaixa").onclick = async () => { try { await baixar(r.nome + ext(r.mime), await audioDe(i)); } catch (x) { aviso("Não consegui carregar o áudio para baixar."); } };
  $("ocomp").onclick = () => { dlg.close(); compartilha(r.song && S.songs[r.song] ? r.song : null, i); };
  $("oapaga").onclick = async () => { dlg.close(); setTimeout(async () => { if (await pergunta({ titulo: "Apagar este áudio?", texto: "Não dá para recuperar depois.", ok: "Apagar áudio", perigo: 1 })) { const n = r.n; await tirar("recs", i); memo.delete(i); store.tirarAudio(i, n).catch(() => {}); } }, 50); };
}
const memo = new Map(), audioDe = async i => { if (!memo.has(i)) memo.set(i, await store.lerAudio(i, S.recs[i])); return memo.get(i); };
const ext = m => /mp4|m4a|aac/.test(m) ? ".m4a" : /mpeg|mp3/.test(m) ? ".mp3" : /wav/.test(m) ? ".wav" : /ogg/.test(m) ? ".ogg" : ".webm";
const opSongs = sel => `<option value="">Nenhuma</option>` + ord(S.songs).map(([i, s]) => `<option value="${i}"${i === sel ? " selected" : ""}>${esc(s.nome || "Sem nome")}</option>`).join("");
function mudou(c) {
  if (!pronto) return;
  if (view === "musicas") desenhaLista();
  if (view === "letra" && c === "recs") desenhaRecsLetra();
  if (c === "folders") $("lpasta").innerHTML = opPastas(cur && S.songs[cur]?.pasta);
  if (c === "folders" || c === "songs") opcoes();
  if (c === "artists") desenhaArtistas();
  if (c === "ranks") desenhaParadas();
}
function opcoes() { const a = $("gsong").value, b = $("gpasta").value; $("gsong").innerHTML = opSongs(a); $("gpasta").innerHTML = opPastas(b); }

/* ---------- letra e cifra ---------- */
const NT = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"], NB = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
const NOM = { C: "Dó", D: "Ré", E: "Mi", F: "Fá", G: "Sol", A: "Lá", B: "Si" };
const grau = n => { const i = NT.indexOf(n); return i >= 0 ? i : NB.indexOf(n); };
const TONS = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"];
$("ltom").innerHTML = `<option value="">Escolher</option>` + TONS.map(t => `<option>${t}</option>`).join("") + TONS.map(t => `<option>${t}m</option>`).join("");
$("lgen").innerHTML = `<option value="">Escolher</option>` + Object.entries(GEN).map(([k, v]) => `<option value="${k}">${v}</option>`).join("");
const ehAc = s => /^[A-G][#b]?(?:maj|dim|aug|sus|add|[mM°ºø+\-\d()\/#b]|\/[A-G])*$/.test(s);
const bemol = t => /b/.test(t) || ["F", "Dm", "Gm", "Cm", "Fm"].includes(t);
const transp = (a, n, fl) => a.replace(/^([A-G][#b]?)|\/([A-G][#b]?)/g, (m, r, b) => { const g = grau(r || b); return g < 0 ? m : (b ? "/" : "") + (fl ? NB : NT)[(g + n + 120) % 12]; });
function le(linha) { const ac = []; let t = "", u = 0; linha.replace(/\[([^\]\n]+)\]/g, (m, c, i) => { if (!ehAc(c)) return m; t += linha.slice(u, i); u = i + m.length; ac.push({ p: t.length, c }); return m; }); return { t: t + linha.slice(u), ac }; }
const junta = ({ t, ac }) => { let o = "", u = 0; ac.forEach(a => { o += t.slice(u, a.p) + "[" + a.c + "]"; u = a.p; }); return o + t.slice(u); };
function cifraHTML(texto, edita) {
  return texto.split("\n").map((l, n) => {
    const s = l.trim().match(/^\[([^\]]+)\]$/); if (s && !ehAc(s[1])) return `<div class="sec">${esc(s[1])}</div>`;
    const { t, ac } = le(l), tem = ac.length > 0; let pos = 0, h = "";
    const pc = (c, x, i) => `<span class="pc"${i != null ? ` data-i="${i}"` : ""}>${tem || edita ? `<i>${esc(c)}</i>` : ""}<span>${esc(x) || " "}</span></span>`;
    (t.match(/\S+|\s+/g) || []).forEach(w => {
      const a = pos, b = pos + w.length; pos = b; const mine = ac.map((x, i) => ({ ...x, i })).filter(x => x.p >= a && x.p < b);
      let u = a, o = ""; mine.forEach((x, k) => { if (x.p > u) o += pc("", t.slice(u, x.p)); const f = k + 1 < mine.length ? mine[k + 1].p : b; o += pc(x.c, t.slice(x.p, f), x.i); u = f; }); if (u < b) o += pc("", t.slice(u, b));
      const alvo = edita && (/\S/.test(w) || mine.length); h += alvo ? `<button class="pd" data-n="${n}" data-p="${a}" data-w="${esc(w)}">${o}</button>` : `<span class="pd">${o}</span>`;
    });
    ac.forEach((x, i) => { if (x.p >= t.length) h += `<${edita ? `button data-n="${n}" data-p="${x.p}" data-w=""` : "span"} class="pd">${pc(x.c, " ", i)}</${edita ? "button" : "span"}>`; });
    return `<div class="l">${h}${edita ? `<button class="mais" data-n="${n}" data-p="${t.length}" data-novo="1" aria-label="Pôr acorde no fim da linha">+</button>` : ""}</div>`;
  }).join("");
}
function abreLetra(i) {
  cur = i; const s = S.songs[i]; $("lnome").value = s.nome; $("ltom").value = s.tom || ""; $("lgen").value = s.gen || ""; $("lpasta").innerHTML = opPastas(s.pasta); $("txt").value = s.texto;
  setModo(s.texto && le(s.texto.replace(/\n/g, " ")).ac.length ? "cif" : "esc"); vai("letra"); desenhaRecsLetra(); cresce();
}
function setModo(m) { modo = m; $("mEsc").setAttribute("aria-pressed", m === "esc"); $("mCif").setAttribute("aria-pressed", m === "cif"); $("fEsc").hidden = $("txt").hidden = m !== "esc"; $("fCif").hidden = $("cif").hidden = m !== "cif"; m === "cif" ? desenhaCif() : cresce(); }
const desenhaCif = () => { $("cif").innerHTML = $("txt").value.trim() ? cifraHTML($("txt").value, true) : `<p class="dim">Escreva a letra primeiro; depois volte aqui para cifrar.</p>`; };
const cresce = () => { const t = $("txt"), y = $("main").scrollTop; t.style.height = "auto"; t.style.height = Math.max(420, t.scrollHeight + 32) + "px"; $("main").scrollTop = y; };
const desenhaRecsLetra = () => { if ($("lrecs").querySelector("audio")?.paused === false) return; $("lrecs").innerHTML = ord(S.recs).filter(([, r]) => r.song === cur).map(([i, r]) => linhaRec(i, r)).join("") || `<p class="dim">Nenhuma guia gravada ainda.</p>`; };
let tm = null;
function salvaLetra() {
  clearTimeout(tm); tm = null; const s = S.songs[cur]; if (!s) return;
  const n = { ...s, nome: $("lnome").value.trim(), tom: $("ltom").value, gen: $("lgen").value, pasta: $("lpasta").value, texto: $("txt").value };
  if (["nome", "tom", "gen", "pasta", "texto"].some(k => (n[k] || "") !== (s[k] || ""))) { n.at = Date.now(); guarda("songs", cur, n); }
}
const adia = () => { clearTimeout(tm); tm = setTimeout(salvaLetra, 900); };
["lnome", "txt"].forEach(k => $(k).addEventListener("input", () => { if (k === "txt") cresce(); adia(); }));
["ltom", "lgen", "lpasta"].forEach(k => $(k).addEventListener("change", salvaLetra));
document.addEventListener("visibilitychange", () => { if (document.hidden && view === "letra") salvaLetra(); });
$("novaLetra").onclick = () => { if (!pronto) return aviso("Espere suas músicas abrirem para criar uma nova."); const i = uid(); S.songs[i] = { nome: "", texto: "", tom: "", gen: "", pasta: pasta === "*" ? "" : pasta || "", at: Date.now() }; abreLetra(i); $("lnome").focus(); };
$("irGravar").onclick = () => { ir("gravar"); $("gpasta").value = pasta === "*" ? "" : pasta || ""; };
$("mEsc").onclick = () => setModo("esc"); $("mCif").onclick = () => setModo("cif");
function insere(x) { const t = $("txt"), a = t.selectionStart; t.setRangeText(x, a, t.selectionEnd, "end"); t.focus(); cresce(); adia(); }
$("fEsc").onclick = e => { const s = e.target.dataset.sec; if (!s) return; const t = $("txt"), a = t.value.slice(0, t.selectionStart); insere((a && !a.endsWith("\n") ? "\n" : "") + (a.trim() && !a.endsWith("\n\n") ? "\n" : "") + "[" + s + "]\n"); };
$("rimar").onclick = () => {
  const t = $("txt"), a = t.value.slice(0, t.selectionStart), limpo = a.replace(/\[[^\]]*\]/g, ""); const w = (limpo.match(/[A-Za-zÀ-ú]+(?=[^A-Za-zÀ-ú]*$)/) || [""])[0];
  dlg.innerHTML = `<div><div class="row"><h2 class="grow">Rimas</h2><button class="t" id="dfecha">Fechar</button></div><form id="df" class="row"><input id="dw" class="grow" aria-label="Palavra para rimar" value="${esc(w)}"><button class="b p">Rimar</button></form><p class="dim sm">Toque na rima para colocar na letra.</p><div id="dr"></div></div>`;
  const f = () => mostraRimas($("dr"), $("dw").value, x => { dlg.close(); insere((/\S$/.test(t.value.slice(0, t.selectionStart)) ? " " : "") + x); });
  dlg.onclose = null; $("dfecha").onclick = () => dlg.close(); $("df").onsubmit = e => { e.preventDefault(); f(); }; dlg.showModal(); f();
};
function campo(tom) {
  if (!tom) return ["C", "Dm", "Em", "F", "G", "Am", "G7", "D", "E", "A", "Bm", "F#m"];
  const m = /m$/.test(tom), r = grau(tom.replace("m", "")), N = bemol(tom) ? NB : NT, q = (g, s) => N[(r + g) % 12] + s;
  return m ? [q(0, "m"), q(2, "m7(b5)"), q(3, ""), q(5, "m"), q(7, "m"), q(8, ""), q(10, ""), q(7, "7"), q(0, "7")] : [q(0, ""), q(2, "m"), q(4, "m"), q(5, ""), q(7, ""), q(9, "m"), q(11, "°"), q(7, "7"), q(0, "7"), q(4, "7"), q(9, "7"), q(2, "7"), q(5, "m")];
}
$("cif").onclick = e => {
  const b = e.target.closest("button"); if (!b) return;
  const n = +b.dataset.n, ini = +b.dataset.p, w = b.dataset.w || "", novo = !!b.dataset.novo, tom = $("ltom").value, linhas = $("txt").value.split("\n"), L = le(linhas[n]);
  const px = e.target.closest(".pc")?.dataset.i; let idx = !novo && px != null ? +px : -1, pos = idx >= 0 ? L.ac[idx].p : ini;
  const sil = w ? Rimas.silabas(w) : []; let k = 0; const ps = sil.map(x => { const p = ini + k; k += x.length; return p; });
  dlg.innerHTML = `<div><h2>${w ? "Acorde em “" + esc(w) + "”" : "Acorde no fim da linha"}</h2>${sil.length > 1 ? `<div><p class="dim sm">Em qual sílaba ele entra?</p><div class="chips" id="cs">${sil.map((x, i) => `<button data-p="${ps[i]}">${esc(x)}</button>`).join("")}</div></div>` : ""}<div><p class="dim sm">${tom ? "Acordes do tom de " + esc(tom) : "Acordes comuns (escolha o tom da música para ver os dele)"}</p><div class="rs" id="ca">${campo(tom).map(c => `<button>${esc(c)}</button>`).join("")}</div></div><form id="cf" class="row"><input id="cd" class="grow" aria-label="Digitar acorde" placeholder="Outro, ex.: D9 ou G/B" autocapitalize="characters" autocomplete="off" value="${idx >= 0 ? esc(L.ac[idx].c) : ""}"><button class="b p">Colocar</button></form><p id="ce" role="alert" hidden>Não reconheci esse acorde. Exemplos: Am7, F#m, C/E.</p><div class="row">${idx >= 0 ? `<button class="t d" id="cx">Tirar acorde</button>` : ""}<button class="t" id="cc">Cancelar</button></div></div>`;
  const pinta = () => document.querySelectorAll("#cs button").forEach(x => x.setAttribute("aria-pressed", +x.dataset.p === pos)); pinta();
  if ($("cs")) $("cs").onclick = x => { const p = x.target.dataset.p; if (p == null) return; pos = +p; const j = L.ac.findIndex(a => a.p === pos); if (j >= 0 && idx < 0) idx = j; pinta(); };
  const poe = c => { if (idx >= 0) L.ac.splice(idx, 1); if (c) { let j = L.ac.findIndex(a => a.p > pos); L.ac.splice(idx >= 0 && L.ac[idx - 1]?.p === pos ? idx : j < 0 ? L.ac.length : j, 0, { p: pos, c }); } linhas[n] = junta(L); $("txt").value = linhas.join("\n"); desenhaCif(); adia(); dlg.close(); };
  $("ca").onclick = x => { if (x.target.tagName === "BUTTON") poe(x.target.textContent); };
  $("cf").onsubmit = x => { x.preventDefault(); const c = $("cd").value.trim().replace(/^[a-g]/, y => y.toUpperCase()); ehAc(c) ? poe(c) : ($("ce").hidden = false); };
  if ($("cx")) $("cx").onclick = () => poe(""); $("cc").onclick = () => dlg.close(); dlg.onclose = null; dlg.showModal(); document.activeElement?.blur();
};
function sobe(n) {
  const v = $("ltom").value; let novo = v; if (v) { const m = /m$/.test(v) ? "m" : ""; novo = TONS[(grau(v.replace("m", "")) + n + 12) % 12] + m; $("ltom").value = novo; }
  const fl = bemol(novo); $("txt").value = $("txt").value.replace(/\[([^\]\n]+)\]/g, (m, c) => ehAc(c) ? "[" + transp(c, n, fl) + "]" : m); desenhaCif(); salvaLetra();
}
$("tMais").onclick = () => sobe(1); $("tMenos").onclick = () => sobe(-1);
function textoCifrado(m = { nome: $("lnome").value, tom: $("ltom").value, texto: $("txt").value }) {
  return [m.nome || "Sem nome", m.tom ? "Tom: " + m.tom : "", ""].filter((x, i) => x || i === 2).join("\n") + "\n" + m.texto.split("\n").map(l => {
    const { t, ac } = le(l); if (!ac.length) return l; let a = ""; ac.forEach(x => { a = a.padEnd(Math.max(x.p, a.length ? a.length + 1 : 0)) + x.c; }); return a + (t.trim() ? "\n" + t : "");
  }).join("\n");
}
$("copiar").onclick = async () => { try { await navigator.clipboard.writeText(textoCifrado()); $("copiar").textContent = "Copiado"; } catch (e) { $("copiar").textContent = "Não consegui copiar"; } setTimeout(() => $("copiar").textContent = "Copiar letra cifrada", 1800); };
$("compL").onclick = () => { salvaLetra(); compartilha(cur, null); };
$("baixarL").onclick = () => baixar(($("lnome").value || "musica") + ".txt", new Blob([textoCifrado()], { type: "text/plain" }));
$("delLetra").onclick = async () => { const i = cur; if (!await pergunta({ titulo: "Apagar esta música?", texto: "A letra some de vez. As guias gravadas continuam na lista." + (SH[i] ? " O link compartilhado continua valendo até você parar de compartilhar." : ""), ok: "Apagar música", perigo: 1 })) return; clearTimeout(tm); cur = null; for (const k in S.recs) if (S.recs[k].song === i) guarda("recs", k, { ...S.recs[k], song: "" }); tirar("songs", i); ir("musicas"); };
$("gravarDesta").onclick = () => { salvaLetra(); const i = cur, p = S.songs[i]?.pasta || ""; ir("gravar"); $("gsong").innerHTML = opSongs(i); $("gpasta").value = p; letraNaTela(); };

/* ---------- compartilhar ---------- */
function ligaPartilha(db, eu, pode, dono) {
  const c = db.collection("shared"); parte = { c, som: pedacos(db.collection("sharedaudio")), eu, dono, escreve: pode !== false };
  c.onSnapshot(q => { SH = {}; q.docs.forEach(d => SH[d.id] = d.data()); parte.ok = !q.metadata.fromCache; if (view === "musicas") desenhaLista(); abreAlvo(); if (view === "parte" && verP && !SH[verP]) { pasta = "*"; ir("musicas"); } }, () => {});
}
const linkDe = i => LINK + "#m-" + i, zap = t => "https://wa.me/?text=" + encodeURIComponent(t);
function abreAlvo() { if (!alvo || !parte) return; if (SH[alvo]) { const i = alvo; alvo = null; abreParte(i); } else if (parte.ok) { alvo = null; aviso("Essa música não está mais compartilhada."); } }
function listaPartilha() {
  const q = semA($("busca").value), l = ord(SH).filter(([, s]) => !q || semA(s.nome + " " + s.texto).includes(q));
  $("lista").innerHTML = l.map(([i, s]) => `<div class="item" data-h="${esc(i)}"><div class="row"><button class="nome"><b>${esc(s.nome || "Sem nome")}</b><span class="dim sm">${s.by === parte.eu ? "Compartilhada por você" : "Compartilhada com você"}, ${dia(s.at)}${s.audios?.length ? ", com áudio" : ""}</span></button><button class="b">Abrir</button></div></div>`).join("") || `<div class="vazio"><h2>${q ? "Nada encontrado" : "Nada compartilhado ainda"}</h2><p>${q ? "Tente outro nome." : "Abra uma música e toque em Compartilhar. Só o que você escolher aparece aqui para as outras pessoas."}</p></div>`;
}
async function copia(b, t) { const x = b.textContent; try { await navigator.clipboard.writeText(t); b.textContent = "Copiado"; } catch (e) { b.textContent = "Não consegui copiar"; } setTimeout(() => b.textContent = x, 1800); }
function compartilha(song, recId) {
  const m = song ? S.songs[song] : { nome: S.recs[recId].nome, texto: "", tom: "" }; if (!m) return;
  const id = song || recId, recs = song ? ord(S.recs).filter(([, r]) => r.song === song) : [[recId, S.recs[recId]]], ja = SH[id], letra = m.texto.trim(), txt = textoCifrado(m);
  const nativo = !window.claude && navigator.share;
  dlg.innerHTML = `<div><h2>Compartilhar “${esc(m.nome || "Sem nome")}”</h2>
  ${parte?.escreve ? `<h3>Link com letra e áudio</h3><p class="sm">A pessoa lê a cifra e ouve a guia pelo app. Quem tiver acesso ao app vê tudo o que estiver na pasta Compartilhadas; o resto continua só seu.</p>${recs.map(([i, r]) => `<label style="display:flex;align-items:center;gap:10px;min-height:44px;font-size:16px"><input type="checkbox" class="pa" value="${i}" ${!recId || i === recId ? "checked" : ""} style="width:22px;min-height:22px;flex:none">${esc(r.nome)}, ${mmss(r.dur || 0)}</label>`).join("")}<button class="b p" id="pvai">${ja ? "Atualizar e ver link" : "Criar link"}</button><p id="pmsg" role="status" hidden></p>` : ""}
  ${letra ? `<h3>Só a letra cifrada</h3><div class="row"><a class="b lk" href="${esc(zap(txt))}" target="_blank" rel="noopener">Mandar no WhatsApp</a><button class="b" id="pcop">Copiar letra</button></div>` : ""}
  ${recs.length ? `<h3>Só o áudio</h3>${nativo ? "" : `<p class="sm">Baixe e anexe na conversa.</p>`}<div class="row">${recs.map(([i, r]) => `<button class="b" data-som="${i}">${nativo ? "Enviar" : "Baixar"} ${esc(r.nome)}</button>`).join("")}</div>` : ""}
  <button class="t" id="pfecha" style="justify-self:start">Fechar</button></div>`;
  dlg.onclose = null; dlg.showModal(); $("pfecha").onclick = () => dlg.close();
  if ($("pcop")) $("pcop").onclick = e => copia(e.target, txt);
  dlg.querySelectorAll("[data-som]").forEach(b => b.onclick = async () => {
    const r = S.recs[b.dataset.som], x = b.textContent;
    try { b.textContent = "Carregando…"; const bl = await audioDe(b.dataset.som); b.textContent = x; const f = new File([bl], r.nome.replace(/[\/\\:]/g, " ") + ext(r.mime), { type: r.mime }); if (nativo && navigator.canShare?.({ files: [f] })) await navigator.share({ files: [f] }); else await baixar(f.name, bl); }
    catch (e) { b.textContent = e?.name === "AbortError" ? x : "Não deu certo. Tente de novo."; }
  });
  if ($("pvai")) $("pvai").onclick = async () => {
    const b = $("pvai"), diz = t => { if ($("pmsg")) { $("pmsg").hidden = false; $("pmsg").textContent = t; } }, quer = [...dlg.querySelectorAll(".pa:checked")].map(x => x.value); b.disabled = true; diz("Preparando…");
    const antes = (SH[id]?.audios || []).slice(), feitos = [];
    try {
      const audios = [];
      for (const i of quer) {
        const r = S.recs[i], v = antes.find(a => a.id === i); if (v) { audios.push({ ...v, nome: r.nome }); continue; }
        const bl = await audioDe(i), a = { id: i, nome: r.nome, dur: r.dur || 0, mime: r.mime, n: Math.ceil(bl.size / PED) }; feitos.push(a);
        await parte.som.porAudio(id + "-" + i, bl, p => diz("Enviando áudio, " + Math.round(p * 100) + "%")); audios.push(a);
      }
      const d = { nome: m.nome || "", texto: m.texto, tom: m.tom || "", gen: m.gen || "", by: parte.eu, at: Date.now(), audios };
      await parte.c.doc(id).set(d); SH = { ...SH, [id]: d };
      antes.filter(a => !quer.includes(a.id)).forEach(a => parte.som.tirarAudio(id + "-" + a.id, a.n).catch(() => {}));
      dlg.close(); abreParte(id);
    } catch (e) { feitos.forEach(a => parte.som.tirarAudio(id + "-" + a.id, a.n).catch(() => {})); diz(e?.code === "quota_exceeded" ? "O espaço acabou. Apague guias antigas e tente de novo." : "Não consegui criar o link. Tente de novo."); b.disabled = false; }
  };
}
function abreParte(i) {
  const s = SH[i]; if (!s) return; verP = i; const meu = s.by === parte.eu;
  $("pnome").textContent = s.nome || "Sem nome"; $("pdet").textContent = [s.tom && "Tom " + s.tom, GEN[s.gen], dia(s.at)].filter(Boolean).join(", ");
  $("penvio").hidden = !meu; $("pzap").href = zap(`Ouça a minha música "${s.nome || "Sem nome"}": ${linkDe(i)}`); $("plinkt").textContent = linkDe(i);
  $("psons").innerHTML = (s.audios || []).map((a, k) => `<div class="item"><b>${esc(a.nome)}</b> <span class="dim sm">${mmss(a.dur || 0)}</span><div data-k="${k}"><button class="b" style="margin-top:8px">Ouvir</button></div></div>`).join("");
  $("pcif").innerHTML = s.texto.trim() ? cifraHTML(s.texto, false) : ""; $("pguarda").hidden = meu; $("ptira").hidden = !(meu || parte.dono) || !parte.escreve;
  try { history.replaceState(null, "", "#m-" + i); } catch (e) {} vai("parte");
}
$("psons").onclick = async e => {
  const b = e.target.closest("button"); if (!b) return; const d = b.parentElement, i = verP, a = SH[i].audios[+d.dataset.k]; b.disabled = true; b.textContent = "Carregando…";
  try { const bl = await parte.som.lerAudio(i + "-" + a.id, a), au = document.createElement("audio"); au.controls = true; au.style.cssText = "width:100%;margin-top:8px"; au.src = URL.createObjectURL(bl); au.onerror = () => { d.textContent = "Este aparelho não toca esse formato de áudio."; }; d.replaceChildren(au); au.play().catch(() => {}); }
  catch (x) { b.disabled = false; b.textContent = "Não carregou. Tentar de novo"; }
};
$("pcopl").onclick = e => copia(e.target, linkDe(verP));
$("pguarda").onclick = async () => { if (!pronto) return; const s = SH[verP], i = uid(); try { await por("songs", i, { nome: s.nome, texto: s.texto, tom: s.tom, gen: s.gen, pasta: "", at: Date.now() }); abreLetra(i); } catch (e) {} };
$("ptira").onclick = async () => {
  const i = verP, s = SH[i]; if (!await pergunta({ titulo: "Parar de compartilhar?", texto: "O link deixa de funcionar. A sua música continua guardada no seu caderno.", ok: "Parar de compartilhar", perigo: 1 })) return;
  try { await parte.c.doc(i).delete(); (s.audios || []).forEach(a => parte.som.tirarAudio(i + "-" + a.id, a.n).catch(() => {})); const n = { ...SH }; delete n[i]; SH = n; if (view === "parte") { pasta = "*"; ir("musicas"); } } catch (e) { aviso("Não consegui parar de compartilhar. Tente de novo."); }
};

/* ---------- gravador ---------- */
let rec = null, fluxo = null, ac = null, an = null, blobG = null, durG = 0, t0 = 0, soma = 0, quadro = 0;
const barras = [];
const AC = window.AudioContext || window.webkitAudioContext;
const letraNaTela = () => { const s = S.songs[$("gsong").value]; $("gletra").innerHTML = s ? `<h2>${esc(s.nome || "Sem nome")}</h2>` + cifraHTML(s.texto, false) : ""; };
$("gsong").onchange = letraNaTela;
const msgMic = e => e?.name === "NotFoundError" ? "Não achei microfone neste aparelho." : "O microfone não está liberado. Se você acabou de permitir, toque de novo. Abra este app direto no Safari ou no Chrome, não por dentro do WhatsApp ou do Instagram, e permita o microfone nos ajustes do navegador.";
async function mic() { if (!navigator.mediaDevices?.getUserMedia) throw new Error("sem"); return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); }
const agoraG = () => soma + (rec?.state === "recording" ? (performance.now() - t0) / 1000 : 0);
function onda() {
  const c = $("onda"), w = c.clientWidth, h = 90, d = Math.min(2, devicePixelRatio || 1); if (c.width !== Math.round(w * d)) { c.width = Math.round(w * d); c.height = h * d; }
  const x = c.getContext("2d"); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); x.fillStyle = "#35d67f"; const n = Math.floor(w / 6), v = barras.slice(-n);
  for (let i = 0; i < n; i++) { const a = v[i + v.length - n] ?? 0, y = Math.max(3, a * h); x.fillRect(i * 6, (h - y) / 2, 3, y); }
}
let ultB = 0;
function anima(t) {
  if (!rec) return; $("tempo").textContent = mmss(agoraG());
  if (rec.state === "recording" && an && t - ultB > 60) { ultB = t; const u = new Uint8Array(an.fftSize); an.getByteTimeDomainData(u); let m = 0; for (const v of u) m = Math.max(m, Math.abs(v - 128)); barras.push(Math.min(1, m / 90)); if (barras.length > 400) barras.splice(0, 200); onda(); }
  quadro = requestAnimationFrame(anima);
}
$("bgrav").onclick = async () => {
  if (rec) return rec.stop();
  if (blobG && !await pergunta({ titulo: "Gravar outra?", texto: "A guia que está aqui ainda não foi salva e será descartada.", ok: "Gravar outra", perigo: 1 })) return;
  limpaG(); document.querySelectorAll("audio").forEach(a => a.pause());
  $("bgrav").disabled = true; $("gmsg").textContent = "Abrindo o microfone…";
  try {
    if (!window.MediaRecorder) throw new Error("sem"); fluxo = await mic();
    const tipo = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg"].find(x => MediaRecorder.isTypeSupported(x)), ped = [];
    const r = new MediaRecorder(fluxo, { ...(tipo ? { mimeType: tipo } : {}), audioBitsPerSecond: 64000 });
    r.ondataavailable = e => { if (e.data.size) ped.push(e.data); };
    r.onstop = () => { durG = soma; cancelAnimationFrame(quadro); fluxo.getTracks().forEach(t => t.stop()); ac?.close().catch(() => {}); ac = an = rec = null; estadoG(); pronta(new Blob(ped, { type: (r.mimeType || tipo || "audio/mp4").split(";")[0] })); };
    r.onpause = () => { soma += (performance.now() - t0) / 1000; estadoG(); }; r.onresume = () => { t0 = performance.now(); estadoG(); };
    fluxo.getAudioTracks()[0].onended = () => { if (rec) para(); };
    try { ac = new AC(); ac.resume(); an = ac.createAnalyser(); an.fftSize = 512; ac.createMediaStreamSource(fluxo).connect(an); } catch (e) { an = null; }
    barras.length = 0; soma = 0; rec = r; t0 = performance.now(); r.start(1000); estadoG(); quadro = requestAnimationFrame(anima);
  } catch (e) { fluxo?.getTracks().forEach(t => t.stop()); $("gmsg").textContent = e?.message === "sem" ? "Este navegador não grava áudio. Grave no gravador do celular e use Importar áudio." : msgMic(e); }
  $("bgrav").disabled = false;
};
function para() { if (rec.state === "recording") soma += (performance.now() - t0) / 1000; rec.stop(); }
{ const o = $("bgrav").onclick; $("bgrav").onclick = () => rec ? para() : o(); }
$("pausa").onclick = () => rec && (rec.state === "recording" ? rec.pause() : rec.resume());
function estadoG() {
  const on = !!rec, p = on && rec.state === "paused"; $("bgrav").classList.toggle("on", on); $("bgrav").setAttribute("aria-label", on ? "Parar" : "Gravar"); $("pausa").hidden = !on; $("pausa").textContent = p ? "Continuar" : "Pausar";
  $("gmsg").textContent = on ? (p ? "Pausado." : "Gravando. Toque no quadrado para parar.") : ""; document.querySelector('nav [data-v="gravar"]').classList.toggle("on", on);
}
let urlP = "";
function pronta(b, nome) {
  if (!b.size) { $("gmsg").textContent = "A gravação saiu vazia. Tente de novo."; return; }
  blobG = b; URL.revokeObjectURL(urlP); $("prev").src = urlP = URL.createObjectURL(b); $("salvar").hidden = false; $("tempo").textContent = mmss(durG);
  const s = S.songs[$("gsong").value]; $("gnome").value = nome || (s?.nome ? "Guia " + s.nome : "Guia " + new Date().toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }));
  $("gmsg").textContent = "Pronto. Ouça e salve."; $("salvar").scrollIntoView({ block: "nearest" });
}
function limpaG() { blobG = null; $("prev").removeAttribute("src"); $("salvar").hidden = true; $("tempo").textContent = "0:00"; $("gmsg").textContent = "Toque no botão vermelho para gravar."; }
$("gdesc").onclick = async () => { if (await pergunta({ titulo: "Descartar esta guia?", texto: "Ela ainda não foi salva.", ok: "Descartar", perigo: 1 })) limpaG(); };
$("gbaixar").onclick = () => blobG && baixar(($("gnome").value || "guia") + ext(blobG.type), blobG);
$("gsalvar").onclick = async () => {
  if (!blobG) return; const b = blobG, i = uid(), bt = $("gsalvar"), dados = { nome: $("gnome").value.trim() || "Guia", pasta: $("gpasta").value, song: $("gsong").value, dur: durG, mime: b.type, tam: b.size, at: Date.now() };
  if (!pronto) { $("gmsg").textContent = "Suas músicas ainda estão abrindo. Tente salvar em instantes."; return; }
  bt.disabled = $("bgrav").disabled = true; bt.textContent = "Salvando…";
  try { dados.n = await store.porAudio(i, b, p => bt.textContent = "Salvando " + Math.round(p * 100) + "%"); await por("recs", i, dados); memo.set(i, b); limpaG(); if (dados.song && S.songs[dados.song]) abreLetra(dados.song); else { pasta = dados.pasta || null; ir("musicas"); } }
  catch (e) { delete S.recs[i]; delete fila["recs/" + i]; store.tirarAudio(i, Math.ceil(b.size / PED)).catch(() => {}); $("gmsg").textContent = e?.code === "quota_exceeded" ? "O espaço acabou. Baixe este áudio e apague guias antigas." : "Não consegui salvar. A guia continua aqui: tente de novo ou baixe o áudio."; $("grav").scrollIntoView({ block: "nearest" }); }
  bt.disabled = $("bgrav").disabled = false; bt.textContent = "Salvar guia";
};
$("importar").onclick = () => $("arq").click();
$("arq").onchange = async () => {
  const f = $("arq").files[0]; $("arq").value = ""; if (!f || rec) return;
  if (f.size > 15e6) { $("gmsg").textContent = "Esse arquivo é grande demais (o limite é 15 MB)."; return; }
  const m = f.type || (/\.mp3$/i.test(f.name) ? "audio/mpeg" : /\.wav$/i.test(f.name) ? "audio/wav" : "audio/mp4");
  const a = new Audio(), u = URL.createObjectURL(f); durG = await new Promise(r => { a.onloadedmetadata = () => r(isFinite(a.duration) ? a.duration : 0); a.onerror = () => r(0); setTimeout(() => r(0), 4000); a.src = u; }); URL.revokeObjectURL(u);
  pronta(new Blob([f], { type: m }), f.name.replace(/\.\w+$/, ""));
};
addEventListener("beforeunload", e => { if (rec || blobG) e.preventDefault(); });

/* ---------- rimas ---------- */
let ultRima = "saudade";
function mostraRimas(el, p, usa) {
  p = (p || "").trim(); const r = p && Rimas.rimas(p); if (!r) { el.innerHTML = p ? `<p>Digite uma palavra com letras.</p>` : ""; return; }
  const bt = (l, k) => { const m = l.slice(0, 40), x = l.slice(40); return `<div class="rs">${m.map(o => `<button data-w="${esc(o.w)}">${esc(o.w)}</button>`).join("")}${x.length ? `<button class="vm" data-k="${k}">Mais ${x.length}</button>` : ""}</div>`; };
  const g = {}; r.perf.forEach(o => (g[Math.min(o.s, 5)] = g[Math.min(o.s, 5)] || []).push(o));
  el.className = "grupo"; el.style.gap = "24px";
  el.innerHTML = (Object.keys(g).map(k => `<div class="grupo"><h3>${k === "5" ? "5 sílabas ou mais" : k + (k === "1" ? " sílaba" : " sílabas")}</h3>${bt(g[k], k)}</div>`).join("") || `<p>Não achei rima perfeita para “${esc(p)}”.</p>`)
    + (r.aprox.length ? `<div class="grupo"><h3>Rimas aproximadas</h3><p class="dim sm">Mesmas vogais, consoantes diferentes.</p>${bt(r.aprox, "a")}</div>` : "")
    + (sample ? `<div class="grupo"><h3>Mais ideias</h3><button class="b" data-ia="1" style="justify-self:start">Pedir mais rimas ao Claude</button><div class="rs" data-ir="1"></div></div>` : "");
  el.onclick = async e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.classList.contains("vm")) { const l = b.dataset.k === "a" ? r.aprox : g[b.dataset.k]; b.parentElement.innerHTML = l.map(o => `<button data-w="${esc(o.w)}">${esc(o.w)}</button>`).join(""); return; }
    if (b.dataset.ia) {
      b.disabled = true; b.textContent = "Procurando rimas…"; const o = el.querySelector("[data-ir]");
      try { const l = await sample.json(`Você ajuda compositores de música brasileira. Liste 24 palavras ou expressões curtas (até 3 palavras) que rimam de verdade, no som do português do Brasil, com "${p.slice(0, 40)}" e que caibam em letra de música. Não repita: ${r.perf.slice(0, 40).map(x => x.w).join(", ")}. Responda só um array JSON de strings.`); o.innerHTML = (Array.isArray(l) ? l : []).slice(0, 30).map(x => `<button data-w="${esc(x)}">${esc(x)}</button>`).join(""); b.textContent = "Pedir mais rimas ao Claude"; }
      catch (x) { b.textContent = erroIA(x); } b.disabled = false; return;
    }
    if (b.dataset.w) usa ? usa(b.dataset.w) : (async () => { let ok = 1; try { await navigator.clipboard.writeText(b.dataset.w); } catch (x) { ok = 0; } const t = b.textContent; b.textContent = ok ? "Copiada" : t; setTimeout(() => b.textContent = t, 900); })();
  };
}
$("frima").onsubmit = e => { e.preventDefault(); ultRima = $("rpal").value; $("rpal").blur(); mostraRimas($("rres"), ultRima); };
$("rpal").value = ultRima;
const erroIA = e => ({ rate_limited: "Limite de uso atingido. Tente mais tarde.", not_granted: "Você não liberou o uso do Claude neste app.", sampling_disabled: "O Claude não está disponível nesta conta.", session_expired: "Entre de novo na sua conta do Claude.", refused: "O Claude não respondeu a este pedido." }[e?.code] || "Não deu certo. Toque para tentar de novo.");

/* ---------- ranking ---------- */
const P = Object.fromEntries(Object.entries(PARADAS).map(([k, v]) => [k, { ...v, itens: v.itens.split("\n").map((l, i) => { const [t, a, g] = l.split("|"); return { p: i + 1, t, a, g }; }) }]));
let base = "radio", cat = "", buscando = false;
function desenhaParadas() {
  const vivo = cat && S.ranks[cat] && base === "vivo", c = GEN[cat] || "geral";
  $("pbase").innerHTML = Object.entries(P).map(([k, v]) => `<button data-b="${k}" aria-pressed="${base === k}">${v.nome}</button>`).join("") + (cat && S.ranks[cat] ? `<button data-b="vivo" aria-pressed="${base === "vivo"}">Busca de ${dia(S.ranks[cat].at)}</button>` : "");
  $("pcat").innerHTML = `<button data-c="" aria-pressed="${!cat}">Todas</button>` + Object.entries(GEN).map(([k, v]) => `<button data-c="${k}" aria-pressed="${cat === k}">${v}</button>`).join("");
  const d = vivo ? S.ranks[cat] : P[base === "vivo" ? "radio" : base], q = semA($("pbusca").value), l = d.itens.filter(x => (vivo || !cat || x.g === cat) && (!q || semA(x.t + " " + x.a).includes(q)));
  const url = /^https?:\/\//.test(d.url || "") ? d.url : "";
  $("pinfo").innerHTML = `${esc(vivo ? c + ", " + (d.quando || "") : d.nome + ", " + d.quando)}. Fonte: ${url ? `<a href="${esc(url)}" target="_blank" rel="noopener" style="color:var(--blue)">${esc(d.fonte)}</a>` : esc(d.fonte)}`;
  $("pvivo").hidden = !temWeb; $("pvivo").disabled = buscando; if (!buscando) $("pvivo").textContent = cat ? `Buscar ranking atual de ${c}` : "Escolha uma categoria para buscar o atual"; if (!cat) $("pvivo").disabled = true;
  $("plista").innerHTML = l.map(x => `<div class="item"><div class="row"><span class="pos${x.p < 4 ? " top" : ""}">${esc(x.p)}</span><div class="grow"><b>${esc(x.t)}</b><div class="dim sm">${esc(x.a)}${!vivo && !cat ? ", " + GEN[x.g] : ""}</div></div><button class="t" data-art="${esc(String(x.a).split(",")[0])}">Ver artista</button></div></div>`).join("") || `<div class="vazio"><h2>${q ? "Nada encontrado" : c + " não aparece neste ranking"}</h2><p>${q ? "Tente outro nome ou outra categoria." : temWeb ? "Use o botão acima para buscar o ranking atual dessa categoria na internet." : "Escolha outra categoria ou outro ranking."}</p></div>`;
}
$("pbase").onclick = e => { if (e.target.dataset.b) { base = e.target.dataset.b; desenhaParadas(); } };
$("pcat").onclick = e => { if (e.target.dataset.c != null) { cat = e.target.dataset.c; base = S.ranks[cat] ? "vivo" : base === "vivo" ? "radio" : base; desenhaParadas(); } };
$("pbusca").oninput = desenhaParadas;
$("plista").onclick = e => { const a = e.target.dataset.art; if (a) { ir("artistas"); $("anome").value = a; mostraArtista(a); } };
$("pvivo").onclick = async () => {
  const c = cat; buscando = true; $("pvivo").disabled = true; $("pvivo").textContent = "Buscando, pode levar um minuto…"; let erro = "";
  try {
    const d = await sample.json(`Hoje é ${new Date().toLocaleDateString("pt-BR")}. Procure na internet o ranking mais recente das músicas de ${GEN[c]} mais tocadas no Brasil (rádio ou streaming). Use uma única fonte confiável e só músicas que estão mesmo nela, na ordem dela, até 30. Não invente posições. Responda só JSON: {"quando":"período do ranking","fonte":"nome do site","url":"https://...","itens":[{"p":1,"t":"música","a":"artista"}]}. Se não achar um ranking, responda {"itens":[]}.`, { webSearch: true });
    const it = (d?.itens || []).filter(x => x?.t && x?.a).slice(0, 30).map((x, i) => ({ p: Number(x.p) || i + 1, t: String(x.t), a: String(x.a) }));
    if (it.length) { guarda("ranks", c, { quando: String(d.quando || ""), fonte: String(d.fonte || "internet"), url: String(d.url || ""), itens: it, at: Date.now() }); if (cat === c) base = "vivo"; } else erro = "Não achei um ranking atual dessa categoria";
  } catch (e) { erro = erroIA(e); }
  buscando = false; desenhaParadas(); if (erro) $("pvivo").textContent = erro;
};

/* ---------- artistas ---------- */
const chaveA = n => semA(n).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
function desenhaArtistas() {
  const l = ord(S.artists); $("asalvos").innerHTML = l.length ? `<h2>Perfis salvos</h2><div class="rs">${l.map(([i, a]) => `<button data-n="${esc(a.nome)}">${esc(a.nome)}</button>`).join("")}</div>` : "";
  const m = {}; P.radio.itens.filter(x => x.g !== "I").forEach(x => x.a.split(", ").forEach(a => m[a] = (m[a] || 0) + 1));
  $("atop").innerHTML = Object.entries(m).filter(x => x[1] > 1).sort((a, b) => b[1] - a[1]).map(([a, n]) => `<button data-n="${esc(a)}">${esc(a)} <span class="dim" style="font-weight:400">${n} músicas</span></button>`).join("");
}
$("asalvos").onclick = $("atop").onclick = e => { const n = e.target.closest("button")?.dataset.n; if (n) { $("anome").value = n; mostraArtista(n); $("main").scrollTop = 0; } };
const li = a => `<ul>${(Array.isArray(a) ? a : []).map(x => `<li>${esc(typeof x === "string" ? x : [x.musica, x.ano].filter(Boolean).join(", "))}</li>`).join("")}</ul>`;
const msgA = t => { $("amsg").textContent = t; $("amsg").hidden = !t; };
let artAtual = "";
function mostraArtista(n) {
  artAtual = n; const a = S.artists[chaveA(n)], d = a?.d; msgA("");
  if (!d) { const no = [...P.radio.itens.filter(x => semA(x.a).includes(semA(n)))]; $("aficha").innerHTML = no.length ? `<div><h2>${esc(n)} no ranking das rádios</h2>${li(no.map(x => `${x.p}º lugar, ${x.t}`))}</div>` : ""; msgA(no.length ? "" : "Esse artista não aparece no ranking das rádios gravado no app."); return; }
  const f = (t, v) => v ? `<div><h3>${t}</h3><p>${esc(v)}</p></div>` : "", k = (t, v) => v?.length ? `<div><h3>${t}</h3>${li(v)}</div>` : "";
  $("aficha").innerHTML = `<div class="destq"><h2>${esc(a.nome)}</h2><p>${esc(d.resumo)}</p></div><div class="g">${k("Temas que mais canta", d.temas)}${k("O que tem chance de encaixar", d.encaixa)}${k("O que evitar", d.evita)}${f("Jeito de falar na letra", d.linguagem)}${f("Melodia e andamento", d.melodia)}${f("Voz", d.voz)}${f("Estrutura das músicas", d.estrutura)}${k("Compositores que já gravou", d.compositores)}${k("Lançamentos recentes", d.recentes)}${f("Como chegar com a música", d.caminho)}</div>
  <div class="grupo"><h3>Combina com a minha música?</h3><div class="row"><select id="csong" class="grow" aria-label="Escolher música">${opSongs("")}</select><button class="b p" id="cbtn">Comparar</button></div><div id="cres"></div></div>
  <p class="sm dim">Análise de ${dia(a.at)}, feita pelo Claude${d.fontes?.length ? " com pesquisa na internet" : ", sem fontes; confira antes de usar"}. ${(d.fontes || []).filter(x => /^https?:\/\//.test(x?.url)).slice(0, 6).map(x => `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.titulo || "fonte")}</a>`).join(", ")}</p>`;
  $("cbtn").onclick = async () => {
    const s = S.songs[$("csong").value], o = $("cres"); if (!s?.texto.trim()) { o.textContent = "Escolha uma música que já tenha letra."; return; } if (!sample) { o.textContent = "Abra pela sua conta do Claude para comparar."; return; }
    $("cbtn").disabled = true; o.textContent = "Lendo sua letra…"; const { fontes, ...pf } = d;
    try { const r = await sample.json(`Você é um produtor musical brasileiro sincero. Compare a letra de um compositor com o perfil do artista. Aponte problemas reais, sem elogio vazio.\nPERFIL de ${a.nome}: ${JSON.stringify(pf).slice(0, 6000)}\nLETRA "${s.nome}" (acordes entre colchetes, tom ${s.tom || "não informado"}):\n${s.texto.slice(0, 8000)}\nResponda só JSON: {"veredito":"uma frase dizendo se combina muito, em parte ou pouco, e por quê","fortes":["..."],"ajustes":["mudança concreta, citando o trecho da letra do compositor"]}`); o.innerHTML = `<p style="font-weight:600">${esc(r.veredito)}</p><div class="g">${k("Pontos fortes", r.fortes)}${k("O que ajustar", r.ajustes)}</div>`; }
    catch (e) { o.textContent = erroIA(e); } if ($("cbtn")) $("cbtn").disabled = false;
  };
}
$("fart").onsubmit = async e => {
  e.preventDefault(); const n = $("anome").value.trim().slice(0, 80); if (!n) return; $("anome").blur();
  if (!sample) return mostraArtista(n);
  $("abtn").disabled = true; msgA(`Pesquisando ${n}. Pode levar um ou dois minutos…`); $("aficha").innerHTML = "";
  try {
    const d = await sample.json(`Hoje é ${new Date().toLocaleDateString("pt-BR")}. ${temWeb ? "Pesquise na internet" : "Use o que você sabe"} sobre o cantor, a cantora, a dupla ou o grupo "${n}", da música, e monte um perfil artístico para um compositor brasileiro que quer mandar música para ele. Fale só da carreira e da obra, nada da vida particular. Não transcreva versos. Não invente: se não achar um dado, deixe "" ou []. Responda só JSON, em português simples, frases curtas: {"achou":true,"nome":"nome artístico","resumo":"2 frases","temas":["até 6, do mais comum ao menos"],"linguagem":"","melodia":"andamento, levada, refrão","voz":"região, extensão, segunda voz se dupla","estrutura":"","compositores":["até 8 nomes confirmados"],"recentes":[{"musica":"","ano":""}],"encaixa":["até 5 ideias de música que combinariam"],"evita":["até 4"],"caminho":"como compositores costumam chegar: escritório, editora, produtor, só se for público","fontes":[{"titulo":"","url":"https://..."}]}. Se não for um artista da música, responda {"achou":false}.`, temWeb ? { webSearch: true } : {});
    if (!d?.achou) msgA("Não achei esse artista. Confira como o nome é escrito.");
    else { if (!temWeb) d.fontes = []; const nome = String(d.nome || n); guarda("artists", chaveA(nome), { nome, d, at: Date.now() }); desenhaArtistas(); if (view === "artistas") mostraArtista(nome); }
  } catch (x) { msgA(erroIA(x)); }
  $("abtn").disabled = false;
};

/* ---------- afinador ---------- */
const AF = { "Violão padrão": "E2 A2 D3 G3 B3 E4", "Violão meio tom abaixo": "Eb2 Ab2 Db3 Gb3 Bb3 Eb4", "Violão com sexta em Ré": "D2 A2 D3 G3 B3 E4", "Viola Cebolão em Mi": "B2 E3 G#3 B3 E4", "Viola Cebolão em Ré": "A2 D3 F#3 A3 D4", "Viola Rio Abaixo": "G2 D3 G3 B3 D4", "Cavaquinho (Ré Sol Si Ré)": "D4 G4 B4 D5", "Ukulele": "G4 C4 E4 A4", "Baixo 4 cordas": "E1 A1 D2 G2", "Violino": "G3 D4 A4 E5", "Qualquer nota": "" };
$("afsel").innerHTML = Object.keys(AF).map(k => `<option>${k}</option>`).join("");
const midi = n => grau(n.slice(0, -1)) + 12 * (+n.slice(-1) + 1), hz = m => 440 * 2 ** ((m - 69) / 12);
const falado = n => NOM[n[0]] + (n[1] === "#" ? " sustenido" : n[1] === "b" ? " bemol" : "");
$("marcas").innerHTML = Array.from({ length: 21 }, (_, i) => { const a = (i - 10) * 6; return `<line x1="200" y1="${i % 5 ? 28 : 18}" x2="200" y2="40" stroke="#fff" stroke-width="${i === 10 ? 5 : 2}" opacity="${i === 10 ? 1 : .7}" transform="rotate(${a} 200 185)"/>`; }).join("");
let cordas = []; const desenhaCordas = () => { cordas = AF[$("afsel").value].split(" ").filter(Boolean); const l = cordas.length ? cordas : NT.map(n => n + "4"); $("cordas").innerHTML = l.map((n, i) => `<button data-n="${n}" aria-label="Ouvir ${falado(n)}">${n.slice(0, -1)}<span>${cordas.length ? cordas.length - i + "ª corda" : falado(n)}</span></button>`).join(""); };
$("afsel").onchange = desenhaCordas; desenhaCordas();
let tom = null, fA = null, cA = null, aA = null, laco = 0, hist = [], mudo = 0;
$("cordas").onclick = e => {
  const n = e.target.closest("button")?.dataset.n; if (!n) return; tom = cA || tom || new AC(); tom.resume(); const t = tom.currentTime, f = hz(midi(n)), g = tom.createGain(); mudo = performance.now() + 2600;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.35, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + 2.500); g.connect(tom.destination);
  [[1, 1], [2, .5], [3, .25], [4, .12]].forEach(([h, v]) => { const o = tom.createOscillator(), q = tom.createGain(); q.gain.value = v; o.frequency.value = f * h; o.connect(q).connect(g); o.start(t); o.stop(t + 2.600); });
};
function altura(b, sr) { // YIN
  let e = 0; for (const v of b) e += v * v; if (Math.sqrt(e / b.length) < .006) return 0;
  const max = Math.min(Math.floor(sr / 36), b.length >> 1), min = Math.floor(sr / 1100), W = b.length - max, d = new Float32Array(max + 1); let s = 0;
  for (let t = 1; t <= max; t++) { let x = 0; for (let i = 0; i < W; i += 2) { const y = b[i] - b[i + t]; x += y * y; } s += x; d[t] = s ? x * t / s : 1; }
  for (let t = min; t < max; t++) if (d[t] < .15) { while (t + 1 < max && d[t + 1] < d[t]) t++; const a = d[t - 1], c = d[t + 1], q = a + c - 2 * d[t]; return sr / (t + (q ? (a - c) / (2 * q) : 0)); }
  return 0;
}
function mede() {
  if (!aA) return; laco = setTimeout(mede, 90); if (performance.now() < mudo) return;
  const b = new Float32Array(aA.fftSize); aA.getFloatTimeDomainData(b); const f = altura(b, cA.sampleRate); if (!f) { hist = []; return; }
  hist.push(f); if (hist.length > 5) hist.shift(); const m = [...hist].sort((x, y) => x - y)[hist.length >> 1], n = 69 + 12 * Math.log2(m / 440);
  let nome, c; if (cordas.length) { nome = cordas.reduce((x, y) => Math.abs(midi(y) - n) < Math.abs(midi(x) - n) ? y : x); c = (n - midi(nome)) * 100; } else { const r = Math.round(n); nome = NT[(r + 120) % 12] + (Math.floor(r / 12) - 1); c = (n - r) * 100; }
  const ok = Math.abs(c) <= 5; $("nota").textContent = nome.slice(0, -1); $("agulha").setAttribute("transform", `rotate(${Math.max(-60, Math.min(60, c * 1.2))} 200 185)`); $("agulha").setAttribute("stroke", ok ? "#35d67f" : "#fff");
  $("dica").textContent = ok ? falado(nome) + " afinado" : c < 0 ? `Está baixo ${Math.round(-c)} centésimos. Aperte a corda.` : `Está alto ${Math.round(c)} centésimos. Afrouxe a corda.`;
  document.querySelectorAll("#cordas button").forEach(x => x.classList.toggle("on", x.dataset.n === nome));
}
function paraAfin() { clearTimeout(laco); fA?.getTracks().forEach(t => t.stop()); cA?.close().catch(() => {}); if (tom === cA) tom = null; fA = cA = aA = null; hist = []; $("afbtn").textContent = "Ligar afinador"; $("nota").textContent = "–"; $("dica").textContent = "Ligue o microfone e toque uma corda."; $("agulha").setAttribute("transform", "rotate(0 200 185)"); }
$("afbtn").onclick = async () => {
  if (aA) return paraAfin(); if (rec) { $("dica").textContent = "Pare a gravação antes de afinar."; return; } $("afbtn").disabled = true;
  try { const c = new AC(); c.resume(); try { fA = await mic(); } catch (e) { c.close(); throw e; } cA = c; aA = c.createAnalyser(); aA.fftSize = 4096; c.createMediaStreamSource(fA).connect(aA); $("afbtn").textContent = "Desligar"; $("dica").textContent = "Toque uma corda por vez."; mede(); }
  catch (e) { $("dica").textContent = msgMic(e) + " Enquanto isso, afine de ouvido pelas notas abaixo."; }
  $("afbtn").disabled = false;
};

/* ---------- início ---------- */
let volta = null; const hot = window.claude?.hot;
hot?.snapshot(() => { if (view === "letra") salvaLetra(); return { sid: view === "letra" ? cur : null }; });
{ let visto = 0; try { visto = localStorage.getItem("instala"); } catch (e) {} $("instala").hidden = !!visto || navigator.standalone === true || matchMedia("(display-mode: standalone)").matches; $("instalaok").onclick = () => { $("instala").hidden = true; try { localStorage.setItem("instala", "1"); } catch (e) {} }; }
desenhaParadas(); desenhaArtistas(); mostraRimas($("rres"), ultRima); rota(); onda();
const comeca = d => { volta = d; iniciar(); };
hot?.ready ? hot.ready(comeca) : comeca(hot?.data);
}
