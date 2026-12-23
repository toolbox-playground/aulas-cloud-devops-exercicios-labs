---
name: preparar-commit
description: Use quando o usuário pedir pra preparar, revisar ou criar um commit.
---

# Preparar commit

1. Rode todos os testes com `npm test`. Se algum falhar, pare e mostre a falha.
2. Mostre o diff completo (`git status` e `git diff`) e aponte qualquer arquivo que não tenha relação com a tarefa.
3. Escreva a mensagem do commit no padrão do projeto: um tipo (`fix:` para correção, `feat:` para funcionalidade nova) e uma descrição curta em português.
4. Mostre a mensagem e espere a aprovação antes de criar o commit. Não rode `git commit` sem o "pode".
