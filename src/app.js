const $ = id => document.getElementById(id);
const { IDIOMAS, preencher, formatarData, linkWhatsApp, lerLista, gerarICS } = Core;

// Só os modelos são salvos. Dados de pacientes nunca.
const ler = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const salvar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

let modelos = [], areas = [];
const valores = () => ({
  nome: $("nome").value, data: formatarData($("data").value),
  hora: $("hora").value, clinica: $("clinica").value
});

function el(tag, props, pai) {
  const e = Object.assign(document.createElement(tag), props);
  if (pai) pai.append(e);
  return e;
}

async function copiar(texto, botao) {
  const antes = botao.textContent;
  try { await navigator.clipboard.writeText(texto); botao.textContent = "Copiado"; }
  catch { botao.textContent = "Não foi possível copiar"; }
  setTimeout(() => botao.textContent = antes, 2000);
}

function atualizar() {
  areas.forEach((a, i) => a.saida.value = preencher(modelos[i], valores()));
}

function montar() {
  const idioma = $("idioma").value;
  const salvos = ler("modelos-" + idioma);
  modelos = IDIOMAS[idioma].map(([, m], i) => salvos?.[i] ?? m);
  $("msgs").textContent = "";
  areas = IDIOMAS[idioma].map(([titulo], i) => {
    const s = el("section", {}, $("msgs"));
    el("h2", { textContent: titulo }, s);
    const saida = el("textarea", { rows: 3, readOnly: true, ariaLabel: titulo }, s);
    const copia = el("button", { textContent: "Copiar" }, s);
    copia.onclick = () => copiar(saida.value, copia);
    const zap = el("button", { textContent: "Abrir no WhatsApp" }, s);
    zap.onclick = () => {
      const url = linkWhatsApp($("telefone").value, saida.value);
      if (url) window.open(url, "_blank", "noopener");
      else $("telefone").focus();
    };
    const det = el("details", {}, s);
    el("summary", { textContent: "Editar modelo" }, det);
    const mod = el("textarea", { rows: 3, value: modelos[i], ariaLabel: "Modelo: " + titulo }, det);
    mod.oninput = () => { modelos[i] = mod.value; salvar("modelos-" + idioma, modelos); atualizar(); };
    return { saida };
  });
  atualizar();
}

$("restaurar").onclick = () => {
  try { localStorage.removeItem("modelos-" + $("idioma").value); } catch {}
  montar();
};

$("agenda").onclick = () => {
  const ics = gerarICS({ data: $("data").value, hora: $("hora").value, titulo: `Avaliação: ${$("nome").value}` });
  if (!ics) return $("data").focus();
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  el("a", { href: url, download: "avaliacao.ics" }).click();
  URL.revokeObjectURL(url);
};

$("gerar").onclick = () => {
  $("resultado").textContent = "";
  const i = Number($("etapa").value);
  lerLista($("lista").value).forEach(p => {
    const s = el("p", {}, $("resultado"));
    if (!p.valido) { s.textContent = `Linha ${p.linha}: confira nome, data e horário.`; return; }
    const texto = preencher(modelos[i], { ...p, clinica: $("clinica").value });
    el("span", { textContent: texto + " " }, s);
    const url = linkWhatsApp(p.telefone, texto);
    if (url) el("a", { href: url, target: "_blank", rel: "noopener", textContent: "WhatsApp" }, s);
    else { const b = el("button", { textContent: "Copiar" }, s); b.onclick = () => copiar(texto, b); }
  });
};

document.querySelectorAll("#dados input").forEach(i => i.addEventListener("input", atualizar));
$("idioma").onchange = montar;
montar();
