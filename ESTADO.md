# Estado do projeto: EmergêncIA

> Arquivo de retomada. Numa conversa nova com o Claude, diga "continua o EmergêncIA" e peça para ler este arquivo primeiro. Atualizar ao fim de cada sessão de trabalho.

**Última atualização:** 02/12/2026, versão `emergencia-v0.8.0`

## O que é
App pessoal de apoio ao plantão de emergência, inspirado no app do PS Zerado. Tem como base o material do Google Drive. Uso próprio, sem plano de comercializar.

- **App:** https://sidneydachi-lgtm.github.io/EmergencIA/
- O README tem o detalhe de cada fase.

## O que já está pronto (fases 1 a 4B)
- Busca por diagnóstico, sigla ou sinônimo (ex.: "CAD", "EAP"). Ignora acentos e tolera erros de digitação.
- Ficha do paciente (peso, idade, creatinina, gestante, alergias), com doses calculadas pelo peso.
- **52 condutas completas**, cada dose com fonte.
- Calculadoras: BIC (13 drogas), SRI, potássio e sódio.
- Fluxogramas interativos: PCR com cronômetro, sepse, SCA, AVC, anafilaxia, estado de mal, crise hipertensiva.
- 19 scores clínicos.
- Pediatria: ficha própria, PALS, SRI, convulsão, anafilaxia, respiratório, analgesia, ATB, hidratação, CAD.
- Perguntar ao Claude: modelos prontos e dados da ficha opcionais. Nada é enviado pelo app.

## Decisões tomadas
- Fazer com calma, mas completo.
- Doses conferidas em fontes confiáveis antes de entrar no app.

## Ideias em aberto
- Juntar EmergêncIA, SmartClinicAI e NefroClinic num app só, com tela inicial para escolher.

## Como funciona o código
- `js/data/diagnosticos.js`: catálogo de diagnósticos.
- `js/data/condutas-a.js` e `js/data/condutas-b.js`: condutas.
- `js/data/fluxos.js` e `js/fluxo.js`: fluxogramas e o motor que os roda.
- `js/calcs/`: calculadoras e scores.
- `js/patient.js`: ficha do paciente.
- `js/search.js`: busca.
- `js/claude.js`: Perguntar ao Claude.
- `js/app.js`: telas.
- `sw.js`: offline. Aumentar `VERSAO` ao mudar arquivos.
