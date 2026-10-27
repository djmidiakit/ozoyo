---
name: Gerenciamento local do pnpm
description: Evitar recursão na troca automática do gerenciador no ambiente de trabalho.
---

Não depender da troca automática de versões do pnpm neste ambiente; preferir
uma dependência local do gerenciador corrigido.

**Why:** o launcher antigo tentou instalar repetidamente a própria versão ao
encontrar um `packageManager` diferente, até abortar.

**How to apply:** preservar a desativação do gerenciamento automático durante
atualizações do pnpm e conferir a versão efetiva do CLI após instalar. Escolher
uma versão estável que respeite a idade mínima de publicação, sem desativar
essa proteção para usar uma versão recém-publicada.
