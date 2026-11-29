-- Execute no Supabase: SQL Editor > New query > Run

create table if not exists mensagens (
  id bigint generated always as identity primary key,
  nome varchar(100) not null,
  email varchar(150) not null,
  mensagem text not null,
  criado_em timestamptz default now()
);

create table if not exists projetos (
  id bigint generated always as identity primary key,
  titulo varchar(120) not null,
  descricao text,
  imagem_url text,
  link_demo text,
  link_codigo text,
  tecnologias text,            -- separadas por vírgula: HTML, CSS, JavaScript
  criado_em timestamptz default now()
);

create table if not exists depoimentos (
  id bigint generated always as identity primary key,
  autor varchar(120) not null,
  texto text not null,
  aprovado boolean default false,
  criado_em timestamptz default now()
);

-- Segurança (RLS): o público só pode ENVIAR mensagens e LER projetos/depoimentos aprovados.
alter table mensagens enable row level security;
alter table projetos enable row level security;
alter table depoimentos enable row level security;

create policy "enviar mensagens" on mensagens for insert to anon with check (true);
create policy "ler projetos" on projetos for select to anon using (true);
create policy "ler depoimentos aprovados" on depoimentos for select to anon using (aprovado = true);

-- As mensagens recebidas você lê em Table Editor, logado no painel do Supabase.
