# API de tarefas

API REST de lista de tarefas em Node.js + Express. Os dados ficam em memória
(são perdidos ao reiniciar o servidor).

## Requisitos

- Node.js 18 ou superior (usa `fetch` e `node:test` nativos)

## Instalar

```bash
npm install
```

## Rodar

```bash
npm start
```

O servidor sobe em `http://localhost:3000`. Para usar outra porta, defina a variável
`PORTA`:

```bash
PORTA=4000 npm start
```

## Testar

```bash
npm test
```

## Modelo

```json
{ "id": 1, "titulo": "Comprar pão", "concluida": false }
```

## Rotas

| Operação | Método e rota | Sucesso | Erros |
|---|---|---|---|
| Criar | `POST /tarefas` com corpo `{ "titulo": "..." }` | 201 + tarefa | 400 se o título estiver ausente, vazio ou tiver mais de 100 caracteres |
| Listar | `GET /tarefas` | 200 + lista de tarefas | — |
| Concluir | `PATCH /tarefas/:id/concluir` | 200 + tarefa com `concluida: true` | 400 `id inválido`; 404 `tarefa não encontrada` |
| Apagar | `DELETE /tarefas/:id` | 204 sem corpo | 400 `id inválido`; 404 `tarefa não encontrada` |

Erros respondem no formato `{ "erro": "mensagem" }`. O título é salvo sem espaços nas
pontas. O id precisa ser um inteiro positivo.

## Exemplos com `curl`

Com o servidor rodando (`npm start`), em outro terminal:

```bash
# Criar
curl -i -X POST http://localhost:3000/tarefas \
  -H "Content-Type: application/json" \
  -d '{"titulo": "Comprar pão"}'

# Listar
curl -i http://localhost:3000/tarefas

# Concluir
curl -i -X PATCH http://localhost:3000/tarefas/1/concluir

# Apagar
curl -i -X DELETE http://localhost:3000/tarefas/1

# Listar de novo (lista vazia)
curl -i http://localhost:3000/tarefas
```
