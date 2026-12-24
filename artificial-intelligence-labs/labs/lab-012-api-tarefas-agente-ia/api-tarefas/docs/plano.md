# Plano: API de lista de tarefas (Node.js + Express)

Status: **aprovado** em 2026-12-23.

## Etapas

- [x] 1. Criar `package.json` (scripts `start` e `test`) e `.gitignore`
- [x] 2. Instalar o `express` (`npm install express`)
- [x] 3. Criar `src/app.js` com `criarApp()`, armazenamento em memória e validações (`lerId`, título)
- [x] 4. Implementar a rota de criar (`POST /tarefas`)
- [x] 5. Implementar a rota de listar (`GET /tarefas`)
- [x] 6. Implementar a rota de concluir (`PATCH /tarefas/:id/concluir`)
- [x] 7. Implementar a rota de apagar (`DELETE /tarefas/:id`)
- [x] 8. Criar `src/servidor.js`
- [x] 9. Escrever os testes em `test/tarefas.test.js`
- [x] 10. Rodar `npm test` com todos os testes passando
- [x] 11. Escrever o `README.md`
- [x] 12. Verificar manualmente com `npm start` e `curl`, e conferir se o README bate com os comandos

## Contexto
O repositório está vazio (só `CLAUDE.md`). O objetivo é criar uma API REST de tarefas
com criar, listar, concluir e apagar, dados em memória, testes automatizados para cada
operação e um README. Ambiente: Node v25.5.0, npm 11.8.0.

Regras do projeto: tudo em português (código, mensagens, identificadores), não instalar
dependências sem pedido explícito, não commitar sem pedido.

## Dependências (mínimo necessário)
- **Única dependência: `express`** (exigida pelo pedido).
- Testes com o executor nativo **`node:test`** + **`node:assert`** + **`fetch`** nativo
  contra o app ouvindo numa porta aleatória (`listen(0)`). Sem Jest, sem Supertest.
- A instalação do `express` (`npm install express`) é o único `npm install` do projeto,
  autorizada pela aprovação deste plano.

## Arquivos
- `package.json` — `"type": "commonjs"`, scripts:
  - `"start": "node src/servidor.js"`
  - `"test": "node --test"`
- `src/app.js` — função `criarApp()` que monta e retorna o app Express com um
  armazenamento próprio (array `tarefas` + contador `proximoId`). Cada chamada gera
  estado isolado, o que deixa os testes independentes entre si.
- `src/servidor.js` — chama `criarApp()` e faz `listen(process.env.PORTA || 3000)`.
- `test/tarefas.test.js` — testes.
- `README.md` — como instalar, rodar, testar e exemplos de `curl`.
- `.gitignore` — `node_modules/`.

## Modelo
`{ id: number, titulo: string, concluida: boolean }` — `id` incremental a partir de 1.

## Rotas
| Operação | Método e rota | Sucesso | Erros |
|---|---|---|---|
| Criar | `POST /tarefas` corpo `{ "titulo": "..." }` | 201 + tarefa | 400 se `titulo` ausente, não-string, vazio ou com mais de 100 caracteres |
| Listar | `GET /tarefas` | 200 + array | — |
| Concluir | `PATCH /tarefas/:id/concluir` | 200 + tarefa com `concluida: true` | 400 `id inválido`; 404 se não existe |
| Apagar | `DELETE /tarefas/:id` | 204 sem corpo | 400 `id inválido`; 404 se não existe |

Erros respondem `{ "erro": "mensagem em português" }`.

**Validação do título:** o título é salvo com `trim()`. Depois do `trim`, vazio →
400 `"título é obrigatório"`; mais de 100 caracteres → 400
`"título deve ter no máximo 100 caracteres"`. Exatamente 100 é aceito.

**Validação do id:** uma função `lerId(texto)` aceita só inteiros positivos (regex
`/^\d+$/` e valor > 0). Qualquer outra coisa (`abc`, `1.5`, `-1`, `0`) → 400
`{ "erro": "id inválido" }`. Id válido mas inexistente → 404 `"tarefa não encontrada"`.

Concluir é idempotente (concluir duas vezes retorna 200).

## Testes (`test/tarefas.test.js`)
Cada teste cria seu próprio app via `criarApp()`, sobe em porta 0, usa `fetch`, e fecha
o servidor no fim. Casos:
- **Criar:** 201 com `id`, `titulo` e `concluida: false`; 400 sem título; 400 com título
  vazio; título com exatamente 100 caracteres → 201; título com 101 caracteres → 400 com a
  mensagem do limite.
- **Listar:** lista vazia inicialmente; lista contém as tarefas criadas.
- **Concluir:** marca `concluida: true` e a listagem reflete; 404 para id inexistente;
  400 `"id inválido"` para id `abc`.
- **Apagar:** 204 e a tarefa some da listagem; 404 para id inexistente; 400 `"id inválido"`
  para id `abc`.

## Verificação
1. `npm install` (instala só o express).
2. `npm test` — todos os testes passam.
3. `npm start` e, em outro terminal, exercitar com `curl` as quatro rotas
   (criar → listar → concluir → apagar → listar) e conferir as respostas.
4. Conferir que o README descreve exatamente esses comandos.

Não haverá commit ao final (aguardar pedido).
