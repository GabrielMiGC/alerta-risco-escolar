"""Configuração central — lê variáveis de ambiente (.env)."""
import os
from datetime import date

DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = os.getenv("DB_PORT", "5432")
DB_NAME = os.getenv("DB_NAME", "alerta")
DB_USER = os.getenv("DB_USER", "alerta")
DB_PASSWORD = os.getenv("DB_PASSWORD", "alerta")

DATABASE_URL = (
    f"postgresql+psycopg2://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
)

# Data de referência para cálculo de idade / distorção idade-série.
REF_DATE = date(2026, 6, 30)

# Bimestre analisado (o mais recente com notas fechadas).
BIMESTRE_ATUAL = 2
