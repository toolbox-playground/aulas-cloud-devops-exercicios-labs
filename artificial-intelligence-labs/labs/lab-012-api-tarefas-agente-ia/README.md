# Lab 012 - Do pedido ao pull request: API de tarefas com agente de IA

## Objetivo

Praticar o ciclo completo do módulo 3 do curso "IA agêntica na prática: Claude Code, Codex e Antigravity do zero", com um agente de IA (**Claude Code** ou **Codex**):

1. pedir uma API com objetivo, restrições e critério de pronto;
2. planejar antes de editar, revisar o plano e salvar em `docs/plano.md`;
3. implementar seguindo o plano, com os testes rodando a cada etapa;
4. usar um subagente para revisar a cobertura dos testes;
5. corrigir um bug escrevendo o teste antes da correção;
6. revisar o diff, fazer o commit, abrir o pull request e acompanhar o CI.

A pasta `api-tarefas/` é a solução de referência: o projeto que o agente de IA construiu nas aulas 3.1 a 3.3, com os 37 testes. Use para comparar depois, não para copiar antes.

## Dificuldade e tempo

- Dificuldade: Iniciante
- Tempo estimado: 40 a 60 minutos

## Pré-requisitos

| Ferramenta | Como conferir |
|---|---|
| Node.js 20+ (testes com `node --test` e `fetch` nativo) | `node -v` |
| Git | `git --version` |
| Claude Code **ou** Codex | `claude --version` ou `codex --version` |
| (Passo 7) GitHub CLI autenticada | `gh auth status` |

## Passo a passo

### 0. Entrar na pasta do lab

Todos os comandos deste README usam a variável `LAB`, com o caminho completo da pasta do lab.

```bash
# Se ainda não tem o repositório, clone e entre nele
git clone https://github.com/toolbox-playground/aulas-cloud-devops-exercicios-labs.git
cd aulas-cloud-devops-exercicios-labs

# Na raiz do repositório (a pasta que contém artificial-intelligence-labs/)
export LAB="$PWD/artificial-intelligence-labs/labs/lab-012-api-tarefas-agente-ia"
cd "$LAB"
```

Se abrir outro terminal, defina o `LAB` de novo do mesmo jeito.

### 1. Criar a cópia de trabalho

O script copia o `starter/` para `app/` e cria um repositório git local, separado deste repositório, com o commit "regras do projeto".

```bash
cd "$LAB"
bash scripts/setup.sh
cd "$LAB/app"
```

O `starter/` traz:

- `CLAUDE.md`: as regras do projeto (português, não instalar dependências nem fazer commit sem pedir);
- `.claude/agents/revisor-de-testes.md`: o subagente da aula 3.2;
- `.claude/skills/preparar-commit/SKILL.md`: a skill da aula 2.3;
- `.github/workflows/testes.yml`: o workflow que roda `npm test` em cada pull request.

### 2. Planejar antes de editar (aula 3.1)

Abra o agente na pasta `app/` em modo de planejamento. No Claude Code, aperte Shift+Tab até aparecer `plan mode on`.

```bash
cd "$LAB/app"
claude      # ou: codex
```

```text
Objetivo: uma API de lista de tarefas, com as operações de criar, listar, concluir e apagar.
Restrições: use Node.js e o framework Express. Guarde os dados em memória, sem banco de dados,
por enquanto. Cada tarefa tem um identificador, um título e se está concluída. Não instale
nenhuma biblioteca além do necessário.
Pronto quando: cada operação tem testes automatizados, e todos passam. O README explica como
rodar a aplicação e os testes.
Planeje antes, não edite nenhum arquivo ainda.
```

Leia o plano procurando três coisas: o que está diferente do que você pediu, o que está faltando e o que está sobrando. Corrija em linguagem natural, por exemplo:

```text
Recuse título com mais de 100 caracteres, com uma mensagem de erro.
```

Quando o plano estiver certo, aprove e peça para salvar:

```text
Salve o plano aprovado em docs/plano.md, com uma lista de etapas que você vai marcar conforme concluir.
```

### 3. Implementar seguindo o plano (aula 3.2)

Saia do modo de planejamento (Shift+Tab até o modo padrão) e peça:

```text
Implemente seguindo docs/plano.md. Marque cada etapa como concluída no arquivo.
Rode os testes ao final de cada etapa.
```

Confira no final:

```bash
cd "$LAB/app"
npm test
```

Repare se o plano deixou os testes para o fim. Se deixou, as primeiras etapas rodaram uma suíte vazia, e verde de suíte vazia não prova nada.

### 4. Subagente revisor de testes (aula 3.2)

```text
Use o revisor-de-testes pra verificar a cobertura dos testes da API e depois implemente os testes que faltarem.
```

Resultado esperado: o subagente só lê e roda a suíte; quem escreve os testes novos é o agente principal.

### 5. Teste antes da correção (aula 3.2)

Suba a API e mande um corpo que não é JSON válido:

```bash
cd "$LAB/app"
npm start &
curl -i -X POST localhost:3000/tarefas -H "Content-Type: application/json" -d '{"titulo": "Comprar pão"'
kill %1
```

Se a resposta vier como `Content-Type: text/html` com uma página de erro, peça:

```text
Mandei um corpo que não é JSON válido e a API respondeu com uma página HTML de erro.
Primeiro escreva um teste que reproduz esse erro: esperar 400 com { "erro": "..." } em JSON.
Confirme que ele falha. Depois corrija.
```

### 6. Revisar o diff e fazer o commit (aula 3.3)

```text
Prepara um commit.
```

A skill `preparar-commit` roda os testes, mostra o diff e aponta arquivos fora do escopo. Leia o diff procurando: arquivos que não deveriam estar ali, mudanças fora do escopo, testes alterados e qualquer coisa que pareça segredo. Só responda "pode" depois de ler.

### 7. Pull request e CI (aula 3.3)

Não abra PR neste repositório de exercícios. Crie um repositório seu, privado:

```bash
cd "$LAB/app"
gh repo create minha-api-tarefas-lab-012 --private --source . --push
```

```text
Crie uma branch chamada api-de-tarefas, envie pro GitHub e abra um pull request com uma
descrição do que foi feito e de como testar. Depois mostre o estado dos checks.
```

Se o CI falhar:

```text
O CI do pull request falhou. Leia o log e me diga a causa.
```

Para uma segunda opinião, rode a revisão do Codex sobre a branch:

```bash
cd "$LAB/app"
codex review --base main
```

O merge é seu: faça pelo GitHub depois de ler o diff e ver o CI verde.

### 8. Comparar com a solução de referência

```bash
cd "$LAB/api-tarefas"
npm ci
npm test
```

A solução de referência tem 37 testes. A sua não precisa ser igual: compare as decisões do plano e os casos testados.

### 9. Recomeçar ou limpar

```bash
cd "$LAB"
bash scripts/reset.sh       # descarta app/ e cria de novo a partir do starter
bash scripts/teardown.sh    # remove app/
```

## Critério de conclusão

- `docs/plano.md` existe, com as etapas marcadas.
- `npm test` passa, com testes de criar, listar, concluir e apagar, incluindo casos de erro.
- Um corpo com JSON inválido recebe 400 em JSON, não uma página HTML.
- O commit foi feito depois de você ler o diff.
- (Opcional) O pull request no seu repositório tem o CI verde.
