"""Servidor web leve (Flask) para o painel de Alerta de Risco Escolar.

Alternativa ao Metabase para demonstrações rápidas e acesso em campo.
Serve uma API JSON e o protótipo HTML interativo.

Como rodar:
    pip install flask
    python -m src.app

Acesse: http://localhost:5000
"""
from __future__ import annotations

import json
import os
from datetime import date
from pathlib import Path

import pandas as pd

try:
    from flask import Flask, jsonify, render_template_string, request
    _FLASK_OK = True
except ImportError:
    _FLASK_OK = False

from .config import REF_DATE, BIMESTRE_ATUAL
from .db import get_engine

app = Flask(__name__) if _FLASK_OK else None

# ── HTML mínimo do painel (redireciona para o protótipo standalone) ────────────
_REDIRECT = """<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="UTF-8"><title>Alerta de Risco Escolar</title>
<meta http-equiv="refresh" content="0;url=/api/painel">
<style>body{font-family:system-ui,sans-serif;padding:40px;color:#1B2A4A;}
a{color:#1C7293;}</style></head>
<body><p>Carregando painel…
<a href="/api/painel">clique aqui se não redirecionar</a></p></body></html>"""


# ── Helpers ───────────────────────────────────────────────────────────────────

def _classificar_row(r: "pd.Series") -> "pd.Series":
    reasons: list[tuple[str, str]] = []
    score = 0.0

    pres = r.get("presenca")
    if pd.notna(pres):
        if pres < 0.75:
            score += 50
            reasons.append(("Faltou a muitas aulas",
                            f"presença de {pres*100:.0f}% (abaixo de 75%)"))
        elif pres < 0.85:
            score += 25
            reasons.append(("Faltas começando a subir",
                            f"presença de {pres*100:.0f}%"))

    queda = r.get("queda")
    if pd.notna(queda):
        if queda >= 1.5:
            score += 30
            reasons.append(("Notas caindo bastante",
                            f"média caiu {queda:.1f} ponto(s)"))
        elif queda >= 1.0:
            score += 15
            reasons.append(("Notas começando a cair",
                            f"média caiu {queda:.1f} ponto(s)"))

    media = r.get("media_atual")
    if pd.notna(media) and media < 5:
        score += 20
        reasons.append(("Média abaixo da aprovação",
                        f"média atual {media:.1f}"))

    dist = r.get("distorcao")
    if pd.notna(dist) and dist >= 2:
        score += 20
        reasons.append(("Idade acima da série",
                        f"{int(dist)} ano(s) de atraso"))

    nivel = "vermelho" if score >= 50 else ("amarelo" if score >= 20 else "verde")
    motivo = reasons[0][0] if reasons else "Sem sinais de risco"
    detalhe = ("; ".join(d for _, d in reasons)
               if reasons else "frequência e notas dentro do esperado")
    return pd.Series({
        "nivel": nivel, "score": min(score, 100),
        "motivo_principal": motivo, "detalhe": detalhe,
    })


