-- =====================================================================
--  SkyNet Play — base de cuentas (Neon + Neon Auth / Better Auth + Data API)
--  Proyecto Neon: skynet-play (crimson-lake-79029836), rama main, base neondb
--  Cuenta gratis obligatoria + plan Plus ($9.900/mes, $99.000/año) con
--  7 días de prueba. El cobro solo lo mueve bold_pago_aprobado().
-- =====================================================================

create extension if not exists pgcrypto;

-- id del usuario que hace la consulta (robusto, lección de Auditor-IA)
create or replace function yo() returns text
language sql stable security definer set search_path = public, auth, pg_temp as $$
  select coalesce(auth.user_id(), auth.jwt()->>'sub', auth.jwt()->>'id')
$$;

create table if not exists cuenta(
  user_id      text primary key,
  correo       text,
  nombre       text,
  creado       timestamptz not null default now(),
  prueba_hasta date not null default (current_date + 7),
  pagado_hasta date,
  plan         text,
  interna      boolean not null default false,
  bloqueada    boolean not null default false,
  motivo       text,
  ultimo       timestamptz,
  acepto_terminos text            -- versión y fecha de aceptación
);

create table if not exists perfil(
  id      uuid primary key default gen_random_uuid(),
  user_id text not null references cuenta(user_id) on delete cascade,
  nombre  text not null check (length(nombre) between 1 and 20),
  avatar  int  not null default 6 check (avatar between 0 and 199),
  ninos   boolean not null default false,
  datos   jsonb not null default '{}'::jsonb,
  orden   int not null default 0,
  creado  timestamptz not null default now()
);
create index if not exists perfil_user on perfil(user_id);

create table if not exists superadmin(user_id text primary key, correo text);

create table if not exists plataforma_bold(
  pago_id    text primary key,
  user_id    text,
  plan       text,
  meses      int,
  valor      numeric,
  referencia text,
  creado     timestamptz not null default now()
);

create table if not exists bitacora(
  id bigserial primary key, cuando timestamptz not null default now(),
  quien text, accion text, detalle text
);

create or replace function soy_super() returns boolean
language sql stable security definer set search_path = public, auth, pg_temp as $$
  select exists(select 1 from superadmin where user_id = yo())
$$;

-- ---------- permisos ----------
alter table cuenta enable row level security;
alter table perfil enable row level security;
alter table superadmin enable row level security;
alter table plataforma_bold enable row level security;
alter table bitacora enable row level security;

grant usage on schema public to authenticated;
revoke all on cuenta, perfil, superadmin, plataforma_bold, bitacora from anonymous, authenticated;
-- la cuenta propia solo se LEE; se crea y cambia por funciones (el cobro queda blindado)
grant select on cuenta to authenticated;
grant select, insert, update, delete on perfil to authenticated;

drop policy if exists cuenta_sel on cuenta;
create policy cuenta_sel on cuenta for select to authenticated using (user_id = yo() or soy_super());

drop policy if exists perfil_all on perfil;
create policy perfil_all on perfil for all to authenticated
  using (user_id = yo()) with check (user_id = yo());

-- máximo 6 perfiles por cuenta
create or replace function perfil_tope() returns trigger language plpgsql as $$
begin
  if (select count(*) from perfil where user_id = new.user_id) >= 6 then
    raise exception 'Máximo 6 perfiles por cuenta';
  end if;
  return new;
end $$;
drop trigger if exists t_perfil_tope on perfil;
create trigger t_perfil_tope before insert on perfil for each row execute function perfil_tope();

-- ---------- funciones de la app ----------
-- estado del plan Plus
create or replace function estado_plus(c cuenta) returns text language sql stable as $$
  select case
    when c.bloqueada then 'bloqueada'
    when c.interna then 'interna'
    when c.pagado_hasta is not null and c.pagado_hasta >= current_date then 'plus'
    when c.prueba_hasta >= current_date then 'prueba'
    else 'gratis' end
$$;

-- crea la cuenta la primera vez y devuelve su estado (una prueba gratis por correo normalizado y por equipo)
alter table cuenta add column if not exists correo_norm text;
alter table cuenta add column if not exists disp text;
create or replace function correo_norm(e text) returns text language sql immutable as $f$
  select case
    when split_part(lower(e),'@',2) in ('gmail.com','googlemail.com')
      then replace(split_part(split_part(lower(e),'@',1),'+',1),'.','') || '@gmail.com'
    else split_part(split_part(lower(e),'@',1),'+',1) || '@' || split_part(lower(e),'@',2) end
