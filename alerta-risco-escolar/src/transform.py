"""STUB — normalização dos dados reais extraídos do Bravo.

Mapeia as colunas reais dos boletins para o schema em sql/schema.sql:
escolas, alunos, notas, frequencia. Enquanto não há dados reais, o pipeline
usa o gerador sintético.
"""
import pandas as pd


def normalizar(tabelas_por_boletim):
    """Recebe as tabelas cruas de extract.py e devolve os DataFrames no schema.

    Retorno esperado: dict com chaves 'escolas', 'alunos', 'notas', 'frequencia'.
    """
    raise NotImplementedError(
        "Mapear as colunas reais do Bravo quando houver amostras."
    )
