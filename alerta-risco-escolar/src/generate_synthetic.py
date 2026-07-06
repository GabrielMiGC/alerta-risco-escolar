"""Gera dados SINTÉTICOS (alunos fictícios) para desenvolver o pipeline sem
expor dados reais de menores. Escreve CSVs em data/synthetic/ e devolve os
DataFrames. Reprodutível via semente fixa.
"""
import os
from datetime import date
import numpy as np
import pandas as pd
from faker import Faker

from .config import REF_DATE

SEED = 42
DISCIPLINAS = ["Português", "Matemática", "Ciências", "História", "Geografia"]
ALUNOS_POR_ESCOLA = 120
AULAS_POR_BIMESTRE = 54

ESCOLAS = [
    {"escola_id": 1, "nome": "Escola Municipal João Ribeiro", "municipio": "Bom Jesus da Lapa"},
    {"escola_id": 2, "nome": "Escola Municipal Santa Rita", "municipio": "Bom Jesus da Lapa"},
    {"escola_id": 3, "nome": "Escola Municipal Vale do Sol", "municipio": "Bom Jesus da Lapa"},
]


def generate(out_dir="data/synthetic"):
    rng = np.random.default_rng(SEED)
    fake = Faker("pt_BR")
    Faker.seed(SEED)

    escolas = pd.DataFrame(ESCOLAS)
    alunos, notas, freq = [], [], []
    aluno_id = 1

    for esc in escolas["escola_id"]:
        for _ in range(ALUNOS_POR_ESCOLA):
            serie = int(rng.integers(6, 10))
            turma = str(rng.choice(list("ABC")))
            # anos de atraso idade-série (a maioria sem atraso)
            atraso = int(rng.choice([0, 1, 2, 3], p=[0.78, 0.10, 0.07, 0.05]))
            idade = serie + 5 + atraso
            nasc = date(REF_DATE.year - idade, int(rng.integers(1, 13)), int(rng.integers(1, 28)))
            alunos.append({
                "aluno_id": aluno_id, "escola_id": int(esc), "nome": fake.name(),
                "data_nascimento": nasc, "serie": serie, "turma": turma,
            })

            base = float(rng.normal(6.8, 1.2))
            arquetipo = str(rng.choice(
                ["ok", "ok", "ok", "falta", "queda", "fraco"]))

            if arquetipo == "falta":
                faltas = {1: int(rng.integers(4, 10)), 2: int(rng.integers(14, 24))}
            elif arquetipo == "ok":
                faltas = {1: int(rng.integers(0, 4)), 2: int(rng.integers(0, 6))}
            else:
                faltas = {1: int(rng.integers(2, 7)), 2: int(rng.integers(3, 10))}
            for bim in (1, 2):
                freq.append({"aluno_id": aluno_id, "bimestre": bim,
                             "aulas_dadas": AULAS_POR_BIMESTRE, "faltas": faltas[bim]})

            for disc in DISCIPLINAS:
                n1 = float(np.clip(rng.normal(base, 0.8), 0, 10))
                if arquetipo == "queda":
                    n2 = float(np.clip(n1 - rng.uniform(1.2, 2.5), 0, 10))
                elif arquetipo == "fraco":
                    n1 = float(np.clip(rng.normal(4.3, 0.8), 0, 10))
                    n2 = float(np.clip(n1 - rng.uniform(-0.3, 0.8), 0, 10))
                else:
                    n2 = float(np.clip(n1 + rng.uniform(-0.6, 0.6), 0, 10))
                notas.append({"aluno_id": aluno_id, "bimestre": 1, "disciplina": disc, "nota": round(n1, 1)})
                notas.append({"aluno_id": aluno_id, "bimestre": 2, "disciplina": disc, "nota": round(n2, 1)})

            aluno_id += 1

    dfs = {
        "escolas": escolas,
        "alunos": pd.DataFrame(alunos),
        "notas": pd.DataFrame(notas),
        "frequencia": pd.DataFrame(freq),
    }

    os.makedirs(out_dir, exist_ok=True)
    for name, df in dfs.items():
        df.to_csv(os.path.join(out_dir, f"{name}.csv"), index=False)

    total = len(dfs["alunos"])
    print(f"[gerador] {total} alunos sintéticos criados em {out_dir}/")
    return dfs


if __name__ == "__main__":
    generate()
