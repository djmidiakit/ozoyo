---
name: Auditoria de exportações
description: Evitar que o pnpm audite apenas o workspace ancestral ao corrigir uma exportação independente.
---

Ao auditar uma exportação pnpm independente dentro deste repositório, usar
`--ignore-workspace` para operar no manifesto e lockfile próprios da exportação.
Somente mudar para o diretório da exportação não garante esse isolamento.

**Why:** foi observado que `pnpm audit --fix` executado dentro da exportação
alterava as configurações do workspace ancestral, deixando o lockfile independente
sem correção.

**How to apply:** manter a varredura de arquivos ignorados e não rastreados;
auditar, instalar e compilar a exportação separadamente do workspace principal.
