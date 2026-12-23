const express = require('express');

const TAMANHO_MAXIMO_TITULO = 100;

// Aceita só inteiros positivos; devolve null para qualquer outra coisa.
function lerId(texto) {
  if (!/^\d+$/.test(texto)) {
    return null;
  }
  const id = Number(texto);
  return id > 0 ? id : null;
}

// Devolve a mensagem de erro do título, ou null se for válido.
function validarTitulo(titulo) {
  if (typeof titulo !== 'string' || titulo.trim() === '') {
    return 'título é obrigatório';
  }
  if (titulo.trim().length > TAMANHO_MAXIMO_TITULO) {
    return `título deve ter no máximo ${TAMANHO_MAXIMO_TITULO} caracteres`;
  }
  return null;
}

function criarApp() {
  const app = express();
  app.use(express.json());

  // Armazenamento em memória, isolado por instância do app.
  const tarefas = [];
  let proximoId = 1;

  app.post('/tarefas', (req, res) => {
    const titulo = req.body?.titulo;
    const erro = validarTitulo(titulo);
    if (erro) {
      return res.status(400).json({ erro });
    }
    const tarefa = { id: proximoId++, titulo: titulo.trim(), concluida: false };
    tarefas.push(tarefa);
    res.status(201).json(tarefa);
  });

  app.get('/tarefas', (req, res) => {
    res.json(tarefas);
  });

  // Valida o id da rota e localiza a tarefa; responde o erro e devolve -1 se falhar.
  function localizarTarefa(req, res) {
    const id = lerId(req.params.id);
    if (id === null) {
      res.status(400).json({ erro: 'id inválido' });
      return -1;
    }
    const indice = tarefas.findIndex((tarefa) => tarefa.id === id);
    if (indice === -1) {
      res.status(404).json({ erro: 'tarefa não encontrada' });
    }
    return indice;
  }

  app.patch('/tarefas/:id/concluir', (req, res) => {
    const indice = localizarTarefa(req, res);
    if (indice === -1) {
      return;
    }
    tarefas[indice].concluida = true;
    res.json(tarefas[indice]);
  });

  app.delete('/tarefas/:id', (req, res) => {
    const indice = localizarTarefa(req, res);
    if (indice === -1) {
      return;
    }
    tarefas.splice(indice, 1);
    res.status(204).end();
  });

  // Corpo com JSON malformado: responde em JSON, sem a pilha de erro padrão do Express.
  app.use((erro, req, res, next) => {
    if (erro.type === 'entity.parse.failed') {
      return res.status(400).json({ erro: 'JSON inválido' });
    }
    next(erro);
  });

  return app;
}

module.exports = { criarApp, lerId, validarTitulo };
