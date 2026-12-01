# Painel administrativo (somente no computador)

O painel do projeto desktop foi reaproveitado no site e é usado **somente pelo computador**, no navegador. O aplicativo Android/iPhone é a loja: contas administradoras também entram nele, mas veem a loja normal, como qualquer cliente. Site e app usam a mesma API e o mesmo banco; produtos cadastrados no painel aparecem nos dois.

## Preparar a primeira conta administradora pelo Visual Studio

1. Cadastre sua conta normalmente pelo site. Não há senha administrativa padrão no repositório.
2. Pare a API com **Shift + F5**.
3. Na lista ao lado do Play, selecione **Definir administrador** e execute.
4. Na janela da aplicação, informe o **e-mail exato da conta existente** que deve receber o perfil administrativo. O processo termina após atualizar a conta.
5. Inicie novamente a API no perfil **https** (PC) ou **https-celular** (PC e celular).
6. Saia da conta e faça login novamente no site para receber a sessão com o perfil novo.

Pelo terminal, o passo 3 equivale a `dotnet run --launch-profile "Definir administrador"` na pasta `API\ZeroFrame.API`.

Essa preparação é uma operação local de quem controla o servidor. O cadastro público continua criando apenas clientes. Depois do primeiro administrador, o botão **Criar Admin** do painel permite cadastrar outros administradores; a API exige uma sessão administrativa para essa operação.

## O que acontece depois do login

- **Administrador no site (PC):** é direcionado para o painel administrativo.
- **Administrador no aplicativo:** entra na loja normalmente. O painel não é aberto no celular.
- **Cliente:** continua acessando a loja. Alterar apenas a navegação ou o armazenamento do app não concede permissão na API.

O painel permite cadastrar e editar nome, descrição, preço de custo/venda, categoria, imagem principal e variações com estoque. O formulário usa **uma imagem principal por produto**, conforme a capacidade atual da API; não promete salvar uma galeria de fotos.

Produtos cadastrados ficam disponíveis para o site e para o aplicativo ao consultar novamente o catálogo. A API precisa continuar rodando durante o teste local.

## Rota de acesso ao painel

A rota `GET /api/admin/acesso-painel` (transferência da sessão ao painel sem colocar o token na URL) foi criada para abrir o painel dentro do app. Com o painel restrito ao computador, o aplicativo não a usa mais; ela continua disponível na API, protegida para administradores.

## Validação

- Compilação da API e testes existentes de integração e navegação.
- TypeScript e ESLint do aplicativo.
- Testes HTTP em banco isolado: ausência de login, recusa de cliente comum, entrada de administrador, criação de outro administrador, e-mail repetido e publicação de produto com imagem, preço decimal correto e estoque.
- Cadastro e edição de produto recuperados pelo catálogo público, utilizado pelo site/app.

Os testes administrativos ficam em `tests/admin.test.mjs` e exigem API e SQLCMD apontando para uma base descartável `ZeroFrame_Rotinas_*`. Eles criam contas e produtos fictícios e não devem ser usados no banco pessoal da equipe.
