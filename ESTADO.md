# Estado do projeto: EmergêncIA

> Arquivo de retomada. Numa conversa nova com o Claude, diga "continua o EmergêncIA" e peça para ler este arquivo primeiro. Atualizar ao fim de cada sessão de trabalho.

**Última atualização:** 13/12/2026, versão `emergencia-v0.9.0`

## O que é
App pessoal de apoio ao plantão de emergência, inspirado no app do PS Zerado. Tem como base o material do Google Drive. Uso próprio, sem plano de comercializar.

- **App:** https://sidneydachi-lgtm.github.io/EmergencIA/
- O README tem o detalhe de cada fase.

## O que já está pronto (fases 1 a 5)
- Busca por diagnóstico, sigla ou sinônimo (ex.: "CAD", "EAP"). Ignora acentos e tolera erros de digitação.
- Ficha do paciente (peso, idade, creatinina, gestante, alergias), com doses calculadas pelo peso.
- **58 condutas completas**, cada dose com fonte (Fase 5 acrescentou leptospirose, gastroenterite, obstrução intestinal, PBE, síndrome gripal/SRAG e TVP).
- **Fase 5: aba Prescrição** em 56 condutas: prescrição hospitalar completa (dieta, acesso, medicações com dose pela ficha, profilaxia de TEV ajustada ao ClCr, glicemia capilar, sinais vitais com "comunicar plantonista se", exames, cuidados). Editar, remover e acrescentar itens; copiar item ou tudo; "Salvar como meu modelo" (`emergencia.modelos`); tela Meus modelos (`#/modelos`). Troca dipirona por paracetamol se alergia registrada.
- Calculadoras: BIC (13 drogas), SRI, potássio e sódio.
- Fluxogramas interativos: PCR com cronômetro, sepse, SCA, AVC, anafilaxia, estado de mal, crise hipertensiva.
- 19 scores clínicos.
- Pediatria: ficha própria, PALS, SRI, convulsão, anafilaxia, respiratório, analgesia, ATB, hidratação, CAD.
- Perguntar ao Claude: modelos prontos e dados da ficha opcionais. Nada é enviado pelo app.

## Decisões tomadas
- Fazer com calma, mas completo.
- Doses conferidas em fontes confiáveis antes de entrar no app.

## Plano em andamento (inspirado nos prints do CalcMed, pasta "EmergencIA" do Drive)
- ✅ Fase 5: prescrições hospitalares completas + temas novos.
- Fase 6: gasometria com causas, eletrólitos (Na corrigido, Ca corrigido, Mg, bicarbonato, solução polarizante), conversores (mL/h ↔ mcg/kg/min, gotas, equivalência de corticoides, % → mg/mL), soluções personalizadas, dose de DOAC.
- Fase 7: modos guiados com etapas e histórico (CAD, sepse, PCR por ritmo inicial).
- Fase 8: ~35 scores novos + checklists de procedimentos (IOT, drenagem, toracocentese, paracentese, CVC, punção lombar).
- Fase 9: nova tela inicial (central de urgências, Adulto/Pediatria, favoritos) e separação por especialidade de scores, condutas e calculadoras.
- Não trazer: escala/finanças, perfil, módulo de ECG, IA interna.

## Ideias em aberto
- Juntar EmergêncIA, SmartClinicAI e NefroClinic num app só, com tela inicial para escolher.

## Como funciona o código
- `js/data/diagnosticos.js`: catálogo de diagnósticos.
- `js/data/condutas-a.js`, `condutas-b.js`, `condutas-c.js`: condutas.
- `js/data/presc-blocos.js` (blocos comuns), `prescricoes-1.js` e `prescricoes-2.js`: prescrições hospitalares. `js/presc.js`: aba Prescrição e Meus modelos.
- `js/data/fluxos.js` e `js/fluxo.js`: fluxogramas e o motor que os roda.
- `js/calcs/`: calculadoras e scores.
- `js/patient.js`: ficha do paciente.
- `js/search.js`: busca.
- `js/claude.js`: Perguntar ao Claude.
- `js/app.js`: telas.
- `sw.js`: offline. Aumentar `VERSAO` ao mudar arquivos.
