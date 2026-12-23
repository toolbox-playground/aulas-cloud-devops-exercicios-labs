const { test } = require('node:test');
const assert = require('node:assert');
const { lerId, validarTitulo } = require('../src/app');

// lerId

test('lerId aceita inteiros positivos', () => {
  assert.strictEqual(lerId('1'), 1);
  assert.strictEqual(lerId('42'), 42);
  assert.strictEqual(lerId('01'), 1);
});

test('lerId devolve null para o que não é inteiro positivo', () => {
  for (const texto of ['0', '00', '-1', '1.5', '1e3', 'abc', '', ' 1', '1 ']) {
    assert.strictEqual(lerId(texto), null, `texto ${JSON.stringify(texto)}`);
  }
});

// validarTitulo

test('validarTitulo aceita títulos válidos', () => {
  assert.strictEqual(validarTitulo('Comprar pão'), null);
  assert.strictEqual(validarTitulo('a'.repeat(100)), null);
  assert.strictEqual(validarTitulo(` ${'a'.repeat(100)} `), null);
});

test('validarTitulo exige uma string não vazia', () => {
  for (const titulo of [undefined, null, 123, true, [], {}, '', '   ']) {
    assert.strictEqual(validarTitulo(titulo), 'título é obrigatório', `titulo ${String(titulo)}`);
  }
});

test('validarTitulo rejeita mais de 100 caracteres', () => {
  assert.strictEqual(
    validarTitulo('a'.repeat(101)),
    'título deve ter no máximo 100 caracteres',
  );
});
