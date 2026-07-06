"""STUB — extração dos boletins PDF reais exportados do Bravo.

Os boletins têm texto selecionável, então pdfplumber lê as tabelas sem OCR.
Implementar quando houver amostras reais em data/raw/. A saída deve ter o mesmo
formato que o gerador sintético produz (ver generate_synthetic.py).
"""
import pdfplumber


def extrair_boletim(caminho_pdf):
    """Lê um boletim PDF e devolve as tabelas encontradas (uma por página)."""
    tabelas = []
    with pdfplumber.open(caminho_pdf) as pdf:
        for pagina in pdf.pages:
            for tabela in pagina.extract_tables():
                tabelas.append(tabela)
    return tabelas


if __name__ == "__main__":
    raise SystemExit(
        "STUB: implemente a extração quando houver boletins reais em data/raw/."
    )
