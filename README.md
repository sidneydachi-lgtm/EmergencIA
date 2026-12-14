# EmergêncIA

App pessoal de apoio ao plantão de emergência: condutas, prescrições com doses calculadas pelo peso, fluxogramas e calculadoras. Funciona offline e pode ser instalado no celular (PWA).

## Recursos (Fase 1)
- Busca por diagnóstico, sigla ou sinônimo (ex.: "CAD", "cetoacidose", "EAP", "edema pulmão"), sem distinguir acentos e tolerando erros de digitação
- Termos de busca pessoais por diagnóstico
- Ficha do paciente (peso, idade, sexo, altura, creatinina, gestante, alergias) com ClCr, peso ideal e IMC
- Condutas completas: Cetoacidose diabética e Edema agudo de pulmão
- 50+ diagnósticos já catalogados para as próximas fases
- Favoritos, recentes e cópia da prescrição

## Recursos (Fase 2)
- Infusão contínua (BIC): 13 drogas (vasoativas, vasodilatadores, sedação/analgesia, insulina), dose ↔ mL/h, diluição editável, tabela rápida e alerta de dose alta
- Sequência rápida de intubação: doses e volumes por peso (peso ideal no obeso), TOT e ventilação protetora
- Reposição de potássio: VO x IV, periférico x central, limites de velocidade, magnésio
- Distúrbios do sódio: Adrogué-Madias, NaCl 3% (bolus e infusão), déficit de água livre, limites de correção
- Calculadoras aparecem na busca (ex.: "nora", "precedex", "SRI", "sódio baixo")

## Recursos (Fase 3)
- Fluxogramas interativos (toque nas respostas; histórico clicável para voltar a qualquer passo), com doses calculadas pelo peso:
  - PCR (ACLS) com cronômetro de ciclos de 2 min, tempo desde a adrenalina, registro de eventos copiável
  - Sepse e choque séptico (pacote da 1ª hora, ATB por foco, vasopressores)
  - SCA (IAMCSST: angioplastia x fibrinólise com tenecteplase/alteplase por peso e idade; sem supra: estratificação)
  - AVC (hemorragia, trombólise IV, trombectomia, medidas gerais)
  - Anafilaxia (adrenalina IM por peso, refratária, alta)
  - Crise convulsiva / estado de mal (BZD, fenitoína/levetiracetam/valproato, refratário)
  - Crise hipertensiva (urgência x emergência; dissecção, EAP, SCA, AVC, eclâmpsia, simpatomiméticos)

## Recursos (Fase 4A)
- 15 condutas completas: hipercalemia, hipoglicemia, EHH, asma, DPOC, TEP (com D-dímero ajustado à idade), FA, taquiarritmias, bradiarritmias, HDA, choque, PAC (com CURB-65), intoxicação por BZD/opioide, agitação psicomotora, abstinência alcoólica

## Recursos (Fase 4B)
- Todas as 52 condutas completas. Novas: AVC hemorrágico, HSA, cefaleia, vertigem (HINTS), rebaixamento de consciência (Glasgow), meningite, dissecção de aorta, tamponamento, pneumotórax, cardioversão, crise adrenal, crise tireotóxica/coma mixedematoso, hipocalemia, hiponatremia, hipernatremia, cálcio e magnésio (cálcio corrigido), LRA (KDIGO), HDB, pancreatite, encefalopatia hepática, ITU, neutropenia febril, angioedema, intoxicações (toxíndromes e antídotos), paracetamol (NAC), organofosforado/carbamato, SRI e sedação

## Recursos (Fase 5): prescrição hospitalar
- Aba **Conduta | Prescrição** em 56 condutas (todas, exceto SRI e cardioversão, que são procedimentos)
- Prescrição completa no padrão de internação: dieta, acesso, hidratação, medicações com dose e vazão calculadas pela ficha (mL/h), profilaxia de TEV ajustada ao ClCr, glicemia capilar com escala, sinais vitais com critérios para comunicar o plantonista, exames, cuidados e fisioterapia
- Checa alergia a dipirona na ficha; ajusta enoxaparina, oseltamivir e outros ao ClCr
- Editar, remover e acrescentar itens; copiar um item ou a prescrição inteira (com cabeçalho do paciente)
- **Meus modelos**: salve sua versão de uma prescrição; ela abre no lugar do padrão até você restaurar (tela `#/modelos`)
- 6 temas novos: leptospirose, gastroenterite aguda, obstrução intestinal, PBE, síndrome gripal/SRAG, TVP

