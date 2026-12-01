# 🛒 Zero Frame

**Uma loja, a mesma conta no computador e no celular.**

O Zero Frame é um projeto acadêmico de uma loja de roupas e acessórios streetwear. Este repositório reúne o **site** para computador, o **aplicativo** para Android e iPhone e a **API** que conecta os dois ao banco de dados.

Você entra na sua conta pelo computador, coloca um produto no carrinho e salva um endereço. Depois, abre o aplicativo com a mesma conta e encontra tudo lá. O mesmo vale para pedidos, favoritos e avaliações.

A continuação para o quarto semestre reaproveita o site e a API em C# do terceiro semestre e integra as telas do aplicativo feitas com React Native e Expo.

## 📑 Sumário

- [Como o projeto funciona](#-como-o-projeto-funciona)
- [O que dá para fazer](#-o-que-dá-para-fazer)
- [Tecnologias](#️-tecnologias)
- [O que precisa instalar](#-o-que-precisa-instalar)
- [Passo 1: iniciar a API](#-passo-1-iniciar-a-api)
- [Passo 2: abrir o site](#-passo-2-abrir-o-site)
- [Passo 3: abrir o aplicativo no celular](#-passo-3-abrir-o-aplicativo-no-celular)
- [Passo 4: conferir se os dados estão compartilhados](#-passo-4-conferir-se-os-dados-estão-compartilhados)
- [Acesso de administrador](#-acesso-de-administrador)
- [Testes automáticos](#-testes-automáticos)
- [Se algo não funcionar](#-se-algo-não-funcionar)
- [Estrutura do repositório](#-estrutura-do-repositório)
- [Banco de dados: estoque e procedures](#️-banco-de-dados-estoque-e-procedures)
- [Limitações conhecidas](#-limitações-conhecidas)
- [Documentação complementar](#-documentação-complementar)

## 📌 Como o projeto funciona

O site e o aplicativo são duas formas de acessar a mesma loja. A API recebe as ações do usuário e consulta ou salva as informações no SQL Server.

```mermaid
flowchart LR
    Site["🌐 Site<br/>(navegador do computador)"] --> API
    App["📱 Aplicativo<br/>(Expo Go no celular)"] --> API
    API["⚙️ API em C#<br/>ASP.NET Core 10"] --> Banco[("🗄️ SQL Server")]
```

- A **API** também entrega o site: com ela rodando, o site abre em `http://localhost:5140/desktop/index.html`.
- O **aplicativo** acessa a API pela rede local, usando o IP do computador.
- **Os dados ficam no banco**, mesmo depois de sair da conta ou fechar a tela. Para ver alterações feitas no outro dispositivo, reabra a tela ou atualize a página.

> Cada instalação tem seu próprio banco. Para compartilhar os dados, site e aplicativo precisam acessar a mesma API. Baixar o repositório não copia as contas de quem desenvolveu o projeto.

## ✨ O que dá para fazer

| Recurso | Site | App |
| --- | :---: | :---: |
| Criar conta, entrar, editar dados e alterar senha | ✅ | ✅ |
| Navegar pelo catálogo, buscar e filtrar produtos | ✅ | ✅ |
| Ver tamanhos, cores, preço e estoque de cada produto | ✅ | ✅ |
| Carrinho com quantidade e seleção dos itens a comprar | ✅ | ✅ |
| Salvar endereços de entrega | ✅ | ✅ |
| Favoritar produtos | ✅ | ✅ |
| Finalizar compra e acompanhar o pedido numa linha do tempo | ✅ | ✅ |
| Avaliar produtos (nota em estrelas e comentário) e ver as avaliações | ✅ | ✅ |
| Carrossel de categorias (no app, também deslizando o dedo) | ✅ | ✅ |
| Página "Sobre", com Missão, Valores e fundadores | ✅ | ✅ |
| Enviar mensagem para o suporte | ✅ | ✅ |
| Tema claro e escuro | ✅ | ✅ |
| Tradutor de Libras (VLibras) | ✅ | ✅ |
| Painel de administração (pedidos, produtos, categorias, clientes) | ✅ | — |

As telas seguem o design do Figma da equipe, nos temas claro e escuro.

## 🛠️ Tecnologias

| Parte | Tecnologia | Função |
| --- | --- | --- |
| Site | HTML, CSS e JavaScript | Telas acessadas pelo navegador do computador |
| Aplicativo | React Native, Expo (SDK 58) e TypeScript | Telas acessadas pelo Expo Go no celular |
| API | C# e ASP.NET Core 10 | Login, regras da loja e comunicação com o banco |
| Banco | SQL Server (LocalDB) e Entity Framework Core | Armazenamento e acesso aos dados |
| Documentação da API | Swagger | Consulta e teste das rotas |
| Autenticação | JWT | Identificação da conta nas chamadas à API |

O site e a API vieram do [projeto do terceiro semestre](https://github.com/Gu-souzza/sistema-academico-pim-3). A interface do aplicativo veio do [projeto mobile da equipe](https://github.com/murilokkj/zeroframe-mobile-interface). Nesta integração, as telas passaram a usar a API compartilhada, com ajustes no banco, nos serviços e na navegação. Veja os [créditos e as versões de origem](docs/origem.md).

## ✅ O que precisa instalar

| Programa | Para quê |
| --- | --- |
| **Windows** com **Visual Studio 2026** | Abrir e iniciar a API pelo botão Play |
| Carga de trabalho **"Desenvolvimento para ASP.NET e Web"** e **.NET SDK 10** | Compilar a API (selecione no Visual Studio Installer) |
| **SQL Server Express LocalDB** | Guardar os dados no computador (Visual Studio Installer → Componentes individuais) |
| **Node.js 24** com npm | Instalar e iniciar o aplicativo |
| **Expo Go** compatível com o SDK 58 | Abrir o aplicativo no Android ou iPhone |
| **Conta Expo** | Entrar no Expo pelo computador e pelo Expo Go |

Para testar no celular, o PC e o aparelho devem estar conectados ao **mesmo roteador**. O PC pode estar no cabo e o celular no Wi-Fi. O primeiro preparo também precisa de internet para baixar os pacotes.

## 💻 Passo 1: iniciar a API

**Primeira vez neste computador?** Siga antes o [guia de preparação do banco e da configuração local](docs/primeiro-acesso.md). Ele cria a configuração particular (conexão e chave JWT) e prepara o banco pelo perfil **Preparar banco**, sem precisar de PowerShell.

Se o projeto já está configurado:

1. Dê dois cliques em **`API/ZeroFrame.slnx`** para abrir no Visual Studio.
2. No **Gerenciador de Soluções**, clique com o botão direito em **ZeroFrame.API** e escolha **Definir como Projeto de Inicialização**.
3. Na lista ao lado do botão verde, escolha o perfil:
   - **https**: para usar só no computador;
   - **https-celular**: para usar no computador **e** no celular (libera a API na rede local).
4. Clique no **Play** ou pressione **F5**. Se o Visual Studio pedir para confiar no certificado HTTPS de desenvolvimento, confirme.
5. Aguarde o **Swagger** abrir no navegador e deixe a aplicação rodando.

<details>
<summary><b>Prefere o terminal em vez do Visual Studio?</b></summary>

Com o .NET SDK 10 instalado, na pasta do projeto:

```powershell
# Só na primeira vez: cria a configuração local (conexão + chave JWT aleatória)
powershell -ExecutionPolicy Bypass -File scripts\Configurar-Local.ps1

# Só na primeira vez (ou após atualizações do banco): prepara o banco
cd API\ZeroFrame.API
dotnet run --launch-profile "Preparar banco"

# Inicia a API (computador + celular)
dotnet run --launch-profile https-celular
```

</details>

Para conferir se a API e o banco estão funcionando, abra http://localhost:5140/api/health. A resposta deve ser `{"status":"ok","banco":"SQL Server"}`.

## 🌐 Passo 2: abrir o site

Com a API rodando, abra no navegador:

| Página | Endereço |
| --- | --- |
| **Site da loja** | http://localhost:5140/desktop/index.html |
| Swagger (rotas da API) | http://localhost:5140/swagger |
| Saúde da API e do banco | http://localhost:5140/api/health |

Os mesmos endereços também funcionam em HTTPS, na porta 7291 (por exemplo, `https://localhost:7291/desktop/index.html`), depois que o certificado de desenvolvimento for confiado.

**As contas não vêm prontas.** No site, abra o menu do usuário → **Entre na sua conta** → **Registre-se** para criar a sua.

> O site não está hospedado no GitHub. O GitHub guarda os arquivos; o endereço `localhost` só funciona enquanto a API estiver rodando na sua máquina.

## 📱 Passo 3: abrir o aplicativo no celular

### 3.1 Deixar a API acessível ao celular

1. Inicie a API com o perfil **https-celular** (Passo 1).
2. Descubra o **endereço IPv4** do computador em **Configurações → Rede e Internet → Ethernet ou Wi-Fi → Propriedades**. Exemplo: `192.168.0.23`.
3. Na pasta **`mobile`**, crie o arquivo **`.env.local`** com a linha abaixo, trocando `IP_DO_PC` pelo seu IPv4:

```dotenv
EXPO_PUBLIC_API_URL=http://IP_DO_PC:5140/api
```

O arquivo deve se chamar exatamente `.env.local` (sem `.txt` no final). Há um modelo em [`mobile/.env.example`](mobile/.env.example).

4. No navegador do **celular**, abra `http://IP_DO_PC:5140/api/health`. Se aparecer `status: ok`, o aparelho já alcança a API. Se não abrir, confira a rede e permita a API na **rede privada** do Firewall do Windows.

### 3.2 Iniciar o Expo e ler o QR code

Abra a pasta **`mobile`** no Explorador de Arquivos, clique na barra de endereço, digite **`cmd`** e pressione **Enter**. No Prompt de Comando:

```cmd
npm ci
```

```cmd
npx expo login
```

```cmd
npx expo start --lan --go
```

O primeiro comando só é necessário na primeira vez (instala os pacotes). **O QR code aparece na janela do CMD.**

- **iPhone:** abra a Câmera, leia o QR code e toque em **Abrir no Expo Go**.
- **Android:** abra o Expo Go e use a opção de escanear o QR code.

Dentro do Zero Frame, entre com o **mesmo e-mail e senha usados no site**. A conta Expo e a conta da loja são diferentes.

Deixe **a API e o Expo abertos** durante o teste. Se o IP do PC mudar, atualize o `.env.local` e reinicie o Expo. As orientações seguem a [documentação do Expo](https://docs.expo.dev/get-started/start-developing/).

> **Dica:** sem celular por perto, pressione **`w`** na janela do Expo para abrir o aplicativo no navegador do computador.

## 🔄 Passo 4: conferir se os dados estão compartilhados

1. No site, adicione um produto ao carrinho e salve um endereço.
2. No aplicativo, entre com a mesma conta e confira o carrinho e os endereços.
3. Adicione outro produto pelo celular e atualize a página do carrinho no computador.
4. Finalize uma compra e acompanhe o pedido nos dois (no site: **Meus Pedidos** → clique no pedido).
5. Avalie um produto num dispositivo e veja a avaliação no outro.
6. Saia da conta, entre novamente e confira que tudo continua salvo.

O roteiro completo está em [docs/testes.md](docs/testes.md).

## 🔑 Acesso de administrador

O painel de cadastro de produtos é usado **somente pelo computador**, no site. Uma conta com perfil **Administrador** que entra pelo site vai direto para o painel; no aplicativo, ela vê a loja normal, como qualquer cliente.

Para preparar a primeira conta, cadastre-a no site e execute o perfil **Definir administrador** pelo Visual Studio. Informe o e-mail da conta, reinicie a API e faça login novamente. Não há senha administrativa padrão.

<details>
<summary><b>Prefere o terminal em vez do Visual Studio?</b></summary>

Com a API parada, na pasta `API\ZeroFrame.API`:

```powershell
dotnet run --launch-profile "Definir administrador"
```

Digite o e-mail da conta quando for pedido. Depois, inicie a API normalmente e entre de novo na conta.

</details>

Depois do primeiro administrador, o botão **Criar Admin** do painel cadastra outros administradores.

[Veja o passo a passo e o que foi testado](docs/painel-administrativo.md).

## 🧪 Testes automáticos

Com a API rodando, na pasta raiz do projeto:

```bash
node --test tests/integracao.test.mjs tests/navegacao.test.mjs
```

- **integracao**: usa duas sessões da mesma conta (simulando site e app) para conferir conta, carrinho, endereços, favoritos e pedidos compartilhados, além do isolamento entre contas diferentes.
- **navegacao**: confere os links de login e a sessão no site.
- **historico-estoque**: roda só numa base de teste separada (variável `ZEROFRAME_TEST_DATABASE` com um banco `ZeroFrame_Rotinas_*`), para não mexer nos seus dados. Veja [database/README.md](database/README.md).

No aplicativo, a checagem de tipos e o lint rodam dentro da pasta `mobile`:

```bash
npm run typecheck
```

```bash
npm run lint
```

## 🩺 Se algo não funcionar

| Situação | O que fazer |
| --- | --- |
| "A chave JWT SecretKey não foi configurada" | Crie a configuração local conforme o [guia de primeiro acesso](docs/primeiro-acesso.md) (nome e pasta do arquivo, JSON válido e chave preenchida). |
| Erro de conexão com o SQL Server | Confira se o LocalDB está instalado e se a conexão aponta para `(localdb)\MSSQLLocalDB`. Rode o perfil **Preparar banco**. |
| "Uma política de Controle de Aplicativo bloqueou este arquivo" ao iniciar a API | O **Smart App Control** do Windows 11 está bloqueando as DLLs recém-compiladas. Ele fica em Segurança do Windows → Controle de aplicativos e do navegador. Leia o aviso antes de desativá-lo, porque em algumas versões do Windows ele não pode ser reativado sem reinstalar o sistema. |
| Site com "conexão recusada" | A API precisa estar rodando (perfil **https** ou **https-celular**). |
| Aviso de certificado em `https://localhost:7291` | Use `http://localhost:5140` ou confie no certificado de desenvolvimento pelo Visual Studio. |
| Swagger abre, mas o banco não responde | Abra `/api/health` e revise a preparação e a conexão do banco. |
| "DLL em uso" ao compilar | Encerre a execução anterior com **Shift + F5** e feche outras instâncias da API. |
| O app abre, mas não encontra a conta ou dá erro de conexão | Confira o IP em `mobile/.env.local`, se o celular está na mesma rede e se `http://IP_DO_PC:5140/api/health` abre no celular. Depois de mudar o `.env.local`, reinicie o Expo. |
| Carrossel de categorias do app não gira | É esperado com uma categoria só (o catálogo de demonstração tem apenas "Camisas"). Cadastre mais categorias pelo painel de administração. |

## 📂 Estrutura do repositório

```text
.
├── API/            API em C# (solução ZeroFrame.slnx)
│   ├── ZeroFrame.API/          Rotas, Program.cs e perfis de execução
│   ├── ZeroFrame.Application/  Serviços e DTOs (regras da loja)
│   ├── ZeroFrame.domain/       Entidades e enums
│   ├── ZeroFrame.Infra.Data/   Entity Framework, migrações e repositórios
│   └── ZeroFrame.infra.ioc/    Injeção de dependências
├── FRONTEND/       Site (HTML, CSS e JS), servido pela API em /desktop
│   ├── componentes/            Cabeçalho, menus e serviços que chamam a API
│   ├── pages/                  Uma pasta por tela (produto, carrinho, pedidos...)
│   └── styles/                 Estilos compartilhados (cabeçalho, rodapé, cards)
├── mobile/         Aplicativo Expo (React Native + TypeScript)
│   └── src/
│       ├── app/                Telas (Expo Router: cada arquivo é uma rota)
│       ├── components/         Componentes reutilizáveis
│       ├── services/           Chamadas à API
│       └── theme/              Cores, fontes e ícones dos temas claro e escuro
├── database/       Scripts SQL de atualização, trigger e procedures
├── docs/           Guias e documentação técnica
├── scripts/        Configuração local e validação de navegação
└── tests/          Testes automáticos de integração
```

## 🗃️ Banco de dados: estoque e procedures

O complemento SQL da equipe foi adaptado à API. Ele registra automaticamente as mudanças de estoque e acrescenta procedures de compra, cancelamento e consulta de categorias. A instalação é feita pelo perfil **Preparar banco**, que também carrega dois produtos de demonstração **apenas se o catálogo estiver vazio** e confere a estrutura (15 tabelas e 97 colunas).

**Já usa uma base com dados?** Confira a conexão e faça backup antes de atualizar. [Veja o que mudou, como instalar e como testar](database/README.md).

O histórico de estoque pode ser consultado por administradores no Swagger. A compra pelo site ou pelo app continua passando pela API, inclusive quando só alguns itens do carrinho são selecionados.

## 🚧 Limitações conhecidas

Este é um ambiente de teste local da equipe:

- O checkout registra pedidos **pendentes** e atualiza o estoque, mas **não processa pagamentos reais**.
- O frete usa a regra percentual da API, sem cotação de transportadora por CEP.
- A recuperação de senha por e-mail ainda não está implementada.
- As mensagens de suporte ficam registradas no banco para atendimento posterior.
- O status do pedido (preparando, saiu para entrega, entregue) é alterado por um administrador.

## 📖 Documentação complementar

- [Primeira configuração pelo Visual Studio](docs/primeiro-acesso.md)
- [Painel administrativo (somente no computador)](docs/painel-administrativo.md)
- [Rotas e configuração da API](docs/api.md)
- [Análise e ajustes do banco](docs/analise-banco.md)
- [Complemento SQL: histórico, trigger e procedures](database/README.md)
- [Roteiro de testes](docs/testes.md)
- [Revisão dos links e botões do site](docs/revisao-navegacao.md)
- [Créditos e versões de origem](docs/origem.md)
