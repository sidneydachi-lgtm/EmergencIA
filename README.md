# EmergêncIA

App pessoal de apoio ao plantão de emergência: condutas, prescrições com doses calculadas pelo peso, fluxogramas e calculadoras. Funciona offline e pode ser instalado no celular (PWA).

## Recursos (Fase 1)
- Busca por diagnóstico, sigla ou sinônimo (ex.: "CAD", "cetoacidose", "EAP", "edema pulmão"), sem distinguir acentos e tolerando erros de digitação
- Termos de busca pessoais por diagnóstico
- Ficha do paciente (peso, idade, sexo, altura, creatinina, gestante, alergias) com ClCr, peso ideal e IMC
- Condutas completas: Cetoacidose diabética e Edema agudo de pulmão
- 50+ diagnósticos já catalogados para as próximas fases
- Favoritos, recentes e cópia da prescrição

## Estrutura
- `js/data/diagnosticos.js` — conteúdo clínico (cada dose com fonte)
- `js/search.js` — busca
- `js/patient.js` — ficha do paciente e cálculos de dose
- `js/app.js` — telas

> Ferramenta de apoio. Confira doses, diluições e contraindicações antes de prescrever.
