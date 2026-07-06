# Guia para continuar o desenvolvimento

Este projeto é um pipeline de dados que gera alertas de risco de evasão escolar.
O caminho com dados **sintéticos** já roda de ponta a ponta. O caminho com dados
**reais** (boletins PDF do Bravo) está esboçado em stubs, à espera de amostras.

## Estado atual
- [x] Scaffold, docker-compose (PostgreSQL + Metabase), schema do banco.
- [x] Gerador de dados sintéticos (`src/generate_synthetic.py`).
- [x] Carga no banco (`src/load.py`) e modelo de risco por regras (`src/risk_model.py`).
- [x] Orquestrador (`src/pipeline.py`).
- [ ] Extração real dos boletins do Bravo (`src/extract.py` — STUB).
- [ ] Normalização dos dados reais (`src/transform.py` — STUB).
- [ ] Dashboards do Metabase salvos/versionados.
- [ ] Evolução do modelo para scikit-learn (Fase 2).

## Próximas tarefas sugeridas
1. Obter 2–3 boletins PDF reais e implementar `extract.py` com pdfplumber.
2. Mapear as colunas reais do Bravo em `transform.py` para o schema em `sql/schema.sql`.
3. Ajustar os limiares do modelo de risco em `risk_model.py` com base na realidade da rede.
4. Construir e exportar os dashboards do Metabase (visão da rede, lista por escola).

## Convenções
- Nunca commitar dados reais de alunos (ver `.gitignore`). Só dados sintéticos.
- Configuração vem de variáveis de ambiente (`src/config.py` / `.env`).
- Rodar o pipeline: `python -m src.pipeline`.