def _carregar_dados(bimestre: int = BIMESTRE_ATUAL) -> dict:
    """Lê do banco (se disponível) ou dos CSVs sintéticos."""
    try:
        engine = get_engine()
        alunos  = pd.read_sql("SELECT * FROM alunos", engine,
                              parse_dates=["data_nascimento"])
        notas   = pd.read_sql("SELECT * FROM notas", engine)
        freq    = pd.read_sql("SELECT * FROM frequencia", engine)
        escolas = pd.read_sql("SELECT * FROM escolas", engine)
    except Exception:
        # fallback: CSVs sintéticos
        base = Path(__file__).parent.parent / "data" / "synthetic"
        alunos  = pd.read_csv(base / "alunos.csv",
                              parse_dates=["data_nascimento"])
        notas   = pd.read_csv(base / "notas.csv")
        freq    = pd.read_csv(base / "frequencia.csv")
        escolas = pd.read_csv(base / "escolas.csv")

    m_atual = (notas[notas.bimestre == bimestre]
               .groupby("aluno_id").nota.mean().rename("media_atual"))
    m_ant = (notas[notas.bimestre == bimestre - 1]
             .groupby("aluno_id").nota.mean().rename("media_ant"))
    f2 = freq[freq.bimestre == bimestre].set_index("aluno_id").copy()
    f2["presenca"] = 1 - f2["faltas"] / f2["aulas_dadas"]
    f1 = (freq[freq.bimestre == bimestre - 1]
          .set_index("aluno_id")[["faltas"]]
          .rename(columns={"faltas": "faltas_b1"}))

    df = alunos.set_index("aluno_id").join(
        [m_atual, m_ant, f2["presenca"],
         f2["faltas"].rename("faltas_b2"), f1]
    )
    df["queda"] = df["media_ant"] - df["media_atual"]
    idade = (pd.Timestamp(REF_DATE) - df["data_nascimento"]).dt.days / 365.25
    df["distorcao"] = idade.astype(int) - (df["serie"] + 5)

    resultado = df.apply(_classificar_row, axis=1)
    df = df.join(resultado)
    escola_nome = escolas.set_index("escola_id")["nome"].rename("escola_nome")
    df = df.join(escola_nome, on="escola_id").reset_index()

    notas_pv = (notas
                .pivot_table(index=["aluno_id", "disciplina"],
                             columns="bimestre", values="nota")
                .reset_index())
    notas_pv.columns.name = None
    notas_pv.columns = ["aluno_id", "disciplina", "b1", "b2"]
    notas_dict: dict[int, list] = {}
    for aid, grp in notas_pv.groupby("aluno_id"):
        notas_dict[int(aid)] = [
            {"d": r["disciplina"],
             "b1": round(float(r["b1"]), 1),
             "b2": round(float(r["b2"]), 1)}
            for _, r in grp.iterrows()
        ]

    alunos_out = []
    for _, row in df.iterrows():
        aid = int(row["aluno_id"])
        alunos_out.append({
            "id": aid,
            "escola_id": int(row["escola_id"]),
            "escola": row["escola_nome"],
            "nome": row["nome"],
            "serie": int(row["serie"]),
            "turma": row["turma"],
            "nivel": row["nivel"],
            "score": float(round(row["score"], 1)),
            "motivo": row["motivo_principal"],
            "detalhe": row["detalhe"],
            "media_atual": (round(float(row["media_atual"]), 2)
                           if pd.notna(row["media_atual"]) else None),
            "media_ant": (round(float(row["media_ant"]), 2)
                         if pd.notna(row["media_ant"]) else None),
            "presenca": (round(float(row["presenca"]), 4)
                        if pd.notna(row["presenca"]) else None),
            "faltas_b1": (int(row["faltas_b1"])
                         if pd.notna(row["faltas_b1"]) else None),
            "faltas_b2": (int(row["faltas_b2"])
                         if pd.notna(row["faltas_b2"]) else None),
            "distorcao": (round(float(row["distorcao"]), 1)
                         if pd.notna(row["distorcao"]) else None),
            "notas": notas_dict.get(aid, []),
        })

    return {
        "escolas": escolas.to_dict("records"),
        "alunos": alunos_out,
        "bimestre": bimestre,
        "gerado_em": str(date.today()),
    }


# ── Rotas ─────────────────────────────────────────────────────────────────────

if _FLASK_OK and app:
    @app.route("/")
    def index():
        return _REDIRECT

    @app.route("/api/dados")
    def api_dados():
        """Retorna todos os dados de alunos + escolas como JSON."""
        bimestre = int(request.args.get("bimestre", BIMESTRE_ATUAL))
        dados = _carregar_dados(bimestre)
        return jsonify(dados)

    @app.route("/api/resumo")
    def api_resumo():
        """Resumo por escola (verde/amarelo/vermelho) — útil para dashboards."""
        dados = _carregar_dados()
        alunos = dados["alunos"]
        resumo = []
        for escola in dados["escolas"]:
            sub = [a for a in alunos if a["escola_id"] == escola["escola_id"]]
            resumo.append({
                **escola,
                "total": len(sub),
                "vermelho": sum(1 for a in sub if a["nivel"] == "vermelho"),
                "amarelo":  sum(1 for a in sub if a["nivel"] == "amarelo"),
                "verde":    sum(1 for a in sub if a["nivel"] == "verde"),
            })
        resumo.sort(key=lambda x: (-x["vermelho"], -x["amarelo"]))
        return jsonify({"escolas": resumo, "bimestre": BIMESTRE_ATUAL})

    @app.route("/api/aluno/<int:aluno_id>")
    def api_aluno(aluno_id: int):
        """Detalhe de um aluno específico."""
        dados = _carregar_dados()
        aluno = next((a for a in dados["alunos"] if a["id"] == aluno_id), None)
        if not aluno:
            return jsonify({"erro": "Aluno não encontrado"}), 404
        return jsonify(aluno)

    @app.route("/api/painel")
    def api_painel():
        """Redireciona para o protótipo HTML interativo (standalone)."""
        proto = (Path(__file__).parent.parent
                 / "docs" / "design" / "prototipo_interativo.html")
        if proto.exists():
            return proto.read_text(encoding="utf-8"), 200, {
                "Content-Type": "text/html; charset=utf-8"
            }
        return "Protótipo não encontrado. Rode: python -m src.pipeline", 404


def run():
    if not _FLASK_OK:
        raise SystemExit(
            "Flask não instalado. Instale com: pip install flask\n"
            "Depois rode: python -m src.app"
        )
    port = int(os.getenv("PORT", 5000))
    print(f"[app] Servidor iniciando em http://localhost:{port}")
    print("[app] Rotas disponíveis:")
    print("[app]   /              → protótipo interativo")
    print("[app]   /api/dados     → JSON completo de alunos")
    print("[app]   /api/resumo    → resumo por escola")
    print("[app]   /api/aluno/:id → detalhe de um aluno")
    app.run(host="0.0.0.0", port=port, debug=True)


if __name__ == "__main__":
    run()
