-- Comentarios de lectores con moderación (M-9).
-- Todo comentario nuevo entra como pendiente (approved = false) y solo se publica cuando un admin lo aprueba.
-- El correo NUNCA es visible para visitantes: anon solo puede leer columnas sin correo y solo de comentarios aprobados.
-- Aditiva: crea una tabla, sus políticas y un disparador; no cambia nada existente.

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_name text not null check (char_length(btrim(author_name)) between 2 and 60),
  author_email text not null check (char_length(author_email) between 3 and 200 and author_email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  body text not null check (char_length(btrim(body)) between 10 and 1000),
  approved boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists comments_post_approved_idx on public.comments (post_id, approved, created_at);
create index if not exists comments_pending_idx on public.comments (created_at) where approved = false;

alter table public.comments enable row level security;

-- Permisos por columna: se quitan los permisos por defecto y se dan solo los necesarios.
revoke all on public.comments from anon, authenticated;
grant select (id, post_id, author_name, body, approved, created_at) on public.comments to anon;
grant insert (post_id, author_name, author_email, body) on public.comments to anon, authenticated;
grant select, update (approved), delete on public.comments to authenticated;

create policy "comentarios aprobados visibles" on public.comments for select to anon
  using (approved);
create policy "admin lee comentarios" on public.comments for select to authenticated
  using ((select public.is_admin()));
create policy "cualquiera envia comentario pendiente" on public.comments for insert to anon, authenticated
  with check (approved = false);
create policy "admin modera comentarios" on public.comments for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin borra comentarios" on public.comments for delete to authenticated
  using ((select public.is_admin()));

-- Antes de guardar: solo en notas publicadas, siempre pendiente, y límite anti-abuso:
-- máximo 3 comentarios por correo y nota, y 20 por nota, cada 10 minutos.
create or replace function public.comments_before_insert() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  new.approved := false;
  new.created_at := now();
  new.author_name := btrim(new.author_name);
  new.author_email := lower(btrim(new.author_email));
  new.body := btrim(new.body);
  if not exists (
    select 1 from public.posts p
     where p.id = new.post_id and p.status = 'published' and p.published_at <= now()
  ) then
    raise exception 'nota no disponible' using errcode = 'P0002';
  end if;
  if (select count(*) from public.comments c
       where c.post_id = new.post_id and c.author_email = new.author_email
         and c.created_at > now() - interval '10 minutes') >= 3
     or (select count(*) from public.comments c
       where c.post_id = new.post_id and c.created_at > now() - interval '10 minutes') >= 20 then
    raise exception 'demasiados comentarios' using errcode = 'P0001', hint = 'rate_limit';
  end if;
  return new;
end; $$;
revoke all on function public.comments_before_insert() from public;

drop trigger if exists comments_before_insert on public.comments;
create trigger comments_before_insert before insert on public.comments
  for each row execute function public.comments_before_insert();
