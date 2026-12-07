# 🐾 Hotel Pet Miuky

Site institucional do **Hotel Pet Miuky**, especializado em hospedagem e Day Care para cães, localizado em Aracruz – ES.

O projeto foi desenvolvido para apresentar os serviços do estabelecimento, facilitar o contato com clientes e disponibilizar depoimentos de tutores por meio de um sistema de envio e aprovação moderada.

---

## 🌐 Acesso ao site

| Plataforma | Endereço | Finalidade |
|---|---|---|
| GitHub Pages | https://pedro2506.github.io/Hotel-Pet-Miuky/ | Site principal |
| Netlify | https://hotel-pet-miuky.netlify.app/ | Acesso alternativo para clientes |

**Deploy:** publicação automática nas duas plataformas após `push` na branch `main`.

---

## 🛠️ Tecnologias utilizadas

- **HTML5:** estruturação das páginas.
- **CSS3:** estilização e responsividade.
- **JavaScript:** interatividade e funcionalidades.
- **Supabase:** banco de dados e gerenciamento de depoimentos.
- **Supabase Edge Functions:** processamento das notificações e ações.
- **Telegram Bot API:** notificações e moderação de depoimentos.
- **Git e GitHub:** versionamento e hospedagem.
- **Netlify:** hospedagem alternativa.
- **Google Search Console:** acompanhamento e indexação nos mecanismos de busca.

Projeto estático desenvolvido com HTML, CSS e JavaScript puro, sem necessidade de ferramentas de build.

---

## 📁 Estrutura do projeto

```text
Hotel-Pet-Miuky/
│
├── index.html
├── obrigado.html
├── googlec16a14a341b84f96.html
├── README.md
│
└── src/
    ├── assets/
    │   ├── imagens/
    │   └── logo/
    │
    ├── css/
    │   └── style.css
    │
    └── js/
        └── script.js
```

| Arquivo/Pasta | Descrição |
|---|---|
| `index.html` | Página principal do site |
| `obrigado.html` | Página de confirmação |
| `src/assets/` | Imagens e identidade visual |
| `src/css/style.css` | Estilos e responsividade |
| `src/js/script.js` | Lógica e funcionalidades |
| `README.md` | Documentação do projeto |
| `googlec16a14a341b84f96.html` | Verificação do Google Search Console |

---

## 💬 Sistema de depoimentos

O site possui um sistema de depoimentos com moderação administrativa, integrado ao Supabase e ao Telegram.

### Fluxo de funcionamento

1. O cliente acessa a seção **Depoimentos** e preenche o formulário.
2. O depoimento é armazenado na tabela `public.depoimentos` do Supabase com `aprovado = false`.
3. O trigger `trg_avisar_depoimento` identifica o novo registro.
4. A função `notificar-depoimento` envia uma notificação ao Telegram.
5. A mensagem apresenta os botões **Aprovar** e **Excluir**.
6. Ao aprovar, o campo `aprovado` passa para `true`.
7. Os depoimentos aprovados ficam disponíveis publicamente no site.
8. O site exibe no máximo três depoimentos aprovados, começando pelos mais recentes.

### Supabase

| Configuração | Informação |
|---|---|
| Projeto | `https://fsccmajdilagwsidbkum.supabase.co` |
| Tabela | `public.depoimentos` |
| Schema | `public` |

**Colunas da tabela:**

- `id`
- `tutor`
- `pet`
- `mensagem`
- `aprovado`
- `criado_em`

### Edge Functions

| Função | Acionamento | Responsabilidade |
|---|---|---|
| `notificar-depoimento` | Trigger do banco | Envia a notificação com botões de ação para o Telegram |
| `acao-depoimento` | Webhook do Telegram | Aprova ou exclui o depoimento conforme a ação selecionada |

**Configuração importante:**

Nas duas Edge Functions, a verificação JWT está desativada no painel do Supabase. Essa configuração é necessária para permitir as chamadas sem cabeçalho de autorização JWT, conforme a integração atual.