$f$;
update cuenta set correo_norm = correo_norm(correo) where correo_norm is null and correo is not null;
create index if not exists cuenta_correo_norm on cuenta(correo_norm);
create index if not exists cuenta_disp on cuenta(disp);
drop function if exists mi_cuenta(text, text);
create table if not exists cuenta_vip(correo text primary key);
alter table cuenta_vip enable row level security;
-- VIP (Plus permanente): el señor y su familia
-- La lista VIP (correos) ya NO se guarda en este archivo público (18 dic 2026). Está en la base Neon (tabla cuenta_vip)
-- y en el respaldo privado D:\NO BORRAR SkyNet-Genesis-Respaldos-Claude\SkyNet Play\privado. Para agregar: insert into cuenta_vip(correo) values (correo_norm('...'));
update cuenta set interna = true where correo_norm in (select correo from cuenta_vip);
create or replace function mi_cuenta(p_nombre text default null, p_terminos text default null, p_disp text default null) returns json
language plpgsql security definer set search_path = public, auth, pg_temp as $$
declare u text := yo(); c cuenta; v_correo text; v_norm text; v_disp text := nullif(left(p_disp,64),''); v_repetida boolean := false; v_nueva boolean := false;
begin
  if u is null then raise exception 'Sin sesión'; end if;
  v_correo := lower(auth.jwt()->>'email');
  v_norm := correo_norm(v_correo);
  if not exists (select 1 from cuenta where user_id = u) then
    v_nueva := true;
    v_repetida := exists (select 1 from cuenta where correo_norm = v_norm)
               or (v_disp is not null and exists (select 1 from cuenta where disp = v_disp));
    insert into cuenta(user_id, correo, correo_norm, disp, nombre, acepto_terminos, prueba_hasta, interna)
      values (u, v_correo, v_norm, v_disp, nullif(trim(p_nombre),''), p_terminos,
              current_date - 1, exists (select 1 from cuenta_vip where correo = v_norm));
  else
    update cuenta set ultimo = now(),
      correo = coalesce(v_correo, correo),
      correo_norm = coalesce(v_norm, correo_norm),
      disp = coalesce(disp, v_disp),
      interna = interna or exists (select 1 from cuenta_vip where correo = v_norm),
      nombre = coalesce(nullif(trim(p_nombre),''), nombre),
      acepto_terminos = coalesce(p_terminos, acepto_terminos)
    where user_id = u;
  end if;
  select * into c from cuenta where user_id = u;
  if not exists (select 1 from perfil where user_id = u) then
    insert into perfil(user_id, nombre, avatar) values (u, coalesce(split_part(c.nombre,' ',1), 'Principal'), 11);
  end if;
  return json_build_object(
    'nombre', c.nombre, 'correo', c.correo, 'estado', estado_plus(c),
    'prueba_hasta', c.prueba_hasta, 'pagado_hasta', c.pagado_hasta,
    'super', soy_super(), 'motivo', case when c.bloqueada then c.motivo end,
    'nueva', v_nueva, 'sin_prueba', v_repetida);
end $$;
grant execute on function mi_cuenta(text, text, text) to authenticated;

grant execute on function yo(), soy_super() to authenticated;

-- ---------- superadministrador ----------
create or replace function sa_cuentas() returns json
language plpgsql security definer set search_path = public, auth, pg_temp as $$
begin
  if not soy_super() then raise exception 'No autorizado'; end if;
  return coalesce((select json_agg(x order by x.creado desc) from (
    select c.user_id, c.correo, c.nombre, c.creado, c.prueba_hasta, c.pagado_hasta, c.ultimo,
           c.interna, c.bloqueada, c.motivo, estado_plus(c) estado,
           (select count(*) from perfil p where p.user_id = c.user_id) perfiles
    from cuenta c) x), '[]'::json);
end $$;

create or replace function sa_pagos() returns json
language plpgsql security definer set search_path = public, auth, pg_temp as $$
begin
  if not soy_super() then raise exception 'No autorizado'; end if;
  return coalesce((select json_agg(p order by p.creado desc) from (
    select b.*, c.correo from plataforma_bold b left join cuenta c on c.user_id = b.user_id) p), '[]'::json);
