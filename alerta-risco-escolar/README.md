# Sistema de Alerta de Risco Escolar

Camada de inteligência sobre os dados escolares da rede municipal. Lê as informações
já registradas no sistema Bravo (notas, frequência, trajetória) e classifica cada aluno
em um **semáforo de risco** — verde, amarelo ou vermelho — entregando às escolas uma
lista priorizada de quem precisa de atenção **antes** que a evasão aconteça.

> Rede municipal de Bom Jesus da Lapa (BA) · 57 escolas · ~15.000 alunos

## Arquitetura

```
Boletins PDF → extração (pdfplumber) → tratamento (pandas) → PostgreSQL
            → modelo de risco (Python) → painel de auto-serviço (Metabase)
```

Detalhes completos em [`docs/`](docs) (blueprint do serviço).

## Stack

| Camada          | Ferramenta                    |
|-----------------|-------------------------------|
| Extração de PDF | Python + pdfplumber           |
| Transformação   | pandas                        |
| Armazenamento   | PostgreSQL (Docker)           |
| Modelo de risco | Python (regras) → scikit-learn (fase 2) |
| Painel          | Metabase (Docker)             |
| Orquestração    | docker-compose                |

## Como rodar (dados sintéticos)

Pré-requisitos: **Docker** e **Python 3.11+**.

```bash
# 1. Subir banco e painel
docker compose up -d

# 2. Ambiente Python
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env

# 3. Rodar o pipeline completo (gera dados sintéticos → carrega → calcula risco)
python -m src.pipeline

# 4. Abrir o painel
#    Metabase: http://localhost:3000  (conecte à base PostgreSQL: host=db, porta=5432,
#    banco=alerta, usuário=alerta, senha=alerta). Use a view vw_alunos_risco.
```

## Estrutura

```
src/
  config.py            configuração (lê variáveis de ambiente)
  db.py                conexão com o PostgreSQL
  generate_synthetic.py  gerador de dados fictícios (LGPD-safe)
  extract.py           STUB: extração dos boletins PDF do Bravo
  transform.py         STUB: normalização dos dados reais
  load.py              cria o schema e carrega os dados no banco
  risk_model.py        modelo de risco por regras (verde/amarelo/vermelho)
  pipeline.py          orquestra tudo de ponta a ponta
sql/schema.sql         DDL do banco + view vw_alunos_risco
data/raw/              boletins PDF reais (NUNCA versionado — LGPD)
data/synthetic/        CSVs gerados (ignorados pelo git)
docs/                  blueprint e material de apoio
```

## Dados e LGPD

Este repositório usa **apenas dados sintéticos** (alunos fictícios no mesmo formato dos reais).
Dados reais de alunos — menores de idade — **nunca** são versionados e permanecem dentro da
rede da secretaria. Ver `.gitignore`.

## Roadmap

- **Fase 0** — prova de conceito com dados reais de 2–3 escolas.
- **Fase 1** — piloto em toda a rede, com validação dos alertas pelas escolas.
- **Fase 2** — monitoramento contínuo + modelo preditivo (scikit-learn).
