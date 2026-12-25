<div align="center">

<img src="docs/logo.png" alt="Empregos Yoyota" width="120">

# Empregos Yoyota

**As vagas de emprego de Angola, no seu telemóvel.**

![Versão](https://img.shields.io/badge/vers%C3%A3o-1.2.0-FF6B00)
![Expo](https://img.shields.io/badge/Expo-SDK%2054-000020?logo=expo)
![React Native](https://img.shields.io/badge/React%20Native-0.81-20232A?logo=react)
![Plataforma](https://img.shields.io/badge/plataforma-Android-3DDC84?logo=android&logoColor=white)

[Site](https://ao.empregosyoyota.net) · [Funcionalidades](#funcionalidades) · [Começar](#começar) · [Publicar](#publicar-uma-versão)

</div>

---

A Empregos Yoyota reúne oportunidades de emprego em Angola desde 2018. Este é o
código do aplicativo móvel: mostra as vagas publicadas no site, ajuda a encontrar
as que interessam e abre a candidatura pelo meio certo.

## Telas

| Vagas | Detalhes | Para si |
|:---:|:---:|:---:|
| <img src="docs/screenshots/vagas.png" width="230" alt="Lista de vagas com pesquisa e categorias"> | <img src="docs/screenshots/detalhes.png" width="230" alt="Detalhes de uma vaga"> | <img src="docs/screenshots/para-si.png" width="230" alt="Vagas das categorias favoritas"> |
| **Categorias favoritas** | **Guardadas** | **Abertura** |
| <img src="docs/screenshots/categorias.png" width="230" alt="Escolha de categorias e lembrete"> | <img src="docs/screenshots/guardadas.png" width="230" alt="Vagas guardadas"> | <img src="docs/screenshots/abertura.png" width="230" alt="Ecrã de abertura"> |

## Funcionalidades

- **Pesquisa** por cargo, empresa, localização e categoria, sem depender de
  acentos nem da ordem das palavras.
- **Para si:** uma aba só com as vagas das categorias favoritas, com as novas
  assinaladas.
- **Lembrete de 2 em 2 dias**, às 9h, para ver as vagas mais recentes.
- **Vagas guardadas**, disponíveis também sem internet.
- **Candidatura direta** por email, WhatsApp, telefone ou link.
- **Pensado para internet fraca:** mostra as últimas vagas carregadas e permite
  tentar de novo.
- **Sem conta:** as preferências ficam apenas no telemóvel.

## Tecnologias

| Área | Escolha |
|---|---|
| Base | [Expo](https://expo.dev) SDK 54, React Native 0.81, React 19 |
| Navegação | React Navigation 7 (abas e pilha) |
| Dados | Axios e AsyncStorage |
| Animações | Reanimated 4 e React Native SVG |
| Notificações | `expo-notifications` (lembretes) e Firebase Cloud Messaging (mensagens) |
| Builds e atualizações | EAS Build e `expo-updates` |

## Começar

Precisa de [Node.js](https://nodejs.org) 20.19.4 ou superior e de Git.

```bash
git clone https://github.com/jorgeedvaldo/empregos-yoyota.git
cd empregos-yoyota
npm install
npm start
```

| Comando | O que faz |
|---|---|
| `npm start` | Abre o servidor de desenvolvimento |
| `npm run android` | Abre no Android (emulador ou telemóvel ligado) |
| `npm run web` | Abre no navegador |
| `npm test` | Corre os testes |

Para testar no telemóvel tudo o que é nativo, como as notificações, o ícone e o
ecrã de abertura, use uma build `preview`. A versão web não tem notificações.

## Estrutura

```text
App.js                  Ponto de entrada: contextos, navegação e abertura
src/
├── api/                Pedidos à API de vagas
├── components/         Cartão de vaga, cabeçalho, botão de guardar, abertura…
├── constants/          Cores, medidas, categorias e contornos do logótipo
├── context/            Vagas guardadas e preferências
├── hooks/              useJobs (listar e pesquisar) e estado persistente
├── navigation/         Abas, pilha e toque nas notificações
├── screens/            Vagas, Para si, Guardadas, Categorias, Detalhes, Sobre
├── services/           Notificações: lembretes e mensagens
└── utils/              Contactos, texto, datas e armazenamento
tests/                  Testes das funções de src/utils
```

## Como funciona

### Pesquisa

As vagas vêm de `GET https://ao.empregosyoyota.net/api/jobs?page=N`, 50 por página.
O `useJobs` envia os filtros `search`, `location` e `category[]` e adapta-se à
resposta:

- **Com `data.filters` na resposta**, o servidor filtrou e o app mostra o resultado.
- **Sem `data.filters`**, o app percorre as páginas da mais recente para a mais
  antiga. Para ao juntar 10 resultados ou após 10 páginas, e a pessoa decide se
  quer ir mais atrás.

A API aceita 60 pedidos por minuto, por isso esse limite de páginas não deve subir
muito.

### Categorias

Os nomes em `src/constants/categories.js` têm de ser **iguais aos do servidor**,
mesmo quando têm erros. O texto corrigido para mostrar fica em `getCategoryLabel`,
em `src/utils/job.js`.

### Notificações

**Lembretes:** são agendados no telemóvel, sem servidor nem Firebase. O app marca 15 lembretes
(cerca de um mês) e renova a série cada vez que abre. O lembrete é um convite para
ver as vagas: não verifica antes se há novas.

**Mensagens:** são escritas na consola do Firebase, em *Messaging*, e chegam a quem
autorizou as notificações. Para que o toque abra a aba "Para si", junte à mensagem o
dado personalizado `screen` com o valor `ForYou`.

## Publicar uma versão

As builds são feitas no [Expo](https://expo.dev), a partir deste repositório ou
pelo terminal:

| Perfil | Para quê | Comando |
|---|---|---|
| `preview` | APK para testar no telemóvel | `npx eas-cli@latest build -p android --profile preview` |
| `production` | AAB para a Google Play | `npx eas-cli@latest build -p android --profile production` |

1. Atualize `version` em `app.json` e em `package.json`.
2. Corra `npm test` e experimente uma build `preview`.
3. Crie a build `production` e carregue o AAB na Play Console.

O **código de versão** é gerido pelo EAS e aumenta sozinho em cada build
`production`. Para o acertar com o último publicado na Play Console:

```bash
npx eas-cli@latest build:version:set -p android
```

### Atualizações sem passar pela loja

Alterações só de JavaScript ou imagens podem ser enviadas a quem já tem a mesma
`version` instalada:

```bash
npx eas-cli@latest update --channel production --message "O que mudou"
```

Novas bibliotecas nativas, ícone, permissões ou ecrã de abertura exigem uma build
nova e uma nova `version`.

## Equipa

- **Edivaldo Jorge**, CEO e fundador · [GitHub](https://github.com/jorgeedvaldo) · [LinkedIn](https://www.linkedin.com/in/jorgeedvaldo)
- **Gelson Somano**, gestor de conteúdos · [LinkedIn](https://www.linkedin.com/in/gelson-somano-44a130293/)

---

<div align="center">

© Empregos Yoyota. Todos os direitos reservados.

</div>
