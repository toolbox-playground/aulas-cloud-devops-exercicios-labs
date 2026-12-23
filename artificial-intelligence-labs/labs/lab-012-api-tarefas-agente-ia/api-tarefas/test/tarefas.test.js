const { test } = require('node:test');
const assert = require('node:assert');
const { criarApp } = require('../src/app');

// Sobe um app novo em porta aleatória e devolve a URL base e uma função para fechar.
async function subirServidor(t) {
  const servidor = criarApp().listen(0);
  await new Promise((resolver) => servidor.once('listening', resolver));
  t.after(() => new Promise((resolver) => servidor.close(resolver)));
  return `http://localhost:${servidor.address().port}`;
}

function criarTarefa(base, corpo) {
  return fetch(`${base}/tarefas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(corpo),
  });
}

async function listarTarefas(base) {
  const resposta = await fetch(`${base}/tarefas`);
  return resposta.json();
}

// Criar

test('criar devolve 201 com id, titulo e concluida false', async (t) => {
  const base = await subirServidor(t);
  const resposta = await criarTarefa(base, { titulo: 'Comprar pão' });
  assert.strictEqual(resposta.status, 201);
  assert.deepStrictEqual(await resposta.json(), {
    id: 1,
    titulo: 'Comprar pão',
    concluida: false,
  });
});

test('criar sem título devolve 400', async (t) => {
  const base = await subirServidor(t);
  const resposta = await criarTarefa(base, {});
  assert.strictEqual(resposta.status, 400);
  assert.deepStrictEqual(await resposta.json(), { erro: 'título é obrigatório' });
});

test('criar com título vazio devolve 400', async (t) => {
  const base = await subirServidor(t);
  const resposta = await criarTarefa(base, { titulo: '   ' });
  assert.strictEqual(resposta.status, 400);
  assert.deepStrictEqual(await resposta.json(), { erro: 'título é obrigatório' });
});

test('criar com título de exatamente 100 caracteres devolve 201', async (t) => {
  const base = await subirServidor(t);
  const titulo = 'a'.repeat(100);
  const resposta = await criarTarefa(base, { titulo });
  assert.strictEqual(resposta.status, 201);
  assert.strictEqual((await resposta.json()).titulo, titulo);
});

test('criar com título de 101 caracteres devolve 400', async (t) => {
  const base = await subirServidor(t);
  const resposta = await criarTarefa(base, { titulo: 'a'.repeat(101) });
  assert.strictEqual(resposta.status, 400);
  assert.deepStrictEqual(await resposta.json(), {
    erro: 'título deve ter no máximo 100 caracteres',
  });
});

test('criar salva o título sem espaços nas pontas', async (t) => {
  const base = await subirServidor(t);
  const resposta = await criarTarefa(base, { titulo: '  Comprar pão  ' });
  assert.strictEqual(resposta.status, 201);
  assert.strictEqual((await resposta.json()).titulo, 'Comprar pão');
  assert.strictEqual((await listarTarefas(base))[0].titulo, 'Comprar pão');
});

test('criar com título que não é string devolve 400', async (t) => {
  const base = await subirServidor(t);
  for (const titulo of [123, null, true, ['a'], { texto: 'a' }]) {
    const resposta = await criarTarefa(base, { titulo });
    assert.strictEqual(resposta.status, 400, `titulo ${JSON.stringify(titulo)}`);
    assert.deepStrictEqual(await resposta.json(), { erro: 'título é obrigatório' });
  }
  assert.deepStrictEqual(await listarTarefas(base), []);
});

test('o limite de 100 caracteres vale depois de tirar os espaços', async (t) => {
  const base = await subirServidor(t);
  const aceito = await criarTarefa(base, { titulo: ` ${'a'.repeat(100)} ` });
  assert.strictEqual(aceito.status, 201);
  assert.strictEqual((await aceito.json()).titulo, 'a'.repeat(100));

  const rejeitado = await criarTarefa(base, { titulo: ` ${'a'.repeat(101)} ` });
  assert.strictEqual(rejeitado.status, 400);
  assert.deepStrictEqual(await rejeitado.json(), {
    erro: 'título deve ter no máximo 100 caracteres',
  });
});

test('criar ignora id e concluida enviados pelo cliente', async (t) => {
  const base = await subirServidor(t);
  const resposta = await criarTarefa(base, { titulo: 'x', id: 50, concluida: true });
  assert.strictEqual(resposta.status, 201);
  assert.deepStrictEqual(await resposta.json(), { id: 1, titulo: 'x', concluida: false });
});

test('ids não são reutilizados depois de apagar', async (t) => {
  const base = await subirServidor(t);
  await criarTarefa(base, { titulo: 'Primeira' });
  await fetch(`${base}/tarefas/1`, { method: 'DELETE' });
  const resposta = await criarTarefa(base, { titulo: 'Segunda' });
  assert.strictEqual((await resposta.json()).id, 2);
});

test('criar sem Content-Type JSON devolve 400', async (t) => {
  const base = await subirServidor(t);
  const resposta = await fetch(`${base}/tarefas`, {
    method: 'POST',
    body: JSON.stringify({ titulo: 'Comprar pão' }),
  });
  assert.strictEqual(resposta.status, 400);
  assert.deepStrictEqual(await resposta.json(), { erro: 'título é obrigatório' });
});

test('criar com corpo que é um array devolve 400', async (t) => {
  const base = await subirServidor(t);
  const resposta = await criarTarefa(base, []);
  assert.strictEqual(resposta.status, 400);
  assert.deepStrictEqual(await resposta.json(), { erro: 'título é obrigatório' });
});

test('criar com JSON malformado devolve 400 em JSON sem vazar detalhes', async (t) => {
  const base = await subirServidor(t);
  const resposta = await fetch(`${base}/tarefas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{"titulo": "Comprar pão"',
  });
  assert.strictEqual(resposta.status, 400);
  assert.match(resposta.headers.get('content-type'), /application\/json/);
  assert.deepStrictEqual(await resposta.json(), { erro: 'JSON inválido' });
});

