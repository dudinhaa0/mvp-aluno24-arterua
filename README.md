# ArteRua Galeria — MVP | Aluno 24

**PPDM2 · 4º Semestre · Adriano Rosa Mazetto**

> Aplicativo híbrido para descobrir, registrar e catalogar obras de arte urbana da cidade.

## 1. Problema real

Murais de grafite, esculturas e intervenções culturais fazem parte da identidade de uma cidade, mas muitas vezes não possuem um catálogo digital geolocalizado. Moradores e visitantes têm dificuldade para descobrir essas obras, conhecer seus artistas e encontrar os locais onde estão.

## 2. Solução proposta

O **ArteRua** é uma galeria urbana colaborativa. Usuários autenticados podem visualizar obras cadastradas e adicionar novas entradas com título, artista, fotografia e coordenadas geográficas.

## 3. Público-alvo

- Moradores interessados em cultura e memória local;
- Turistas que desejam conhecer a arte da cidade;
- Artistas independentes e coletivos culturais.

## 4. Escopo do MVP

### Funcionalidades incluídas
1. Cadastro e login com e-mail e senha (Supabase Auth).
2. Galeria com listagem das obras cadastradas.
3. Busca por título ou artista.
4. Cadastro de obra com título e nome do artista.
5. Captura de fotografia pelo recurso nativo do dispositivo (Capacitor Camera).
6. Captura de latitude e longitude pelo GPS (Capacitor Geolocation).
7. Persistência dos dados no Supabase.
8. Exclusão de obra pelo usuário que a cadastrou.

### Fora do escopo desta primeira versão
- Rotas e navegação até a obra;
- Comentários, curtidas e avaliações;
- Perfil público de artistas;
- Moderação automática de conteúdo;
- Mapa interativo completo.

## 5. Jornada de telas

| Tela | Objetivo | Elementos principais |
|---|---|---|
| 01 — Login/Cadastro | Identificar o usuário | E-mail, senha, alternância entre entrar e criar conta |
| 02 — Galeria Urbana | Explorar o catálogo | Cards das obras, artista, coordenadas, busca e botão de cadastro |
| 03 — Catalogar Obra | Registrar uma intervenção artística | Título, artista, câmera, GPS e botão salvar |

## 6. Tecnologias e recursos

- React + Vite: interface e estrutura do aplicativo;
- Tailwind CSS: base de estilização e responsividade;
- Capacitor 7: empacotamento híbrido para Android;
- `@capacitor/camera`: acesso à câmera/galeria;
- `@capacitor/geolocation`: captura de localização;
- `@supabase/supabase-js`: comunicação com backend;
- Supabase Auth: autenticação;
- Supabase Database (PostgreSQL): armazenamento das obras;
- GitHub: versionamento e repositório remoto.

## 7. Modelagem de dados

Tabela `public.obras_urbanas`:

| Campo | Tipo | Regra / finalidade |
|---|---|---|
| id | uuid | Chave primária gerada automaticamente |
| user_id | uuid | Usuário responsável, referência a `auth.users` |
| titulo_obra | text | Título obrigatório |
| artista | text | Artista ou coletivo (opcional) |
| foto_base64 | text | Imagem capturada (opcional no MVP) |
| latitude | float8 | Latitude GPS (opcional) |
| longitude | float8 | Longitude GPS (opcional) |
| created_at | timestamptz | Data de criação |

O SQL completo está em `supabase/schema.sql`. Ele habilita RLS e cria políticas para que usuários autenticados consultem o catálogo, mas só possam inserir, atualizar ou excluir registros próprios.

## 8. Como executar

### Pré-requisitos
- Node.js LTS e npm;
- Conta/projeto no Supabase;
- Git;
- Para Android: Java e Android SDK/ambiente de build configurado.

### Instalação local

```bash
npm install
```

Copie `.env.example` para `.env` e preencha as credenciais do projeto Supabase:

```env
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_ANON_KEY=SUA_CHAVE_PUBLICA_ANON
```

Depois execute:

```bash
npm run dev
```

O Vite exibirá o endereço local no terminal.

### Configurar Supabase
1. Crie um projeto no Supabase.
2. Abra **SQL Editor → New query**.
3. Copie e execute todo o conteúdo de `supabase/schema.sql`.
4. Em **Project Settings → API**, copie Project URL e a chave pública `anon`/publishable para o `.env`.
5. Em **Authentication → Providers**, confirme que Email está habilitado.
6. Para testes, configure a confirmação de e-mail conforme a orientação do professor/projeto. Em produção, mantenha a confirmação habilitada.

**Importante:** nunca coloque `service_role` no frontend. Use somente a chave pública anon/publishable, protegida pelas políticas RLS.

## 9. Criar o projeto Android com Capacitor

Após instalar as dependências:

```bash
npx cap add android
npm run build
npx cap sync android
npx cap open android
```

Para atualizar o aplicativo Android depois de alterar o React:

```bash
npm run build
npx cap sync android
```

As permissões de câmera e localização serão solicitadas pelo Android quando os recursos forem utilizados. Teste esses recursos em um aparelho físico, pois o navegador desktop não oferece a mesma experiência nativa.

## 10. Criar o repositório GitHub

Nome exigido pelo card: **mvp-aluno24-arterua**

No GitHub, crie um repositório público vazio com esse nome. Não marque a opção de criar README, pois este projeto já contém um.

Na pasta do projeto, rode:

```bash
git init
git add .
git commit -m "first commit - MVP ArteRua"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/mvp-aluno24-arterua.git
git push -u origin main
```

Troque `SEU-USUARIO` pelo seu usuário do GitHub. Se o Git informar que `origin` já existe, use `git remote set-url origin https://github.com/SEU-USUARIO/mvp-aluno24-arterua.git`.

## 11. Critérios demonstráveis

- [x] Ideação e problema real definidos;
- [x] Escopo do MVP documentado;
- [x] Protótipo navegável com três telas principais;
- [x] Estrutura React + Vite + Tailwind;
- [x] Capacitor configurado;
- [x] Dependências Camera e Geolocation instaladas no projeto;
- [x] Cliente Supabase integrado;
- [x] SQL inicial e políticas RLS documentados;
- [x] Instruções para repositório GitHub e primeiro commit.

## 12. Observações

A interface abre em modo de demonstração visual sem credenciais, mas autenticação, leitura e gravação reais dependem de configurar o Supabase e executar o SQL. Os cards de exemplo são demonstrativos e não são enviados ao banco. A câmera e o GPS dependem de permissões do dispositivo e devem ser testados no Android.

---
**ArteRua — a cidade também é arte.**
<img width="907" height="657" alt="Captura de tela 2026-11-27 112246" src="https://github.com/user-attachments/assets/1886677f-47df-4dac-8f81-2701f4ca2c76" />
<img width="908" height="649" alt="Captura de tela 2026-11-27 112259" src="https://github.com/user-attachments/assets/f8dbcde6-fbfc-4485-8365-f7910e847700" />
<img width="902" height="631" alt="Captura de tela 2026-11-27 112310" src="https://github.com/user-attachments/assets/b5b6054f-42d6-42bc-8ee6-e16664327f83" />
<img width="907" height="632" alt="Captura de tela 2026-11-27 112325" src="https://github.com/user-attachments/assets/ce139d68-2ead-4bcb-81c8-0372b1132ba3" />