## Fase 6: calculadoras
- Gasometria: distúrbio primário, compensação (Winter etc.), ânion gap corrigido, delta/delta, gap osmolar, P/F, gradiente A-a e causas (GOLDMARK)
- Na corrigido pela glicemia, cálcio corrigido + reposição, magnésio, bicarbonato, solução polarizante
- Conversor de infusão (mL/h ↔ mcg/kg/min, mcg/min, mg/h, UI/h) com diluições prontas e **minhas soluções** salvas
- Gotejamento, porcentagem → mg/mL, equivalência de corticoides, dose de DOAC por indicação e ClCr

## Fase 7: modos guiados
- CAD e sepse em etapas, com checklist e horário de cada item, registro de controle com recomendação automática, histórico e resumo copiável; atendimento fica salvo até encerrar
- Modo PCR: escolha do ritmo inicial, cronômetro, "próxima ação" pelo número de choques/adrenalinas, 5H/5T

## Fase 8: scores e procedimentos
- 35 scores novos (54 no total), separados por especialidade
- Checklists de IOT, drenagem torácica, toracocentese, paracentese, CVC guiado por USG e punção lombar, com descrição para o prontuário

## Fase 9: nova tela inicial
- Adulto/Pediatria, central de urgências, abas Conteúdo e Meu plantão, especialidades recolhíveis (condutas, scores, calculadoras e procedimentos), lista ou grade, estrela de favorito em qualquer card, barra inferior

## Antibióticos (v1.1)
- 48 drogas (penicilinas, cefalosporinas, carbapenêmicos, anti-MRSA, aminoglicosídeos, quinolonas, macrolídeos, antifúngicos, antivirais e outros), com nome comercial, apresentação, dose habitual, **dose ajustada automaticamente pelo ClCr da ficha**, hemodiálise, diluição/infusão, espectro e cuidados; doses por kg calculadas pelo peso
- Antibioticoterapia empírica **por foco** (14 síndromes)
- Novos temas: cólica renal, crise álgica falciforme, chikungunya, dengue grupo C/D (MS 2024), diverticulite, dor torácica em investigação, hiperglicemia intra-hospitalar (basal-bolus)
- 30 scores novos (84 no total) e ferramentas: push-dose de adrenalina, antiarrítmicos, anticoagulantes parenterais (heparina com nomograma de Raschke, enoxaparina, fondaparinux, reversão)

## Scores clínicos
- 19 scores originais: HEART, Wells TEP, PERC, Wells TVP, CHA₂DS₂-VA, HAS-BLED, NIHSS, qSOFA, NEWS2, Glasgow-Blatchford, BISAP, MASCC, CURB-65, Alvarado, ABCD², Child-Pugh, MELD-Na, CIWA-Ar, regra canadense de TC no TCE
- Atalhos nas condutas relacionadas e na busca

## Pediatria
- Ficha pediátrica própria (idade em meses/anos, peso real ou estimado pela APLS)
- Sinais vitais de referência, volumes, Holliday-Segar, via aérea (TOT, lâmina, máscara laríngea)
- PCR/arritmias (PALS), SRI, convulsão/estado de mal, anafilaxia, asma/crupe/bronquiolite, analgesia e antitérmicos (gotas pelas apresentações usuais), antibióticos comuns, planos A/B/C do Ministério da Saúde, CAD pediátrica

## Perguntar ao Claude
- Botão na tela inicial, em cada conduta, em cada calculadora e na busca sem resultado
- Modelos prontos (conduta e prescrição, caso, conferir dose, exame, gasometria, internar ou alta)
- Inclui opcionalmente os dados da ficha (idade, sexo, peso, creatinina, ClCr, gestante, alergias) e abre o Claude com a pergunta pronta; imagem pelo menu de compartilhar
- Nada é enviado por este app (sem API); não incluir dados que identifiquem o paciente

## Estrutura
- `js/data/diagnosticos.js` — conteúdo clínico (cada dose com fonte)
- `js/search.js` — busca
- `js/patient.js` — ficha do paciente e cálculos de dose
- `js/calcs/` — calculadoras
- `js/data/condutas-*.js` — condutas por bloco
- `js/data/fluxos.js` e `js/fluxo.js` — fluxogramas e motor
- `js/app.js` — telas

> Ferramenta de apoio. Confira doses, diluições e contraindicações antes de prescrever.
