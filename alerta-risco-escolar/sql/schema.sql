-- Schema do Sistema de Alerta de Risco Escolar
-- Executado por src/load.py antes de carregar os dados.

DROP VIEW  IF EXISTS vw_alunos_risco CASCADE;
DROP TABLE IF EXISTS risco       CASCADE;
DROP TABLE IF EXISTS frequencia  CASCADE;
DROP TABLE IF EXISTS notas       CASCADE;
DROP TABLE IF EXISTS alunos      CASCADE;
DROP TABLE IF EXISTS escolas     CASCADE;

CREATE TABLE escolas (
  escola_id  INTEGER PRIMARY KEY,
  nome       TEXT NOT NULL,
  municipio  TEXT NOT NULL
);

CREATE TABLE alunos (
  aluno_id        INTEGER PRIMARY KEY,
  escola_id       INTEGER NOT NULL REFERENCES escolas(escola_id),
  nome            TEXT NOT NULL,
  data_nascimento DATE NOT NULL,
  serie           INTEGER NOT NULL,
  turma           TEXT NOT NULL
);

CREATE TABLE notas (
  id         SERIAL PRIMARY KEY,
  aluno_id   INTEGER NOT NULL REFERENCES alunos(aluno_id),
  bimestre   INTEGER NOT NULL,
  disciplina TEXT NOT NULL,
  nota       NUMERIC(4,2) NOT NULL
);

CREATE TABLE frequencia (
  id          SERIAL PRIMARY KEY,
  aluno_id    INTEGER NOT NULL REFERENCES alunos(aluno_id),
  bimestre    INTEGER NOT NULL,
  aulas_dadas INTEGER NOT NULL,
  faltas      INTEGER NOT NULL
);

CREATE TABLE risco (
  aluno_id         INTEGER PRIMARY KEY REFERENCES alunos(aluno_id),
  bimestre         INTEGER NOT NULL,
  nivel            TEXT NOT NULL,              -- verde / amarelo / vermelho
  score            NUMERIC(5,2) NOT NULL,
  motivo_principal TEXT NOT NULL,
  detalhe          TEXT,
  atualizado_em    TIMESTAMP NOT NULL DEFAULT now()
);

-- View de conveniência para o Metabase
CREATE VIEW vw_alunos_risco AS
SELECT r.aluno_id,
       a.nome,
       a.serie,
       a.turma,
       e.nome  AS escola,
       r.nivel,
       r.score,
       r.motivo_principal,
       r.detalhe
FROM risco r
JOIN alunos  a ON a.aluno_id  = r.aluno_id
JOIN escolas e ON e.escola_id = a.escola_id;
