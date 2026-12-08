const test = require("node:test");
const assert = require("node:assert");
const c = require("../src/core.js");

test("preenche campos e marca os vazios", () => {
  assert.equal(c.preencher("{nome} às {hora}", { nome: "Ana" }), "Ana às [hora]");
});
test("formata data", () => assert.equal(c.formatarData("2026-12-07"), "07/12/2026"));
test("normaliza telefone", () => {
  assert.equal(c.normalizarTelefone("(11) 90000-0000"), "5511900000000");
  assert.equal(c.normalizarTelefone("+1 202 555 0100"), "12025550100");
  assert.equal(c.normalizarTelefone("123"), "");
});
test("monta link do WhatsApp", () => {
  assert.equal(c.linkWhatsApp("11900000000", "Olá Ana"), "https://wa.me/5511900000000?text=Ol%C3%A1%20Ana");
});
test("valida a lista", () => {
  const [a, b] = c.lerLista("Ana;11900000000;07/12/2026;14:00\nBia;;amanhã;14h");
  assert.equal(a.valido, true);
  assert.equal(b.valido, false);
});
test("evento dura uma hora e vira o dia", () => {
  const ics = c.gerarICS({ data: "2026-12-31", hora: "23:30", titulo: "A; B" });
  assert.match(ics, /DTSTART:20261231T233000/);
  assert.match(ics, /DTEND:20270101T003000/);
  assert.ok(ics.includes("SUMMARY:A" + String.fromCharCode(92) + "; B"));
});
test("todos os idiomas têm as quatro etapas", () => {
  Object.values(c.IDIOMAS).forEach(m => assert.equal(m.length, 4));
});