A autenticação das ações administrativas deve ser protegida pelo mecanismo de validação do webhook e das credenciais do Telegram.

### Secrets das Edge Functions

| Secret | Utilização |
|---|---|
| `TELEGRAM_TOKEN` | Token do bot utilizado pelas duas funções |
| `TELEGRAM_CHAT_ID` | Identificação do chat que recebe as notificações |
| `SERVICE_ROLE` | Credencial administrativa utilizada em `acao-depoimento` |
| `SUPABASE_URL` | URL do projeto Supabase |

**Segurança:** nunca publicar tokens, chaves administrativas ou credenciais privadas no GitHub.

### Segurança e RLS

O banco utiliza Row Level Security (RLS) para controlar as operações permitidas.

| Policy | Permissão |
|---|---|
| `qualquer um envia depoimento` | Permite INSERT público, mantendo `aprovado = false` |
| `todos leem aprovados` | Permite SELECT público somente de depoimentos aprovados |
| `dono gerencia tudo` | Permite operações administrativas para usuário autenticado |

O site utiliza a chave pública `sb_publishable_...` no arquivo `script.js`.

Essa chave pode ser utilizada no frontend, desde que as políticas RLS estejam corretamente configuradas. A chave `SERVICE_ROLE` nunca deve ser exposta no código público.

### Trigger do banco de dados

O trigger executa automaticamente após a inserção de um novo depoimento:

```sql
create trigger trg_avisar_depoimento
after insert on public.depoimentos
for each row
execute function public.avisar_novo_depoimento();
```

A função `avisar_novo_depoimento()` utiliza `net.http_post` para chamar a Edge Function `notificar-depoimento`, enviando os dados do novo registro.

---

## 🔎 SEO e indexação

O projeto possui configuração inicial de SEO e integração com o Google Search Console.

- Propriedade verificada por arquivo HTML.
- Arquivo de verificação: `googlec16a14a341b84f96.html`.
- Indexação solicitada para a URL do GitHub Pages.
- Objetivo: melhorar a presença do Hotel Pet Miuky nos resultados de busca do Google.

---

## 🔄 Atualização e publicação

O projeto utiliza deploy automático nas plataformas GitHub Pages e Netlify.

### Fluxo de atualização

1. Realizar as alterações no Visual Studio Code.
2. Testar localmente no navegador.
3. Verificar o funcionamento em dispositivos móveis.
4. Salvar os arquivos.
5. Enviar as alterações para a branch `main`.

Comandos Git:

```bash
git add .
git commit -m "Atualização do site"
git push origin main
```

### Controle de cache

Antes de cada alteração relevante no CSS ou JavaScript, incrementar a versão dos arquivos no `index.html`.

Exemplo:

```html
<link rel="stylesheet" href="src/css/style.css?v=N" />

<script src="src/js/script.js?v=N"></script>
```

Substituir `N` pelo número da versão atualizada.

Isso ajuda a evitar que o navegador continue carregando arquivos antigos armazenados em cache.

---

## 🚀 Pendências e melhorias futuras

- [ ] Implementação de PWA (manifest, service worker e ícones).
- [ ] Configuração de domínio próprio: `hotelpetmiuky.com.br`.
- [ ] Configuração do domínio no Registro.br e apontamento para o GitHub Pages.
- [ ] Cadastro e otimização do perfil no Google Meu Negócio.
- [ ] Substituição dos depoimentos de teste por depoimentos reais.
- [ ] Melhorias contínuas de SEO e desempenho.
- [ ] Testes adicionais de responsividade e acessibilidade.

---

## 👨‍💻 Desenvolvimento

Projeto desenvolvido para o **Hotel Pet Miuky**, com foco em presença digital, experiência do usuário, responsividade e automação de processos.

**Repositório:** https://github.com/pedro2506/Hotel-Pet-Miuky

**Hospedagem principal:** https://pedro2506.github.io/Hotel-Pet-Miuky/
