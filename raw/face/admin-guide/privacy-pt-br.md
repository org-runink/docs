---
type: Policy
title: "Política de privacidade do app FACE (PT-BR)"
description: "Política de privacidade do app FACE para Android: o que é coletado, o que não é, quem recebe os dados, por quanto tempo são mantidos e como excluir sua conta."
tags: [face, privacy, legal]
okf_version: "0.3"
updated: "2026-12-06"
x-runink-product: face
x-runink-guide: admin-guide
x-runink-group: "Privacy & Legal"
x-runink-order: 98
resource: "https://docs.runink.org/face/admin-guide/privacy-pt-br/"
---

[English](/face/admin-guide/privacy-policy) · [Français](/face/admin-guide/privacy-fr-ca) · [Español](/face/admin-guide/privacy-es) · **Português**

*Última atualização: 6 de dezembro de 2026*

Esta política cobre o app Android **FACE** (a ser distribuído pelo Google Play; ainda não publicado) da **Technologies
Runink Inc.** (ID do aplicativo `org.runink.face`) e a implantação do FACE à
qual ele se conecta, `face.runink.org`. O FACE é um console corporativo para
equipes de logística e atendimento de pedidos. A
[política de privacidade da Runink](https://runink.org/privacy) cobre a conta da
sua organização, o faturamento e os dados operacionais que o FACE processa para
ela. Esta página cobre o que o app acrescenta.

## Quem pode usar o FACE

O FACE não tem cadastro público. Um administrador da sua organização adiciona o
seu e-mail à instância do FACE. O login com Google só funciona para os endereços
dessa lista, e só quando o Google informa que o endereço é verificado. No seu
primeiro login, o FACE cria uma conta para você com o papel escolhido pelo
administrador.

## O que o FACE coleta

### Sua conta

- **Seu e-mail.** Com o login do Google, o app pede ao Google `openid`, `email` e
`profile`, e envia ao FACE apenas o token de identidade assinado pelo Google.
Nunca vemos a sua senha do Google.
- **O registro da sua conta** guarda um identificador interno, o seu e-mail, um
hash de senha, o seu segredo de dois fatores se você configurou um, o seu papel
e a data de criação da conta. **Não guarda o seu nome.**
- **A sua sessão** dura 12 horas. Ao sair, ela é encerrada primeiro no servidor,
e depois o token é apagado do celular.
- **Os logs do servidor** registram os logins, incluindo o e-mail que entrou ou
foi recusado.

### Perguntas e arquivos

- **As perguntas** que você digita ou fala em Perguntar são guardadas com a sua
execução, para que o histórico possa mostrá-las.
- **Os arquivos anexados** são enviados como estão, com os seus metadados (por
exemplo, as coordenadas GPS de uma foto tirada por outro app de câmera). O
FACE lê cada arquivo na memória e guarda **o texto lido**, até 64 KB por
arquivo, e não o arquivo em si.
- **As plantas do local** são a exceção: uma planta enviada é guardada como o
arquivo original.

### Câmera

A câmera é usada em uma única tela, e só enquanto ela está aberta.

- **Detecção ao vivo.** Enquanto a tela está aberta, imagens são enviadas para a
implantação do FACE para desenhar caixas e rótulos sobre a prévia. Essas
imagens não são guardadas.
- **Avaliar.** Uma foto só é enviada para análise quando você toca em Avaliar. O
FACE guarda o **resultado** (o que reconheceu, o material e o estado), e não a
foto.
- **Imagens de evidência.** O operador de uma instância pode escolher guardar uma
cópia anotada de uma foto avaliada. Isso fica **desligado a menos que o
operador ligue**. Quando ligado, uma cópia só é guardada se a avaliação
encontrou um objeto para inspecionar, e é exibida por no máximo 30 dias. O
armazenamento do FACE não consegue apagar o que escreveu, então o arquivo
criptografado fica até o operador fazê-lo expirar.
- **Os vídeos** são gravados em um arquivo temporário para extrair imagens, e
esse arquivo é apagado no fim. O FACE guarda o texto lido do vídeo.
- **Pessoas.** O FACE não identifica, rastreia nem cria perfis de pessoas. Nenhum
recorte de uma pessoa é guardado. Quando você toca em Avaliar, a foto inteira
é analisada, então uma pessoa que esteja nela pode ser vista pelo modelo. Uma imagem de evidência
guardada não é desfocada e pode mostrar alguém que estava passando.

### Microfone e voz

O microfone só é usado quando você toca em um botão de microfone. Não há escuta
em segundo plano nem palavra de ativação.

- **Barra de comandos e Fetch Center.** A sua voz vai para a implantação do
FACE, onde o modelo de voz do FACE a transforma em texto. O áudio não é
guardado. O registro de voz guarda tamanhos, nunca palavras. O texto vira a
sua pergunta.
- **Painel do assistente.** Este microfone usa o **reconhecedor de voz do próprio
celular**. A barra de comandos também o usa quando o serviço de voz do FACE não
responde. Nesse caso, a sua voz vai para esse reconhecedor (na maioria dos
celulares Android, o do Google, sob os termos do Google), e só o texto chega ao
FACE.
- **As respostas faladas** são produzidas pela voz do FACE e ficam em cache na
implantação, sem criptografia e sem prazo de expiração. Quando a voz do FACE
não responde, o mecanismo de conversão de texto em voz do celular lê a
resposta.

### No seu celular

- O seu **token de sessão** fica no armazenamento seguro do Android, apoiado pelo
Keystore, e é apagado quando você sai.
- Um **cache local** de execuções recentes e alterações pendentes fica no
armazenamento privado do app, sem criptografia. Sair da conta o apaga (só a
configuração de idioma é mantida). Ele fica fora do backup do Android e da
transferência entre aparelhos.

## O que o FACE não coleta

- **Nenhuma localização.** O app não pede permissão de localização. O mapa
mostra os ativos da sua organização a partir dos dados dela, e o próprio FACE
fornece o mapa.
- **Nenhum SDK de publicidade, análise ou relatório de falhas.**
- **Nenhum contato, agenda, SMS, registro de chamadas ou galeria de fotos.** Os
arquivos só chegam ao FACE quando você os escolhe.
- **Nenhuma compra** dentro do app baixado do Google Play.

As permissões Android do app são: câmera, microfone, configurações de áudio e
conexão Bluetooth (ambas só para um fone Bluetooth), internet e estado da rede.
O acesso ao Bluetooth é pedido somente quando você ativa o modo viva-voz, e o FACE não lê, não guarda e não envia nada sobre o fone.

## Quem recebe os seus dados

O app conversa com um único servidor: a implantação do FACE da sua organização,
operada pela Runink. Os modelos de linguagem, visão e voz do FACE rodam em
máquinas operadas pela Runink, ou nas da sua organização quando o plano dela
prevê isso. **Nenhum provedor externo de IA recebe as suas fotos, a sua voz ou as
suas perguntas.**

O app também contata:

- **o Google**, para o login pelos serviços do Google Play, só se você escolher
o login com Google;
- **o reconhecedor de voz e o mecanismo de texto em voz do seu celular**, nos
casos descritos acima;
- **um app de mapas do seu celular**, só quando você escolhe abrir um destino
nele.

Para a sua organização, a implantação também pode enviar consultas a buscadores
públicos da web durante uma análise, e enviar um resultado que você escolher
compartilhar por SMS ou chamada de voz pelo provedor de mensagens da
sua organização, depois que você vê uma prévia e confirma. Não vendemos os seus
dados nem os compartilhamos para publicidade.

## Segurança

- **Em trânsito:** o app se conecta por TLS. Cada requisição depois do login leva
o seu token de sessão e é verificada em relação à sua organização, então os
registros de uma organização nunca são entregues a outra.
- **Em repouso:** contas, sessões, credenciais de conexão e as tabelas do
aplicativo FACE são criptografadas (criptografia de envelope AES-GCM). Duas
exceções: o cache de respostas faladas não é criptografado, e os nomes de
arquivo do armazenamento também não.

## Por quanto tempo guardamos

- Sessões: 12 horas, ou até você sair.
- Imagens da câmera ao vivo e áudio de voz: não são guardados.
- Resultados de avaliação, perguntas e texto de anexos: sem expiração automática
por enquanto.
- Imagens de evidência: não são guardadas, a menos que o operador as ligue;
nesse caso, são exibidas por no máximo 30 dias.
- O registro da sua conta: até você excluí-lo no app ou o seu administrador
removê-lo.

## Excluir a sua conta

No app, abra **Configurações › Conta › Seus dados › Excluir minha conta**. A caixa de diálogo
diz o que é excluído e o que a sua organização mantém; digite o e-mail com que
você entra e escolha **Excluir minha conta definitivamente**. O servidor exclui
o registro da sua conta, encerra todas as suas sessões e exclui os
acompanhamentos, as entradas do criador de cenários e as conexões de e-mail não
concluídas que são suas; só então o app encerra a sua sessão e limpa este
aparelho. Se você for o único administrador da sua organização, ele recusa, e se
o servidor não puder ser alcançado, a sua conta não é excluída. Os registros que
a sua organização mantém mostram um código fixo (`former-member-…`) no seu
lugar. A [página de exclusão de conta](https://runink.org/account-deletion/)
descreve o mesmo caminho e, se você não puder mais abrir o app, o pedido por
e-mail para **contact@runink.org** com o assunto "Delete my FACE account",
enviado do endereço com que você entra.

O administrador da sua organização também pode remover você, o que exclui o
registro da sua conta e encerra as suas sessões. Os dados que pertencem à sua
organização (execuções, decisões, resultados de avaliação) são excluídos a
pedido da sua organização.

Para saber o que está guardado sobre você, ou para corrigir ou exportar, escreva
para **contact@runink.org**.

## Crianças

O FACE é um console corporativo. Não é direcionado a crianças.

## Este site

Esta página está em docs.runink.org. Esse site só usa o Google Analytics se você
aceitar o aviso de cookies. O app não usa.

## Alterações

Quando o funcionamento do FACE mudar, atualizaremos esta página e a data no
topo.

## Contato

Technologies Runink Inc., 4338 Av Papineau, Bureau 4, Montréal (Québec) H2H 1T4,
Canadá. E-mail: **contact@runink.org**.
