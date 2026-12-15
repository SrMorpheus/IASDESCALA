# Escala de Pregadores – IASD Remédios II

App para celular Android que monta a escala de pregadores do mês e gera o PDF para enviar à igreja.

## O que o app faz

- **Escalas:** escolhe o mês e os dias de culto (qualquer dia da semana) e gera a base do mês.
- **Períodos especiais:** evangelismo, semana de oração e outros eventos, com culto todos os dias de uma data até outra.
- **Calendários:** já vem com o Calendário Oficial 2027 da Missão Pará-Amapá e o calendário do Ministério da Mulher. Dá para importar outros calendários em PDF. O app lê as datas e mostra tudo para conferir antes de salvar.
- **Datas dos calendários na escala:** uma chave liga ou desliga. Ligada, programações como Quarta Kids, Mordomia e Quarta do Poder já entram em cada culto.
- **Horários:** cada dia de culto pode ter Manhã, Tarde e/ou Noite. Programações marcadas "(Tarde)", "(Manhã)" ou com hora, como "(20h)", vão para o culto daquele horário. O culto da noite fica normal, com seu pregador.
- **Calendário mudou:** abra o calendário salvo e toque em "Atualizar com PDF novo". O app mostra o que entrou, saiu ou mudou de data. As escalas afetadas mostram o aviso "O calendário mudou", e você escolhe, culto por culto, se usa a programação nova ou mantém a antiga.
- **Avisos no celular:** lembrete na véspera de cada culto (programação e pregador) e um resumo semanal das programações. Os horários e o dia ficam em Configurações.
- **Tipo de escala:** ao criar a escala você escolhe **Só pregadores** ou **Escala completa**. A completa inclui, nos cultos normais, recepção, sonoplastia, serviço de cânticos, diáconos (ofertas e dízimos) e louvor especial. No sábado de manhã ela inclui também Escola Sabatina, louvor especial da ES, plataforma e momento infantil. As funções podem ser mudadas em Configurações. O PDF da escala completa sai em páginas, com um cartão por culto, e dá para gerar também só a dos pregadores.
- **Agenda:** cultos das escalas e programações dos calendários em três visões: **Semana** (dia a dia), **Mês** (calendário com marcações; toque num dia para ver os detalhes) e **Ano** (os 12 meses, como o calendário oficial).
- **Quarta-feira:** na escala completa, a quarta tem também "Pedidos, agradecimentos e testemunhos" e "Oração pelos pedidos".
- **Enviar no grupo:** tela "Enviar escala" com o dia, a semana ou o mês, como imagem, PDF ou texto pronto para o WhatsApp, sempre com o nome da IASD Remédios II.
- **Avisar no privado:** cada pessoa recebe no WhatsApp só os cultos e as funções dela. Com telefone cadastrado, o WhatsApp abre direto na conversa.
- **Alertas para enviar:** antes de cada culto (na véspera ou no dia, no horário escolhido) e uma vez por semana, um aviso no celular lembra de enviar a escala. Tocar no aviso abre a tela de envio já no dia ou na semana certos.
- **Conflitos:** a escala avisa quando a mesma pessoa está em duas funções no mesmo culto ou prega em dois cultos seguidos.
- **Copiar do mês anterior:** ao criar a escala, dá para repetir a equipe e/ou os pregadores do mesmo culto do mês anterior.
- **Observação em cada culto:** sai na escala, no PDF e no texto.
- **Cópia de segurança:** lembrete no dia 1º de cada mês e aviso na tela inicial quando a última cópia tem mais de 30 dias.
- **Evangelismo na escala já feita:** na escala (mesmo em rascunho) dá para adicionar ou tirar um período especial. Os cultos do período são à noite e, se você marcar, ficam no lugar do culto normal da noite (quarta, domingo…). Quem já estava escalado passa para o evangelismo, e ao tirar o período os cultos normais voltam.
- **Gerenciar escalas:** cada escala é Rascunho ou Concluída, com filtro, separação por ano, data da última edição e do último envio, e a opção de duplicar para outro mês. Tudo é salvo sozinho a cada mudança.
- **Pessoas e ministérios:** cadastro de quem ajuda (pessoa ou ministério/grupo), com as funções que cada um pode fazer: pregador, recepção, sonoplastia, diáconos, louvor especial etc. Na hora de montar a escala, cada função mostra os nomes cadastrados para tocar, e dá para escolher um ou mais. Nomes novos digitados entram no cadastro sozinhos. O preenchimento automático usa só os pregadores cadastrados.
- **PDF e imagem:** três formatos (Folha A4, Quadrado, Story) e três modelos (Roxo oficial, Claro, Vinho MM), com as logos. O botão "Enviar PDF para a igreja" abre o compartilhamento do celular, com WhatsApp e outros apps.
- **Cópia de segurança:** em Configurações (engrenagem no Início). Tudo fica salvo só no celular, então faça uma cópia de vez em quando.

## Como gerar o APK pelo GitHub (sem computador)

1. Crie uma conta grátis em github.com.
2. Crie um repositório (pode ser privado) e envie todos os arquivos desta pasta para ele.
3. No repositório, abra a aba **Actions**. O processo **Gerar APK** começa sozinho a cada envio e leva uns 5 a 10 minutos.
4. Quando ficar verde, abra **Releases**, na página inicial do repositório, e baixe **EscalaPregadores.apk** no celular.
5. Toque no arquivo para instalar. O Android vai pedir para permitir a instalação de "fontes desconhecidas" para o navegador ou o gerenciador de arquivos. Pode permitir.

Toda alteração enviada ao GitHub gera uma versão nova em Releases. A nova versão instala por cima da antiga sem apagar os dados, porque o app usa sempre a mesma assinatura (pasta `keystore/`).

## Como testar sem instalar

Abra `www/index.html` num navegador (Chrome). Funciona igual, mas os dados ficam salvos naquele navegador.

## Estrutura

```
www/                 o app (HTML, CSS e JavaScript puro, sem etapa de build)
  index.html
  css/app.css        visual das telas
  js/data.js         dados iniciais: calendários 2027, pregadores, escala de janeiro
  js/app.js          telas e regras (gerar escala, preencher, salvar)
  js/render.js       desenho da escala (PDF e imagem)
  js/pdfimport.js    leitura de calendários em PDF
  vendor/            jsPDF e pdf.js
  fonts/, img/       fontes Montserrat e Inter, logos e ícone
assets/icon-only.png ícone usado para gerar os ícones do Android
capacitor.config.json
.github/workflows/gerar-apk.yml   monta o APK no GitHub
keystore/debug.keystore           assinatura fixa das versões
```

## Gerar o APK num computador (opcional)

Precisa de Node 20, JDK 17 e Android SDK (ou Android Studio).

```
npm install
npx cap add android
npx cap sync android
cd android && ./gradlew assembleDebug
```

O APK sai em `android/app/build/outputs/apk/debug/app-debug.apk`.
