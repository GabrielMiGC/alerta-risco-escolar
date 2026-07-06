# Sistema de Alerta de Risco Escolar

Camada de inteligência sobre os dados escolares da rede municipal. Lê as informações
já registradas no sistema Bravo (notas, frequência, trajetória) e classifica cada aluno
em um **semáforo de risco** — verde, amarelo ou vermelho — entregando às escolas uma
lista priorizada de quem precisa de atenção **antes** que a evasão aconteça.

> Rede municipal de Bom Jesus da Lapa (BA) · 57 escolas · ~15.000 alunos

## Arquitetura

```
Boletins PDF → extração (pdfplumber) → tratamento (pandas) → PostgreSQL
            → modelo de risco (Python) → painel web (Flask) ou Metabase
```

Detalhes completos em [`docs/`](docs) (blueprint do serviço).

## Stack

| Camada          | Ferramenta                    |
|-----------------|-------------------------------|
| Extração de PDF | Python + pdfplumber (STUB)    |
| Transformação   | pandas                        |
| Armazenamento   | PostgreSQL (Docker)           |
| Modelo de risco | Python (regras) → scikit-learn (fase 2) |
| Painel          | Flask (leve) + Metabase (Docker) |
| Orquestração    | docker-compose                |

## Início rápido — protótipo sem instalação

Abrir direto no navegador (nenhuma instalação necessária):

```
docs/design/prototipo_interativo.html
```

Contém 1.440 alunos fictícios em 12 escolas com scores de risco calculados.
Qualquer usuário/senha funciona no login.

## Início rápido — servidor web com dados em tempo real

```bash
# 1. Subir banco e painel Metabase
docker compose up -d

# 2. Ambiente Python
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
pip install flask
cp .env.example .env

# 3. Rodar o pipeline completo (gera dados sintéticos → carrega → calcula risco)
python -m src.pipeline

# 4. Servidor web (painel + API)
python -m src.app
# Acesse http://localhost:5000

# 5. Alternativa: painel Metabase em http://localhost:3000
#    Conecte ao banco PostgreSQL: host=db, porta=5432, banco=alerta, usuário=alerta, senha=alerta
```

## Estrutura

```
src/
  config.py              configuração (lê variáveis de ambiente)
  db.py                  conexão com o PostgreSQL
  generate_synthetic.py  gerador de dados fictícios v2 (12 escolas, sem Faker)
  extract.py             STUB: extração dos boletins PDF do Bravo
  transform.py           STUB: normalização dos dados reais
  load.py                cria o schema e carrega os dados no banco
  risk_model.py          modelo de risco por regras (verde/amarelo/vermelho)
  pipeline.py            orquestra tudo de ponta a ponta
  app.py                 servidor Flask: painel web + API JSON
sql/schema.sql           DDL do banco + view vw_alunos_risco
data/raw/                boletins PDF reais (NUNCA versionado — LGPD)
data/synthetic/          CSVs gerados (ignorados pelo git)
docs/
  design/
    wireframe.html           wireframe navegável (4 telas)
    prototipo_interativo.html  protótipo completo com dados reais
  Blueprint_Alerta_Risco_Escolar.docx  especificação do serviço
```

## API JSON (src/app.py)

| Rota | Descrição |
|------|-----------|
| `GET /api/dados` | Todos os alunos + escolas com scores de risco |
| `GET /api/resumo` | Resumo por escola (vermelho/amarelo/verde) |
| `GET /api/aluno/:id` | Detalhes de um aluno específico |
| `GET /api/painel` | Protótipo HTML interativo |

## Dados e LGPD

Este repositório usa **apenas dados sintéticos** (alunos fictícios no mesmo formato dos reais).
Dados reais de alunos — menores de idade — **nunca** são versionados e permanecem dentro da
rede da secretaria. Ver `.gitignore`.

## Roadmap

- **Fase 0** — prova de conceito com dados reais de 2–3 escolas.
- **Fase 1** — piloto em toda a rede, com validação dos alertas pelas escolas.
- **Fase 2** — monitoramento contínuo + modelo preditivo (scikit-learn).
