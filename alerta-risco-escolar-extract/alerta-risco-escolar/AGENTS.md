# Guia para continuar o desenvolvimento

Este projeto é um pipeline de dados que gera alertas de risco de evasão escolar.
O caminho com dados **sintéticos** já roda de ponta a ponta. O caminho com dados
**reais** (boletins PDF do Bravo) está esboçado em stubs, à espera de amostras.

## Estado atual

- [x] Scaffold, docker-compose (PostgreSQL + Metabase), schema do banco.
- [x] Gerador de dados sintéticos (`src/generate_synthetic.py`) — **v2: 12 escolas, ~1.440 alunos, sem dependência do Faker**.
- [x] Carga no banco (`src/load.py`) e modelo de risco por regras (`src/risk_model.py`).
- [x] Orquestrador (`src/pipeline.py`).
- [x] **Protótipo interativo HTML** com 4 telas e dados reais computados (`docs/design/prototipo_interativo.html`).
- [x] **Tela 4 do wireframe** — Detalhes do aluno com gráficos de frequência, notas e ações sugeridas (`docs/design/wireframe.html`).
- [x] **Servidor web Flask leve** (`src/app.py`) com API JSON (`/api/dados`, `/api/resumo`, `/api/aluno/:id`) e painel integrado.
- [ ] Extração real dos boletins do Bravo (`src/extract.py` — STUB).
- [ ] Normalização dos dados reais (`src/transform.py` — STUB).
- [ ] Dashboards do Metabase salvos/versionados.
- [ ] Evolução do modelo para scikit-learn (Fase 2).

## Novos arquivos (esta iteração)

| Arquivo | O que faz |
|---------|-----------|
| `docs/design/prototipo_interativo.html` | Protótipo completo com 4 telas, 1.440 alunos, dados reais computados. Abrir direto no navegador. |
| `docs/design/wireframe.html` | Wireframe atualizado com Tela 4 (detalhe do aluno) navegável. |
| `src/app.py` | Servidor Flask que serve o painel + API JSON em tempo real do banco ou CSVs. |
| `src/generate_synthetic.py` | Gerador v2 com 12 escolas e nomes brasileiros sem Faker. |

## Como rodar o protótipo (sem banco)

Basta abrir o arquivo HTML no navegador:
```
docs/design/prototipo_interativo.html
```
Usuário: qualquer coisa. Senha: qualquer coisa. Os dados estão embutidos no arquivo.

## Como rodar o servidor web

```bash
pip install flask
python -m src.app
# Acesse http://localhost:5000
```

O servidor funciona com ou sem PostgreSQL (cai automaticamente para os CSVs sintéticos).

## Próximas tarefas sugeridas

1. Obter 2–3 boletins PDF reais e implementar `src/extract.py` com pdfplumber.
2. Mapear as colunas reais do Bravo em `src/transform.py` para o schema em `sql/schema.sql`.
3. Ajustar os limiares do modelo de risco em `src/risk_model.py` com base na realidade da rede.
4. Construir e exportar os dashboards do Metabase (visão da rede, lista por escola).
5. Expandir o gerador sintético para 57 escolas (tamanho real da rede).
6. Adicionar autenticação básica ao servidor Flask (`flask-login` ou similar).

## Convenções

- Nunca commitar dados reais de alunos (ver `.gitignore`). Só dados sintéticos.
- Configuração vem de variáveis de ambiente (`src/config.py` / `.env`).
- Rodar o pipeline: `python -m src.pipeline`.
- Rodar o servidor web: `python -m src.app`.
