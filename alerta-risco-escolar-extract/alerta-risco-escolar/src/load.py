"""Cria o schema e carrega os CSVs sintéticos no PostgreSQL."""
import os
import pandas as pd
from sqlalchemy import text
from .db import get_engine

SCHEMA_FILE = os.path.join("sql", "schema.sql")
TABELAS = ["escolas", "alunos", "notas", "frequencia"]


def criar_schema(engine):
    with open(SCHEMA_FILE, encoding="utf-8") as f:
        ddl = f.read()
    with engine.begin() as conn:
        conn.execute(text("DROP VIEW IF EXISTS vw_alunos_risco CASCADE"))
        for stmt in [s.strip() for s in ddl.split(";") if s.strip()]:
            conn.execute(text(stmt))
    print("[load] schema criado")


def carregar(engine, in_dir="data/synthetic"):
    for tabela in TABELAS:
        df = pd.read_csv(os.path.join(in_dir, f"{tabela}.csv"))
        df.to_sql(tabela, engine, if_exists="append", index=False)
        print(f"[load] {tabela}: {len(df)} linhas")


def run():
    engine = get_engine()
    criar_schema(engine)
    carregar(engine)


if __name__ == "__main__":
    run()
