"""Gera dados SINTÉTICOS (alunos fictícios) para desenvolver o pipeline sem
expor dados reais de menores. Escreve CSVs em data/synthetic/ e devolve os
DataFrames. Reprodutível via semente fixa.

v2: 12 escolas, ~1440 alunos. Não depende do Faker — usa listas de nomes 
    próprios brasileiros para funcionar em qualquer ambiente.
"""
import os
from datetime import date
import numpy as np
import pandas as pd

from .config import REF_DATE

SEED = 42
DISCIPLINAS = ["Português", "Matemática", "Ciências", "História", "Geografia"]
ALUNOS_POR_ESCOLA = 120
AULAS_POR_BIMESTRE = 54

# Nomes masculinos e femininos comuns no Brasil
_MASC = [
    "João","Pedro","Lucas","Gabriel","Mateus","Rafael","Felipe","Davi",
    "Bruno","Thiago","Carlos","Eduardo","Henrique","Daniel","Gustavo",
    "André","Rodrigo","Fernando","Alexandre","Leonardo","Caio","Vitor",
    "Marcos","Cauã","Enzo","Arthur","Miguel","Samuel","Bernardo","Heitor",
]
_FEM = [
    "Maria","Ana","Beatriz","Isabela","Larissa","Juliana","Fernanda","Amanda",
    "Camila","Gabriela","Mariana","Letícia","Bruna","Aline","Priscila",
    "Vanessa","Rafaela","Natalia","Patricia","Viviane","Clara","Laura",
    "Sofia","Alice","Vitória","Valentina","Helena","Lívia","Emilly","Yasmin",
]
_SOBRENOMES = [
    "Silva","Santos","Oliveira","Souza","Rodrigues","Ferreira","Alves","Lima",
    "Pereira","Carvalho","Costa","Ribeiro","Martins","Nascimento","Araújo",
    "Machado","Gomes","Barbosa","Rocha","Dias","Castro","Mendes","Cardoso",
    "Freitas","Batista","Ramos","Moreira","Coelho","Cruz","Correia","Teixeira",
]

ESCOLAS = [
    {"escola_id": 1,  "nome": "Escola Municipal João Ribeiro",       "municipio": "Bom Jesus da Lapa"},
    {"escola_id": 2,  "nome": "Escola Municipal Santa Rita",          "municipio": "Bom Jesus da Lapa"},
    {"escola_id": 3,  "nome": "Escola Municipal Vale do Sol",         "municipio": "Bom Jesus da Lapa"},
    {"escola_id": 4,  "nome": "Escola Municipal Dom Pedro II",        "municipio": "Bom Jesus da Lapa"},
    {"escola_id": 5,  "nome": "Escola Municipal Marechal Rondon",     "municipio": "Bom Jesus da Lapa"},
    {"escola_id": 6,  "nome": "Escola Municipal Rui Barbosa",         "municipio": "Bom Jesus da Lapa"},
    {"escola_id": 7,  "nome": "Escola Municipal Santos Dumont",       "municipio": "Bom Jesus da Lapa"},
    {"escola_id": 8,  "nome": "Escola Municipal Tiradentes",          "municipio": "Bom Jesus da Lapa"},
    {"escola_id": 9,  "nome": "Escola Municipal Zumbi dos Palmares",  "municipio": "Bom Jesus da Lapa"},
    {"escola_id": 10, "nome": "Escola Municipal José Saramago",       "municipio": "Bom Jesus da Lapa"},
    {"escola_id": 11, "nome": "Escola Municipal Monteiro Lobato",     "municipio": "Bom Jesus da Lapa"},
    {"escola_id": 12, "nome": "Escola Municipal Cecília Meireles",    "municipio": "Bom Jesus da Lapa"},
]


def _gerar_nome(rng):
    if rng.integers(0, 2) == 0:
        return f"{rng.choice(_MASC)} {rng.choice(_SOBRENOMES)}"
    else:
        return f"{rng.choice(_FEM)} {rng.choice(_SOBRENOMES)}"


def generate(out_dir="data/synthetic"):
    rng = np.random.default_rng(SEED)

    escolas = pd.DataFrame(ESCOLAS)
    alunos, notas, freq = [], [], []
    aluno_id = 1

    for esc in escolas["escola_id"]:
        for _ in range(ALUNOS_POR_ESCOLA):
            serie  = int(rng.integers(6, 10))
            turma  = str(rng.choice(list("ABC")))
            atraso = int(rng.choice([0, 1, 2, 3], p=[0.78, 0.10, 0.07, 0.05]))
            idade  = serie + 5 + atraso
            nasc   = date(
                REF_DATE.year - idade,
                int(rng.integers(1, 13)),
                int(rng.integers(1, 28)),
            )
            alunos.append({
                "aluno_id": aluno_id, "escola_id": int(esc),
                "nome": _gerar_nome(rng),
                "data_nascimento": nasc,
                "serie": serie, "turma": turma,
            })

            base     = float(rng.normal(6.8, 1.2))
            arquetipo = str(rng.choice(
                ["ok", "ok", "ok", "falta", "queda", "fraco"]))

            if arquetipo == "falta":
                faltas = {1: int(rng.integers(4, 10)), 2: int(rng.integers(14, 24))}
            elif arquetipo == "ok":
                faltas = {1: int(rng.integers(0, 4)),  2: int(rng.integers(0, 6))}
            else:
                faltas = {1: int(rng.integers(2, 7)),  2: int(rng.integers(3, 10))}

            for bim in (1, 2):
                freq.append({
                    "aluno_id": aluno_id, "bimestre": bim,
                    "aulas_dadas": AULAS_POR_BIMESTRE, "faltas": faltas[bim],
                })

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
        "escolas":    escolas,
        "alunos":     pd.DataFrame(alunos),
        "notas":      pd.DataFrame(notas),
        "frequencia": pd.DataFrame(freq),
    }

    os.makedirs(out_dir, exist_ok=True)
    for name, df in dfs.items():
        df.to_csv(os.path.join(out_dir, f"{name}.csv"), index=False)

    total = len(dfs["alunos"])
    print(f"[gerador] {total} alunos sintéticos criados ({len(ESCOLAS)} escolas) em {out_dir}/")
    return dfs


if __name__ == "__main__":
    generate()
