const { criarApp } = require('./app');

const porta = process.env.PORTA || 3000;

criarApp().listen(porta, () => {
  console.log(`API de tarefas ouvindo em http://localhost:${porta}`);
});
