const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, ImageRun,
  AlignmentType, LevelFormat, HeadingLevel, BorderStyle, WidthType, ShadingType,
  PageNumber, Header, Footer, FootnoteReferenceRun, PageBreak
} = require("docx");

const NAVY = "16243F", TEAL = "1C7293", INK = "1B2A4A", MUTED = "5C6B85", RED = "C0392B";
const CW = 9360;

const H1 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t)] });
const H2 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] });
const P = (runs, opts = {}) => new Paragraph({
  spacing: { after: 140, line: 276 }, ...opts,
  children: Array.isArray(runs) ? runs : [new TextRun(runs)],
});
const T = (text, o = {}) => new TextRun({ text, ...o });
const bullet = (runs) => new Paragraph({
  numbering: { reference: "b", level: 0 }, spacing: { after: 80, line: 272 },
  children: Array.isArray(runs) ? runs : [new TextRun(runs)],
});
const numbered = (ref, runs) => new Paragraph({
  numbering: { reference: ref, level: 0 }, spacing: { after: 80, line: 272 },
  children: Array.isArray(runs) ? runs : [new TextRun(runs)],
});

const cellBorder = { style: BorderStyle.SINGLE, size: 2, color: "D6DCE5" };
const borders = { top: cellBorder, bottom: cellBorder, left: cellBorder, right: cellBorder };
function cell(text, w, { head = false } = {}) {
  const runs = (Array.isArray(text) ? text : [text]).map((s) =>
    new TextRun({ text: s, bold: head, color: head ? "FFFFFF" : INK, size: 19 }));
  return new TableCell({
    borders, width: { size: w, type: WidthType.DXA },
    shading: { fill: head ? NAVY : "FFFFFF", type: ShadingType.CLEAR },
    margins: { top: 70, bottom: 70, left: 120, right: 120 },
    children: [new Paragraph({ spacing: { after: 0, line: 258 }, children: runs })],
  });
}
function table(widths, rows) {
  return new Table({
    width: { size: CW, type: WidthType.DXA }, columnWidths: widths,
    rows: rows.map((r, ri) => new TableRow({
      tableHeader: ri === 0,
      children: r.map((c, ci) => cell(c, widths[ci], { head: ri === 0 })),
    })),
  });
}
const spacer = (a = 60) => new Paragraph({ spacing: { after: a }, children: [new TextRun("")] });

const img = fs.readFileSync("arquitetura.png");
const imgW = 630, imgH = Math.round(imgW / 2.294);