// Listar

test('listar começa vazio', async (t) => {
  const base = await subirServidor(t);
  const resposta = await fetch(`${base}/tarefas`);
  assert.strictEqual(resposta.status, 200);
  assert.deepStrictEqual(await resposta.json(), []);
});

test('listar contém as tarefas criadas', async (t) => {
  const base = await subirServidor(t);
  await criarTarefa(base, { titulo: 'Primeira' });
  await criarTarefa(base, { titulo: 'Segunda' });
  assert.deepStrictEqual(await listarTarefas(base), [
    { id: 1, titulo: 'Primeira', concluida: false },
    { id: 2, titulo: 'Segunda', concluida: false },
  ]);
});

// Concluir

test('concluir marca concluida true e a listagem reflete', async (t) => {
  const base = await subirServidor(t);
  await criarTarefa(base, { titulo: 'Estudar' });
  const resposta = await fetch(`${base}/tarefas/1/concluir`, { method: 'PATCH' });
  assert.strictEqual(resposta.status, 200);
  assert.deepStrictEqual(await resposta.json(), { id: 1, titulo: 'Estudar', concluida: true });
  assert.deepStrictEqual(await listarTarefas(base), [
    { id: 1, titulo: 'Estudar', concluida: true },
  ]);
});

test('concluir id inexistente devolve 404', async (t) => {
  const base = await subirServidor(t);
  const resposta = await fetch(`${base}/tarefas/99/concluir`, { method: 'PATCH' });
  assert.strictEqual(resposta.status, 404);
  assert.deepStrictEqual(await resposta.json(), { erro: 'tarefa não encontrada' });
});

test('concluir com id abc devolve 400', async (t) => {
  const base = await subirServidor(t);
  const resposta = await fetch(`${base}/tarefas/abc/concluir`, { method: 'PATCH' });
  assert.strictEqual(resposta.status, 400);
  assert.deepStrictEqual(await resposta.json(), { erro: 'id inválido' });
});

test('concluir marca só a tarefa pedida', async (t) => {
  const base = await subirServidor(t);
  await criarTarefa(base, { titulo: 'Primeira' });
  await criarTarefa(base, { titulo: 'Segunda' });
  const resposta = await fetch(`${base}/tarefas/2/concluir`, { method: 'PATCH' });
  assert.strictEqual(resposta.status, 200);
  assert.deepStrictEqual(await listarTarefas(base), [
    { id: 1, titulo: 'Primeira', concluida: false },
    { id: 2, titulo: 'Segunda', concluida: true },
  ]);
});

