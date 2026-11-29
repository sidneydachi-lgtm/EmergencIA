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

## Estrutura
- `js/data/diagnosticos.js` — conteúdo clínico (cada dose com fonte)
- `js/search.js` — busca
- `js/patient.js` — ficha do paciente e cálculos de dose
- `js/calcs/` — calculadoras
- `js/app.js` — telas

> Ferramenta de apoio. Confira doses, diluições e contraindicações antes de prescrever.