const doc = new Document({
  creator: "Gabriel",
  title: "Blueprint - Sistema de Alerta de Risco Escolar",
  styles: {
    default: { document: { run: { font: "Arial", size: 21, color: INK } } },
    paragraphStyles: [
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 30, bold: true, font: "Arial", color: NAVY },
        paragraph: { spacing: { before: 320, after: 160 }, outlineLevel: 0,
          border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: TEAL, space: 6 } } } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { size: 24, bold: true, font: "Arial", color: TEAL },
        paragraph: { spacing: { before: 220, after: 100 }, outlineLevel: 1 } },
    ],
  },
  numbering: {
    config: [
      { reference: "b", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 460, hanging: 260 } } } }] },
      { reference: "n1", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 460, hanging: 260 } } } }] },
      { reference: "n2", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT,
        style: { paragraph: { indent: { left: 460, hanging: 260 } } } }] },
    ],
  },
  footnotes: {
    1: { children: [new Paragraph({ children: [new TextRun({ text:
      "O Fundeb distribui recursos com base no número de matrículas da rede segundo o Censo Escolar do ano anterior, com fatores de ponderação. Fonte: MEC / FNDE.", size: 17 })] })] },
    2: { children: [new Paragraph({ children: [new TextRun({ text:
      "IDEB = Proficiência (Saeb) × Fluxo. O fluxo escolar considera aprovação, reprovação, distorção idade-série e evasão. Fonte: INEP.", size: 17 })] })] },
  },
  sections: [{
    properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } },
    headers: { default: new Header({ children: [new Paragraph({
      alignment: AlignmentType.RIGHT,
      children: [new TextRun({ text: "Sistema de Alerta de Risco Escolar  ·  Blueprint do Serviço", color: MUTED, size: 16 })] })] }) },
    footers: { default: new Footer({ children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: "Página ", color: MUTED, size: 16 }),
                 new TextRun({ children: [PageNumber.CURRENT], color: MUTED, size: 16 })] })] }) },
    children: [
      spacer(180),
      new Paragraph({ spacing: { after: 60 }, children: [new TextRun({ text: "BLUEPRINT DO SERVIÇO", bold: true, color: TEAL, size: 20, characterSpacing: 40 })] }),
      new Paragraph({ spacing: { after: 80 }, children: [new TextRun({ text: "Sistema de Alerta de Risco Escolar", bold: true, color: NAVY, size: 52 })] }),
      new Paragraph({ spacing: { after: 220 }, children: [new TextRun({ text: "Da informação à decisão: identificar alunos em risco de evasão antes que aconteça.", color: MUTED, size: 24, italics: true })] }),
      new Paragraph({ spacing: { after: 40 }, children: [new TextRun({ text: "Rede municipal de ensino — Bom Jesus da Lapa (BA)", color: INK, size: 20 })] }),
      new Paragraph({ spacing: { after: 40 }, children: [new TextRun({ text: "57 escolas  ·  15.000 alunos  ·  sistema Bravo", color: INK, size: 20 })] }),
      new Paragraph({ spacing: { after: 60 }, children: [new TextRun({ text: "Autor: Gabriel, Técnico de TI", color: INK, size: 20 })] }),
      new Paragraph({ children: [new PageBreak()] }),

      H1("1. Sumário executivo"),
      P([
        T("Este documento descreve o "), T("Sistema de Alerta de Risco Escolar", { bold: true }),
        T(": um serviço de dados que transforma as informações já registradas no sistema Bravo — notas, frequência e trajetória dos alunos — em alertas acionáveis sobre quem está em risco de evasão ou reprovação. Hoje esses dados existem, mas ficam parados em boletins de PDF, escola por escola. O serviço os consolida, aplica um modelo de risco explicável e entrega a cada escola uma lista priorizada de alunos que precisam de atenção — a tempo de agir."),
      ]),
      P([
        T("A proposta é deliberadamente enxuta: usa dados e um sistema que a rede já possui, roda em infraestrutura própria da secretaria, começa por uma prova de conceito de baixo risco e evolui, por fases, até um serviço contínuo de monitoramento. O ganho é direto para a gestão — e, ao reduzir evasão, protege o "),
        T("IDEB", { bold: true }), T(" e os repasses do "), T("Fundeb", { bold: true }), T(" do município."),
      ]),

      H1("2. O problema"),
      bullet([T("Dados congelados. ", { bold: true }), T("O Bravo registra notas e frequência, mas a informação sai em boletins de PDF, um a um. Ninguém enxerga a rede de forma consolidada.")]),
      bullet([T("Gestão reativa. ", { bold: true }), T("Evasão e reprovação só são percebidas depois de consumadas, quando já não há o que fazer pelo aluno.")]),
      bullet([T("Visão fragmentada. ", { bold: true }), T("A secretaria acompanha 57 escolas e 15 mil alunos sem um painel único que mostre onde estão os gargalos.")]),
      bullet([T("Subuso do sistema. ", { bold: true }), T("Boa parte dos professores não domina as funções básicas do Bravo, o que compromete a qualidade de alguns registros — sobretudo de frequência.")]),

      H1("3. A oportunidade: por que agora"),
      P([
        T("O indicador que mede a qualidade da rede, o IDEB, é o produto de dois fatores: proficiência (Saeb) e "),
        T("fluxo escolar", { italics: true }),
        T(" — e o fluxo inclui diretamente aprovação, reprovação, distorção idade-série e "),
        T("evasão", { bold: true }), T("."), new FootnoteReferenceRun(2),
        T(" Ou seja, cada aluno que a rede consegue manter na escola melhora o IDEB de forma mecânica."),
      ]),
      P([
        T("Além disso, o "), T("Fundeb", { bold: true }),
        T(" — principal fonte de financiamento da educação básica — distribui recursos conforme o número de matrículas apuradas pelo Censo Escolar."),
        new FootnoteReferenceRun(1),
        T(" Reter alunos preserva matrícula e, portanto, protege repasse."),
      ]),
      P([
        T("Traduzindo para a gestão: reduzir evasão não é só uma bandeira pedagógica — tem efeito direto sobre indicador e sobre orçamento. Esse enquadramento funciona com qualquer gestor e em qualquer ano, o que torna o projeto fácil de defender e resistente a trocas de gestão."),
      ]),

      H1("4. A solução"),
      P([
        T("Uma "), T("camada de inteligência sobre o Bravo", { bold: true }),
        T(" — não um substituto. O serviço lê os dados que o sistema já gera e classifica cada aluno em um semáforo de risco:"),
      ]),
      bullet([T("Verde — em dia. ", { bold: true, color: "2E9E5B" }), T("Frequência e notas saudáveis; acompanhamento normal.")]),
      bullet([T("Amarelo — atenção. ", { bold: true, color: "B8860B" }), T("Sinais de alerta: faltas subindo ou queda de notas.")]),
      bullet([T("Vermelho — risco alto. ", { bold: true, color: RED }), T("Múltiplos fatores combinados; ação prioritária.")]),
      P([
        T("Cada escola recebe uma lista priorizada de quem precisa de atenção; a secretaria enxerga a rede inteira em um único painel de auto-serviço, acessível pelo navegador."),
      ]),

      H1("5. Arquitetura técnica"),
      P([T("O fluxo vai do boletim em PDF até o gestor abrindo o painel, com o modelo de risco gravando os resultados de volta no banco:")]),
      new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 60, after: 120 }, children: [
        new ImageRun({ type: "png", data: img, transformation: { width: imgW, height: imgH },
          altText: { title: "Arquitetura do serviço", description: "Pipeline de dados de PDF a Metabase", name: "arquitetura" } })
      ]}),
      H2("Stack recomendada"),
      table([2300, 2600, 4460], [
        ["Camada", "Ferramenta", "Por quê"],
        ["Extração de PDF", "Python + pdfplumber", "Boletins têm texto selecionável; extração direta, sem OCR."],
        ["Transformação", "pandas", "Limpeza, junção aluno-escola-turma e cálculo dos indicadores."],
        ["Armazenamento", "PostgreSQL", "Banco único, multiusuário e estável — base para o painel."],
        ["Modelo de risco", "Python (regras); scikit-learn na fase 2", "Classificação explicável verde/amarelo/vermelho."],
        ["Painel", "Metabase", "Auto-serviço no navegador, sem escrever frontend."],
        ["Empacotamento", "Docker + docker-compose", "Mesmo ambiente no notebook e no servidor da secretaria."],
        ["Versionamento", "Git + GitHub", "Histórico, documentação e portfólio."],
        ["Agendamento", "cron / Agendador de Tarefas", "Atualização periódica dos dados no piloto."],
      ]),
      spacer(40),
      P([T("Decisão de infraestrutura: ", { bold: true }),
        T("começar local (no notebook, via Docker) e migrar para um PC/servidor "),
        T("dentro da própria secretaria (on-premise)", { bold: true }),
        T(". Evita-se a nuvem por causa da LGPD — são dados de menores — e de custo. Como tudo roda em containers, levar do notebook para o servidor não exige reescrever nada.")]),

      H1("6. O pipeline de dados, etapa a etapa"),
      numbered("n1", [T("Extração. ", { bold: true }), T("Os boletins exportados do Bravo passam pelo pdfplumber, que lê as tabelas do PDF e as converte em linhas estruturadas.")]),
      numbered("n1", [T("Transformação. ", { bold: true }), T("Com pandas, os dados são limpos e normalizados: nomes padronizados, alunos associados a escola e turma, notas organizadas por bimestre e cálculo da distorção idade-série.")]),
      numbered("n1", [T("Armazenamento. ", { bold: true }), T("Os dados tratados são gravados no PostgreSQL, que passa a ser a fonte única de verdade.")]),
      numbered("n1", [T("Modelo de risco. ", { bold: true }), T("Um script Python lê o banco, aplica as regras de pontuação e grava a classificação de risco de cada aluno de volta no PostgreSQL.")]),
      numbered("n1", [T("Consumo. ", { bold: true }), T("O Metabase lê o banco e apresenta os painéis: visão da rede para a secretaria e listas priorizadas por escola.")]),
      numbered("n1", [T("Atualização. ", { bold: true }), T("Um agendador roda o pipeline periodicamente (por exemplo, após cada fechamento de bimestre), mantendo os alertas atuais.")]),

      H1("7. Modelo de risco"),
      P([T("O motor começa simples e explicável — de propósito. Um modelo de regras permite que o gestor entenda o "),
        T("porquê", { italics: true }), T(" de cada alerta, o que gera confiança e adoção melhor do que uma caixa-preta. Os sinais cruzados:")]),
      bullet([T("Frequência. ", { bold: true }), T("O preditor mais forte de evasão. Faltas acima do limite legal (75% de presença) já acendem o alerta.")]),
      bullet([T("Tendência de notas. ", { bold: true }), T("Não apenas nota baixa, mas queda ao longo dos bimestres.")]),
      bullet([T("Distorção idade-série. ", { bold: true }), T("Dois ou mais anos de atraso elevam muito o risco.")]),
      bullet([T("Reprovações anteriores. ", { bold: true }), T("Quando o Bravo guardar histórico, entram como fator adicional.")]),
      P([T("Evolução (fase 2): ", { bold: true }),
        T("com histórico acumulado, o modelo de regras pode dar lugar a um modelo estatístico (scikit-learn) que aprende os padrões reais de evasão da rede — esse é o principal gancho técnico da expansão.")]),

      H1("8. Segurança e LGPD"),
      bullet([T("Dado de menor é sensível. ", { bold: true }), T("Todo o tratamento ocorre dentro da rede da secretaria; nada de aluno real vai para a nuvem.")]),
      bullet([T("Acesso restrito. ", { bold: true }), T("O painel e o banco ficam limitados a usuários autorizados da secretaria e das escolas.")]),
      bullet([T("Portfólio seguro. ", { bold: true }), T("O repositório público usa apenas dados sintéticos (alunos fictícios no mesmo formato). Dados reais nunca são versionados.")]),
      bullet([T("Finalidade clara. ", { bold: true }), T("Os dados são usados exclusivamente para apoio pedagógico e gestão da rede — base legal alinhada ao interesse público da educação.")]),

      H1("9. Roadmap: do piloto ao contrato"),
      table([1900, 2400, 3060, 2000], [
        ["Fase", "Objetivo", "Entregas", "O que preciso"],
        ["Fase 0 — Prova de conceito (2 a 4 semanas)", "Validar o pipeline com dados reais de poucas escolas", "Extração funcionando e painel com semáforo de 2-3 escolas", "Acesso aos dados de exportação do Bravo"],
        ["Fase 1 — Piloto da rede", "Rodar em toda a rede e validar os alertas com as escolas", "Painel completo, listas priorizadas por escola e rotina de atualização", "Aval da secretaria e servidor on-premise"],
        ["Fase 2 — Serviço contínuo", "Monitoramento contínuo e modelo preditivo", "Modelo estatístico, relatórios automáticos, treinamento e suporte", "Contrato de manutenção e evolução"],
      ]),
      spacer(40),
      P([T("O pedido inicial é pequeno de propósito: ", { bold: true }),
        T("apenas a autorização para acessar os dados de exportação do Bravo. Com isso, a Fase 0 entrega uma prova de conceito com dados reais em poucas semanas, sem custo e sem qualquer alteração no sistema atual.")]),

      H1("10. Caminho de portfólio e de negócio"),
      P([T("O projeto foi desenhado para servir a dois objetivos ao mesmo tempo. Como "),
        T("portfólio", { bold: true }),
        T(", cada fase gera um artefato demonstrável — pipeline documentado no GitHub, painéis, um modelo de risco — com dados sintéticos, sem expor informação sensível. Como "),
        T("negócio", { bold: true }),
        T(", a Fase 0 e a Fase 1 provam valor com risco mínimo para a secretaria; a Fase 2, de monitoramento contínuo e evolução do modelo, é o que naturalmente justifica um contrato de manutenção para a empresa.")]),

      H1("11. Indicadores de sucesso"),
      bullet("Número de alunos sinalizados em risco e efetivamente acompanhados."),
      bullet("Taxa de evasão antes e depois nas escolas piloto."),
      bullet("Percentual de alertas que resultaram em ação concreta da escola."),
      bullet("Tempo entre o sinal de risco e a intervenção."),
      bullet("Cobertura: percentual de escolas usando o painel."),

      H1("12. Riscos e mitigações"),
      table([3000, 2760, 3600], [
        ["Risco", "Impacto", "Mitigação"],
        ["Frequência mal registrada no Bravo", "Enfraquece o principal preditor", "Começar por notas e distorção idade-série; expor a lacuna como ganho de gestão"],
        ["Exportação limitada do Bravo", "Dificulta a extração", "Investigar exportação nativa (CSV/Excel); pdfplumber como base; OCR só se necessário"],
        ["Sensibilidade política (TI interno)", "Resistência ao projeto", "Posicionar como camada complementar, não substituição; envolver o colega como aliado"],
        ["LGPD / dado de menor", "Risco jurídico e de imagem", "Dados reais on-premise, acesso restrito, portfólio só com dados sintéticos"],
        ["Troca de gestão (eleição)", "Descontinuidade", "Enquadrar como ganho de gestão apartidário; documentar e padronizar tudo"],
      ]),

      H1("13. Próximos passos imediatos"),
      numbered("n2", "Investigar a fundo os meios de exportação do Bravo (idealmente CSV/Excel; boletim PDF como base)."),
      numbered("n2", "Confirmar em alguns boletins se o campo de frequência vem preenchido de forma confiável."),
      numbered("n2", "Apresentar este blueprint e o deck à Secretária e obter a autorização de acesso aos dados."),
      numbered("n2", "Montar o esqueleto do projeto (Docker com PostgreSQL + Metabase) e um gerador de dados sintéticos."),
      numbered("n2", "Rodar a Fase 0 com 2-3 escolas e preparar a demonstração da prova de conceito."),
    ],
  }],
});

Packer.toBuffer(doc).then((buf) => { fs.writeFileSync("Blueprint_Alerta_Risco_Escolar.docx", buf); console.log("DONE"); });