test('concluir duas vezes devolve 200 nas duas', async (t) => {
  const base = await subirServidor(t);
  await criarTarefa(base, { titulo: 'Estudar' });
  await fetch(`${base}/tarefas/1/concluir`, { method: 'PATCH' });
  const resposta = await fetch(`${base}/tarefas/1/concluir`, { method: 'PATCH' });
  assert.strictEqual(resposta.status, 200);
  assert.deepStrictEqual(await resposta.json(), { id: 1, titulo: 'Estudar', concluida: true });
});

test('concluir tarefa já apagada devolve 404', async (t) => {
  const base = await subirServidor(t);
  await criarTarefa(base, { titulo: 'Estudar' });
  await fetch(`${base}/tarefas/1`, { method: 'DELETE' });
  const resposta = await fetch(`${base}/tarefas/1/concluir`, { method: 'PATCH' });
  assert.strictEqual(resposta.status, 404);
  assert.deepStrictEqual(await resposta.json(), { erro: 'tarefa não encontrada' });
});

// Apagar

test('apagar devolve 204 e a tarefa some da listagem', async (t) => {
  const base = await subirServidor(t);
  await criarTarefa(base, { titulo: 'Lavar louça' });
  const resposta = await fetch(`${base}/tarefas/1`, { method: 'DELETE' });
  assert.strictEqual(resposta.status, 204);
  assert.strictEqual(await resposta.text(), '');
  assert.deepStrictEqual(await listarTarefas(base), []);
});

test('apagar id inexistente devolve 404', async (t) => {
  const base = await subirServidor(t);
  const resposta = await fetch(`${base}/tarefas/99`, { method: 'DELETE' });
  assert.strictEqual(resposta.status, 404);
  assert.deepStrictEqual(await resposta.json(), { erro: 'tarefa não encontrada' });
});

test('apagar com id abc devolve 400', async (t) => {
  const base = await subirServidor(t);
  const resposta = await fetch(`${base}/tarefas/abc`, { method: 'DELETE' });
  assert.strictEqual(resposta.status, 400);
  assert.deepStrictEqual(await resposta.json(), { erro: 'id inválido' });
});

test('apagar mantém as outras tarefas', async (t) => {
  const base = await subirServidor(t);
  await criarTarefa(base, { titulo: 'Primeira' });
  await criarTarefa(base, { titulo: 'Segunda' });
  const resposta = await fetch(`${base}/tarefas/1`, { method: 'DELETE' });
  assert.strictEqual(resposta.status, 204);
  assert.deepStrictEqual(await listarTarefas(base), [
    { id: 2, titulo: 'Segunda', concluida: false },
  ]);
});

test('apagar duas vezes devolve 404 na segunda', async (t) => {
  const base = await subirServidor(t);
  await criarTarefa(base, { titulo: 'Lavar louça' });
  await fetch(`${base}/tarefas/1`, { method: 'DELETE' });
  const resposta = await fetch(`${base}/tarefas/1`, { method: 'DELETE' });
  assert.strictEqual(resposta.status, 404);
  assert.deepStrictEqual(await resposta.json(), { erro: 'tarefa não encontrada' });
});

// Validação do id na rota

for (const [metodo, montarCaminho] of [
  ['PATCH', (id) => `/tarefas/${id}/concluir`],
  ['DELETE', (id) => `/tarefas/${id}`],
]) {
  test(`${metodo} com id que não é inteiro positivo devolve 400`, async (t) => {
    const base = await subirServidor(t);
    await criarTarefa(base, { titulo: 'Estudar' });
    for (const id of ['0', '-1', '1.5', '1e3']) {
      const resposta = await fetch(`${base}${montarCaminho(id)}`, { method: metodo });
      assert.strictEqual(resposta.status, 400, `id ${id}`);
      assert.deepStrictEqual(await resposta.json(), { erro: 'id inválido' });
    }
  });

  test(`${metodo} com id com zero à esquerda encontra a tarefa`, async (t) => {
    const base = await subirServidor(t);
    await criarTarefa(base, { titulo: 'Estudar' });
    const resposta = await fetch(`${base}${montarCaminho('01')}`, { method: metodo });
    assert.strictEqual(resposta.status, metodo === 'PATCH' ? 200 : 204);
  });

  test(`${metodo} com id numérico enorme devolve 404`, async (t) => {
    const base = await subirServidor(t);
    const resposta = await fetch(`${base}${montarCaminho('99999999999999999999')}`, {
      method: metodo,
    });
    assert.strictEqual(resposta.status, 404);
    assert.deepStrictEqual(await resposta.json(), { erro: 'tarefa não encontrada' });
  });
}
