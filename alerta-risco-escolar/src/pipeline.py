"""Orquestrador: roda o pipeline de ponta a ponta com dados sintéticos.

    python -m src.pipeline

Fluxo: gera dados sintéticos -> carrega no PostgreSQL -> calcula risco.
Para dados reais, trocar o passo 1 por extract.py + transform.py.
"""
from sqlalchemy import text
from . import generate_synthetic, load, risk_model
from .db import get_engine


def _resumo():
    engine = get_engine()
    with engine.begin() as conn:
        print("\n=== Alunos em risco por escola ===")
        rows = conn.execute(text(
            """
            SELECT e.nome AS escola,
                   SUM((r.nivel='vermelho')::int) AS vermelho,
                   SUM((r.nivel='amarelo')::int)  AS amarelo,
                   SUM((r.nivel='verde')::int)    AS verde
            FROM risco r
            JOIN alunos a  ON a.aluno_id  = r.aluno_id
            JOIN escolas e ON e.escola_id = a.escola_id
            GROUP BY e.nome
            ORDER BY vermelho DESC
            """
        )).fetchall()
        for row in rows:
            print(f"  {row.escola:38s}  vermelho={row.vermelho:3d}  "
                  f"amarelo={row.amarelo:3d}  verde={row.verde:3d}")


def main():
    print(">> 1/3 gerando dados sintéticos")
    generate_synthetic.generate()
    print(">> 2/3 carregando no banco")
    load.run()
    print(">> 3/3 calculando risco")
    risk_model.run()
    _resumo()
    print("\nOK. Abra o Metabase em http://localhost:3000 e use a view vw_alunos_risco.")


if __name__ == "__main__":
    main()