end $$;

create or replace function sa_marcar(p_user text, p_accion text, p_motivo text) returns json
language plpgsql security definer set search_path = public, auth, pg_temp as $$
begin
  if not soy_super() then raise exception 'No autorizado'; end if;
  if coalesce(trim(p_motivo),'') = '' then raise exception 'Escriba el motivo'; end if;
  if p_accion = 'bloquear' then update cuenta set bloqueada = true, motivo = p_motivo where user_id = p_user;
  elsif p_accion = 'desbloquear' then update cuenta set bloqueada = false, motivo = null where user_id = p_user;
  elsif p_accion = 'interna' then update cuenta set interna = true where user_id = p_user;
  elsif p_accion = 'externa' then update cuenta set interna = false where user_id = p_user;
  else raise exception 'Acción no válida'; end if;
  insert into bitacora(quien, accion, detalle) values (yo(), p_accion, p_user || ' · ' || p_motivo);
  return json_build_object('ok', true);
end $$;
grant execute on function sa_cuentas(), sa_pagos(), sa_marcar(text,text,text) to authenticated;

-- ---------- pagos Bold (tipo "neon"): la llama el receptor central ----------
-- p_empresa = user_id de la cuenta ('plataforma' en el pago de prueba)
-- planes: skynet-play:mensual (9900 × meses), skynet-play:anual (99000, 12 meses), skynet-play:prueba
create or replace function bold_pago_aprobado(
  p_empresa text, p_meses int, p_valor numeric, p_referencia text, p_pago_id text, p_plan text default null
) returns json
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_meses int := 0;
begin
  if exists (select 1 from plataforma_bold where pago_id = p_pago_id) then
    return json_build_object('ok', true, 'repetido', true);
  end if;
  if p_plan = 'skynet-play:anual' and p_valor >= 99000 then v_meses := 12;
  elsif p_plan = 'skynet-play:mensual' and p_valor >= 9900 * greatest(coalesce(p_meses,1),1) then v_meses := greatest(coalesce(p_meses,1),1);
  end if;
  if v_meses > 0 and exists (select 1 from cuenta where user_id = p_empresa) then
    update cuenta set
      pagado_hasta = (greatest(coalesce(pagado_hasta, current_date), current_date) + make_interval(months => v_meses))::date,
      plan = p_plan
    where user_id = p_empresa;
  end if;
  insert into plataforma_bold(pago_id, user_id, plan, meses, valor, referencia)
    values (p_pago_id, p_empresa, p_plan, p_meses, p_valor, p_referencia);
  return json_build_object('ok', true);
end $$;
revoke all on function bold_pago_aprobado(text,int,numeric,text,text,text) from public, authenticated, anonymous;
-- ---------- pantallas a la vez (gratis 1, Plus 2) ----------
create table if not exists pantalla(user_id text not null, disp text not null, nombre text, desde timestamptz not null default now(), visto timestamptz not null default now(), primary key(user_id, disp));
alter table pantalla enable row level security;
create or replace function pantalla_latido(p_disp text, p_nombre text default null) returns json
language plpgsql security definer set search_path = public, auth, pg_temp as $$
declare u text := yo(); c cuenta; lim int; pos int; act int;
begin
  if u is null then raise exception 'Sin sesión'; end if;
  select * into c from cuenta where user_id = u;
  lim := case estado_plus(c) when 'interna' then 10 when 'plus' then 2 when 'prueba' then 2 else 1 end;
  delete from pantalla where user_id = u and visto < now() - interval '5 minutes';
  insert into pantalla(user_id, disp, nombre) values (u, left(p_disp,64), left(p_nombre,60))
    on conflict (user_id, disp) do update set visto = now(), nombre = coalesce(excluded.nombre, pantalla.nombre);
  select count(*) into act from pantalla where user_id = u;
  select count(*) into pos from pantalla where user_id = u and (desde, disp) < (select desde, disp from pantalla where user_id = u and disp = left(p_disp,64));
  return json_build_object('ok', pos < lim, 'limite', lim, 'activas', act);
end $$;
create or replace function pantalla_fin(p_disp text) returns void
language sql security definer set search_path = public, auth, pg_temp as $$
  delete from pantalla where user_id = yo() and disp = left(p_disp,64);
$$;
grant execute on function pantalla_latido(text, text), pantalla_fin(text) to authenticated;
