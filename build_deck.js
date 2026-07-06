const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const fa = require("react-icons/fa");

// ---------- Palette ----------
const NAVY   = "16243F"; // primary dark
const NAVY2  = "1F3257"; // panel dark
const TEAL   = "1C7293"; // supporting
const INK    = "1B2A4A"; // body text on light
const MUTED  = "5C6B85"; // muted text
const PAPER  = "F4F6F9"; // light bg
const CARD   = "FFFFFF";
const GREEN  = "2E9E5B";
const AMBER  = "E8A33D";
const RED    = "D64545";
const ICE    = "CADCFC";

async function icon(IconComponent, color, size = 256) {
  const svg = ReactDOMServer.renderToStaticMarkup(
    React.createElement(IconComponent, { color, size: String(size) })
  );
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  return "image/png;base64," + png.toString("base64");
}

const mkShadow = () => ({ type: "outer", color: "000000", blur: 8, offset: 3, angle: 135, opacity: 0.16 });

(async () => {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE"; // 13.3 x 7.5
  pres.author = "Gabriel";
  pres.title = "Sistema de Alerta de Risco Escolar";
  const W = 13.3, H = 7.5;

  // Preload icons
  const I = {
    db:    await icon(fa.FaDatabase, "#" + TEAL),
    chart: await icon(fa.FaChartLine, "#" + TEAL),
    bull:  await icon(fa.FaBullhorn, "#" + TEAL),
    layer: await icon(fa.FaLayerGroup, "#FFFFFF"),
    school:await icon(fa.FaSchool, "#FFFFFF"),
    grad:  await icon(fa.FaUserGraduate, "#FFFFFF"),
    check: await icon(fa.FaCheckCircle, "#" + GREEN),
    warn:  await icon(fa.FaExclamationTriangle, "#" + AMBER),
    alert: await icon(fa.FaExclamationCircle, "#" + RED),
    lock:  await icon(fa.FaLock, "#" + TEAL),
    search:await icon(fa.FaSearchPlus, "#" + TEAL),
    coins: await icon(fa.FaPiggyBank, "#" + TEAL),
    eye:   await icon(fa.FaEye, "#" + TEAL),
    seed:  await icon(fa.FaSeedling, "#" + TEAL),
    key:   await icon(fa.FaKey, "#" + AMBER),
    arrow: await icon(fa.FaArrowRight, "#" + MUTED),
  };

  // Semaphore dots helper
  function semaphore(slide, x, y, r) {
    slide.addShape(pres.shapes.OVAL, { x, y, w: r, h: r, fill: { color: GREEN } });
    slide.addShape(pres.shapes.OVAL, { x: x + r * 1.4, y, w: r, h: r, fill: { color: AMBER } });
    slide.addShape(pres.shapes.OVAL, { x: x + r * 2.8, y, w: r, h: r, fill: { color: RED } });
  }

  // =========================================================
  // SLIDE 1 — Cover (dark)
  // =========================================================
  let s = pres.addSlide();
  s.background = { color: NAVY };
  // side accent panel
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 0.22, h: H, fill: { color: TEAL } });
  // eyebrow
  s.addText("SECRETARIA DE EDUCAÇÃO  ·  BOM JESUS DA LAPA", {
    x: 0.9, y: 1.15, w: 11, h: 0.4, fontFace: "Calibri", fontSize: 14, bold: true,
    color: ICE, charSpacing: 2, margin: 0,
  });
  semaphore(s, 0.92, 1.85, 0.28);
  s.addText("Sistema de Alerta de Risco Escolar", {
    x: 0.9, y: 2.35, w: 11.4, h: 1.7, fontFace: "Georgia", fontSize: 52, bold: true,
    color: "FFFFFF", margin: 0, lineSpacingMultiple: 1.0,
  });
  s.addText("Da informação à decisão: identificar alunos em risco de evasão antes que aconteça.", {
    x: 0.9, y: 4.15, w: 10.5, h: 0.9, fontFace: "Calibri", fontSize: 21, color: ICE, margin: 0,
  });
  // footer line
  s.addShape(pres.shapes.LINE, { x: 0.92, y: 6.35, w: 3.2, h: 0, line: { color: TEAL, width: 2 } });
  s.addText([
    { text: "Gabriel", options: { bold: true, color: "FFFFFF" } },
    { text: "   ·   Técnico de TI", options: { color: ICE } },
  ], { x: 0.9, y: 6.5, w: 8, h: 0.5, fontFace: "Calibri", fontSize: 16, margin: 0 });

  // =========================================================
  // SLIDE 2 — Problem (light)
  // =========================================================
  s = pres.addSlide();
  s.background = { color: PAPER };
  s.addText("Hoje, a rede só enxerga a evasão depois que ela acontece", {
    x: 0.8, y: 0.55, w: 11.7, h: 1.0, fontFace: "Georgia", fontSize: 30, bold: true, color: INK, margin: 0,
  });

  // Three big stat callouts row
  const stats = [
    { n: "70", l: "escolas na rede" },
    { n: "12 mil", l: "alunos matriculados" },
    { n: "1", l: "sistema (Bravo) que já registra tudo" },
  ];
  stats.forEach((st, i) => {
    const x = 0.8 + i * 4.05;
    s.addShape(pres.shapes.RECTANGLE, { x, y: 1.85, w: 3.75, h: 1.7, fill: { color: CARD }, line: { color: "E2E8F0", width: 1 }, shadow: mkShadow() });
    s.addShape(pres.shapes.RECTANGLE, { x, y: 1.85, w: 0.1, h: 1.7, fill: { color: TEAL } });
    s.addText(st.n, { x: x + 0.25, y: 2.05, w: 3.4, h: 0.85, fontFace: "Georgia", fontSize: 40, bold: true, color: TEAL, margin: 0 });
    s.addText(st.l, { x: x + 0.27, y: 2.92, w: 3.35, h: 0.55, fontFace: "Calibri", fontSize: 14, color: MUTED, margin: 0 });
  });

  // Pain points
  const pains = [
    "Os dados ficam congelados em boletins de PDF — registrados, mas sem virar decisão.",
    "A gestão é feita escola por escola, sem uma visão consolidada da rede inteira.",
    "Evasão e reprovação só são percebidas quando já é tarde demais para agir.",
  ];
  pains.forEach((p, i) => {
    const y = 4.0 + i * 0.78;
    s.addShape(pres.shapes.OVAL, { x: 0.85, y: y + 0.04, w: 0.18, h: 0.18, fill: { color: RED } });
    s.addText(p, { x: 1.2, y: y - 0.07, w: 11.2, h: 0.6, fontFace: "Calibri", fontSize: 17, color: INK, margin: 0, valign: "top" });
  });

  // bottom emphasis bar
  s.addShape(pres.shapes.RECTANGLE, { x: 0.8, y: 6.65, w: 11.7, h: 0.6, fill: { color: NAVY } });
  s.addText("Cada aluno que evade é perda pedagógica — e impacto direto no IDEB e nos repasses do município.", {
    x: 1.0, y: 6.65, w: 11.3, h: 0.6, fontFace: "Calibri", fontSize: 14.5, italic: true, color: "FFFFFF", valign: "middle", margin: 0,
  });

  // =========================================================
  // SLIDE 3 — Solution (light) — semaphore motif
  // =========================================================
  s = pres.addSlide();
  s.background = { color: PAPER };
  s.addText("Uma camada de inteligência sobre o Bravo", {
    x: 0.8, y: 0.55, w: 11.7, h: 0.8, fontFace: "Georgia", fontSize: 30, bold: true, color: INK, margin: 0,
  });
  s.addText("Não substitui o sistema — usa os dados que ele já gera para classificar cada aluno por nível de risco.", {
    x: 0.8, y: 1.35, w: 11.7, h: 0.5, fontFace: "Calibri", fontSize: 17, color: MUTED, margin: 0,
  });

  const sem = [
    { ic: I.check, c: GREEN, t: "Em dia", d: "Frequência e notas saudáveis. Acompanhamento normal." },
    { ic: I.warn,  c: AMBER, t: "Atenção", d: "Sinais de alerta: faltas subindo ou queda de notas." },
    { ic: I.alert, c: RED,   t: "Risco alto", d: "Múltiplos fatores combinados. Ação prioritária." },
  ];
  sem.forEach((m, i) => {
    const x = 0.8 + i * 4.05;
    s.addShape(pres.shapes.RECTANGLE, { x, y: 2.15, w: 3.75, h: 2.55, fill: { color: CARD }, line: { color: "E2E8F0", width: 1 }, shadow: mkShadow() });
    s.addShape(pres.shapes.RECTANGLE, { x, y: 2.15, w: 3.75, h: 0.16, fill: { color: m.c } });
    s.addImage({ data: m.ic, x: x + 0.3, y: 2.5, w: 0.6, h: 0.6 });
    s.addText(m.t, { x: x + 1.05, y: 2.5, w: 2.5, h: 0.6, fontFace: "Calibri", fontSize: 21, bold: true, color: INK, valign: "middle", margin: 0 });
    s.addText(m.d, { x: x + 0.3, y: 3.3, w: 3.2, h: 1.2, fontFace: "Calibri", fontSize: 15, color: MUTED, margin: 0, valign: "top" });
  });

  // inputs line
  s.addText([
    { text: "Cruza três sinais que o Bravo já tem:  ", options: { color: INK, bold: true } },
    { text: "frequência  ·  notas e sua tendência  ·  distorção idade-série.", options: { color: TEAL, bold: true } },
  ], { x: 0.8, y: 5.05, w: 11.7, h: 0.5, fontFace: "Calibri", fontSize: 17, margin: 0 });

  s.addShape(pres.shapes.RECTANGLE, { x: 0.8, y: 5.75, w: 11.7, h: 1.0, fill: { color: NAVY2 } });
  s.addImage({ data: I.layer, x: 1.15, y: 6.0, w: 0.5, h: 0.5 });
  s.addText("Cada escola recebe uma lista priorizada de quem precisa de atenção — a tempo de agir. A secretaria enxerga a rede inteira em um só painel.", {
    x: 1.85, y: 5.75, w: 10.6, h: 1.0, fontFace: "Calibri", fontSize: 16, color: "FFFFFF", valign: "middle", margin: 0,
  });

  // =========================================================
  // SLIDE 4 — How it works, 3 steps (light)
  // =========================================================
  s = pres.addSlide();
  s.background = { color: PAPER };
  s.addText("Como funciona, em 3 passos", {
    x: 0.8, y: 0.55, w: 11.7, h: 0.8, fontFace: "Georgia", fontSize: 30, bold: true, color: INK, margin: 0,
  });

  const steps = [
    { ic: I.db, n: "1", t: "Extração", d: "Os dados saem do Bravo a partir dos boletins, que já são exportáveis. Sem mexer no sistema e sem OCR — o texto dos boletins é selecionável." },
    { ic: I.chart, n: "2", t: "Análise", d: "Um modelo simples e explicável classifica cada aluno em verde, amarelo ou vermelho. Cada alerta tem um porquê claro." },
    { ic: I.bull, n: "3", t: "Ação", d: "Escolas e secretaria recebem os alertas e a lista de prioridades — para intervir enquanto ainda dá tempo." },
  ];
  steps.forEach((st, i) => {
    const x = 0.8 + i * 4.05;
    s.addShape(pres.shapes.RECTANGLE, { x, y: 1.9, w: 3.75, h: 4.3, fill: { color: CARD }, line: { color: "E2E8F0", width: 1 }, shadow: mkShadow() });
    // number circle
    s.addShape(pres.shapes.OVAL, { x: x + 0.35, y: 2.25, w: 0.9, h: 0.9, fill: { color: NAVY } });
    s.addText(st.n, { x: x + 0.35, y: 2.25, w: 0.9, h: 0.9, fontFace: "Georgia", fontSize: 30, bold: true, color: "FFFFFF", align: "center", valign: "middle", margin: 0 });
    s.addImage({ data: st.ic, x: x + 2.85, y: 2.4, w: 0.62, h: 0.62 });
    s.addText(st.t, { x: x + 0.35, y: 3.35, w: 3.1, h: 0.6, fontFace: "Calibri", fontSize: 22, bold: true, color: TEAL, margin: 0 });
    s.addText(st.d, { x: x + 0.35, y: 4.05, w: 3.05, h: 2.0, fontFace: "Calibri", fontSize: 15, color: MUTED, margin: 0, valign: "top", lineSpacingMultiple: 1.05 });
  });

  s.addText("Começa com o que é confiável hoje. Se o registro de frequência estiver incompleto em alguma escola, o próprio projeto expõe essa falha — já melhorando a gestão.", {
    x: 0.8, y: 6.5, w: 11.7, h: 0.7, fontFace: "Calibri", fontSize: 14.5, italic: true, color: MUTED, margin: 0,
  });

  // =========================================================
  // SLIDE 5 — Why viable / low risk (light)
  // =========================================================
  s = pres.addSlide();
  s.background = { color: PAPER };
  s.addText("Baixo custo, baixo risco, valor imediato", {
    x: 0.8, y: 0.55, w: 11.7, h: 0.8, fontFace: "Georgia", fontSize: 30, bold: true, color: INK, margin: 0,
  });

  const benefits = [
    { ic: I.coins, t: "Sem novo custo", d: "Usa dados e um sistema que já existem e já estão pagos. Sem nova licença, sem OCR, sem trocar de sistema." },
    { ic: I.search, t: "Decisões explicáveis", d: "Não é uma caixa-preta. Cada aluno sinalizado vem com o motivo claro do alerta." },
    { ic: I.seed, t: "Começa pequeno", d: "Uma prova de conceito antes de qualquer expansão. Risco mínimo para a secretaria." },
    { ic: I.eye, t: "Bônus de gestão", d: "Revela onde o registro de dados está falhando — um ganho mesmo antes do primeiro alerta." },
    { ic: I.lock, t: "Dados protegidos", d: "Informação de menores tratada com responsabilidade e em conformidade com a LGPD." },
  ];
  // 2 columns x 3 rows (last cell empty)
  benefits.forEach((b, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = 0.8 + col * 6.05;
    const y = 1.85 + row * 1.65;
    s.addShape(pres.shapes.RECTANGLE, { x, y, w: 5.75, h: 1.45, fill: { color: CARD }, line: { color: "E2E8F0", width: 1 }, shadow: mkShadow() });
    s.addShape(pres.shapes.OVAL, { x: x + 0.3, y: y + 0.38, w: 0.7, h: 0.7, fill: { color: PAPER }, line: { color: TEAL, width: 1 } });
    s.addImage({ data: b.ic, x: x + 0.46, y: y + 0.54, w: 0.38, h: 0.38 });
    s.addText(b.t, { x: x + 1.2, y: y + 0.22, w: 4.4, h: 0.45, fontFace: "Calibri", fontSize: 18, bold: true, color: INK, margin: 0 });
    s.addText(b.d, { x: x + 1.2, y: y + 0.64, w: 4.45, h: 0.75, fontFace: "Calibri", fontSize: 13.5, color: MUTED, margin: 0, valign: "top" });
  });

  // =========================================================
  // SLIDE 6 — The ask + vision (dark, closing)
  // =========================================================
  s = pres.addSlide();
  s.background = { color: NAVY };
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 0.22, h: H, fill: { color: TEAL } });
  s.addText("O QUE EU PRECISO PARA COMEÇAR", {
    x: 0.9, y: 0.85, w: 11, h: 0.5, fontFace: "Calibri", fontSize: 15, bold: true, color: ICE, charSpacing: 2, margin: 0,
  });

  // The ask card
  s.addShape(pres.shapes.RECTANGLE, { x: 0.9, y: 1.55, w: 11.5, h: 1.85, fill: { color: NAVY2 }, line: { color: TEAL, width: 1.5 } });
  s.addImage({ data: I.key, x: 1.3, y: 2.15, w: 0.7, h: 0.7 });
  s.addText("Sua autorização para acessar os dados de exportação do Bravo.", {
    x: 2.25, y: 1.7, w: 9.9, h: 1.55, fontFace: "Georgia", fontSize: 27, bold: true, color: "FFFFFF", valign: "middle", margin: 0, lineSpacingMultiple: 1.0,
  });

  s.addText("Só isso. Com esse acesso, em poucas semanas eu apresento uma prova de conceito com dados reais da rede — sem custo e sem qualquer alteração no sistema atual.", {
    x: 0.9, y: 3.7, w: 11.5, h: 0.9, fontFace: "Calibri", fontSize: 17, color: ICE, margin: 0,
  });

  // Vision strip
  s.addShape(pres.shapes.LINE, { x: 0.92, y: 4.95, w: 11.4, h: 0, line: { color: TEAL, width: 1 } });
  s.addText("A VISÃO", { x: 0.9, y: 5.15, w: 11, h: 0.4, fontFace: "Calibri", fontSize: 13, bold: true, color: TEAL, charSpacing: 2, margin: 0 });
  s.addText("Do piloto à rede inteira: monitoramento contínuo de risco escolar, ajudando a reduzir a evasão e a proteger o IDEB e os repasses do município.", {
    x: 0.9, y: 5.55, w: 11.5, h: 1.0, fontFace: "Calibri", fontSize: 19, color: "FFFFFF", margin: 0,
  });
  s.addText([
    { text: "Gabriel", options: { bold: true, color: "FFFFFF" } },
    { text: "   ·   Técnico de TI", options: { color: ICE } },
  ], { x: 0.9, y: 6.75, w: 8, h: 0.4, fontFace: "Calibri", fontSize: 15, margin: 0 });

  await pres.writeFile({ fileName: "Alerta_Risco_Escolar.pptx" });
  console.log("DONE");
})();
