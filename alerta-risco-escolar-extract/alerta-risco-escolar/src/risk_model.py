"""Modelo de risco por regras — explicável, verde/amarelo/vermelho.

Cruza frequência, tendência de notas e distorção idade-série. Grava a tabela
`risco` no banco. Os limiares são propositalmente simples e devem ser calibrados
com a realidade da rede na Fase 1.
"""
import pandas as pd
from sqlalchemy import text
from .db import get_engine
from .config import REF_DATE, BIMESTRE_ATUAL


def _classificar(r):
    reasons = []
    score = 0.0

    pres = r.get("presenca")
    if pd.notna(pres):
        if pres < 0.75:
            score += 50
            reasons.append(("Faltou a muitas aulas",
                            f"presença de {pres*100:.0f}% (abaixo de 75%)"))
        elif pres < 0.85:
            score += 25
            reasons.append(("Faltas começando a subir", f"presença de {pres*100:.0f}%"))

    queda = r.get("queda")
    if pd.notna(queda):
        if queda >= 1.5:
            score += 30
            reasons.append(("Notas caindo bastante", f"média caiu {queda:.1f} ponto(s)"))
        elif queda >= 1.0:
            score += 15
            reasons.append(("Notas começando a cair", f"média caiu {queda:.1f} ponto(s)"))

    media = r.get("media_atual")
    if pd.notna(media) and media < 5:
        score += 20
        reasons.append(("Média abaixo da aprovação", f"média atual {media:.1f}"))

    dist = r.get("distorcao")
    if pd.notna(dist) and dist >= 2:
        score += 20
        reasons.append(("Idade acima da série", f"{int(dist)} ano(s) de atraso idade-série"))

    if score >= 50:
        nivel = "vermelho"
    elif score >= 20:
        nivel = "amarelo"
    else:
        nivel = "verde"

    if reasons:
        motivo = reasons[0][0]
        detalhe = "; ".join(d for _, d in reasons)
    else:
        motivo = "Sem sinais de risco"
        detalhe = "frequência e notas dentro do esperado"

    return pd.Series({"nivel": nivel, "score": min(score, 100),
                      "motivo_principal": motivo, "detalhe": detalhe})


def calcular(engine, bimestre=BIMESTRE_ATUAL):
    alunos = pd.read_sql("SELECT * FROM alunos", engine, parse_dates=["data_nascimento"])
    notas = pd.read_sql("SELECT * FROM notas", engine)
    freq = pd.read_sql("SELECT * FROM frequencia", engine)

    m_atual = notas[notas.bimestre == bimestre].groupby("aluno_id").nota.mean().rename("media_atual")
    m_ant = notas[notas.bimestre == bimestre - 1].groupby("aluno_id").nota.mean().rename("media_ant")

    f = freq[freq.bimestre == bimestre].set_index("aluno_id").copy()
    f["presenca"] = 1 - f["faltas"] / f["aulas_dadas"]

    df = alunos.set_index("aluno_id").join([m_atual, m_ant, f["presenca"]])
    df["queda"] = df["media_ant"] - df["media_atual"]
    idade = (pd.Timestamp(REF_DATE) - df["data_nascimento"]).dt.days / 365.25
    df["distorcao"] = idade.astype(int) - (df["serie"] + 5)

    resultado = df.apply(_classificar, axis=1)
    resultado["bimestre"] = bimestre
    resultado = resultado.reset_index()[
        ["aluno_id", "bimestre", "nivel", "score", "motivo_principal", "detalhe"]
    ]
    return resultado


def run():
    engine = get_engine()
    resultado = calcular(engine)
    with engine.begin() as conn:
        conn.execute(text("TRUNCATE risco"))
    resultado.to_sql("risco", engine, if_exists="append", index=False)
    dist = resultado["nivel"].value_counts().to_dict()
    print(f"[risco] {len(resultado)} alunos classificados: {dist}")
    return resultado


if __name__ == "__main__":
    run()
