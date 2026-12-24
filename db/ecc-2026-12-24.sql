-- SkyNet Play · Revisión ECC (24 dic 2026). Se aplica DESPUÉS de todos los demás archivos de db/.
-- Corrige: VIP solo con correo verificado, invitaciones simultáneas, canje 10 % con monedas reservadas,
-- pagos repetidos sin error, premio por pago solo si dio Plus, referencia ajena, límites e índices.

-- 1) VIP (Plus permanente) solo si el correo está VERIFICADO en Neon Auth
create or replace function correo_verificado(u text) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select coalesce((select "emailVerified" from neon_auth."user" where id::text = u), false)
$$;
revoke all on function correo_verificado(text) from public, anonymous, authenticated;

create table if not exists cuenta_borrada(correo_norm text primary key, creado timestamptz not null default now());
alter table cuenta_borrada enable row level security;
revoke all on cuenta_borrada from public, anonymous, authenticated;

create or replace function mi_cuenta(p_nombre text default null, p_terminos text default null, p_disp text default null) returns json
language plpgsql security definer set search_path = public, auth, pg_temp as $$
declare u text := yo(); c cuenta; v_correo text; v_norm text; v_disp text := nullif(left(p_disp,64),'');
        v_repetida boolean := false; v_nueva boolean := false; v_ok boolean;
begin
  if u is null then raise exception 'Sin sesión'; end if;
  v_correo := lower(auth.jwt()->>'email');
  v_norm := correo_norm(v_correo);
  v_ok := correo_verificado(u);
  if not exists (select 1 from cuenta where user_id = u) then
    v_nueva := true;
    v_repetida := exists (select 1 from cuenta where correo_norm = v_norm)
               or borrado_antes(v_norm)
               or (v_disp is not null and exists (select 1 from cuenta where disp = v_disp));
    insert into cuenta(user_id, correo, correo_norm, disp, nombre, acepto_terminos, prueba_hasta, interna)
      values (u, v_correo, v_norm, v_disp, nullif(trim(p_nombre),''), p_terminos,
              current_date - 1, v_ok and exists (select 1 from cuenta_vip where correo = v_norm))
      on conflict (user_id) do nothing;
  else
    update cuenta set ultimo = now(),
      correo = coalesce(v_correo, correo),
      correo_norm = coalesce(v_norm, correo_norm),
      disp = coalesce(disp, v_disp),
      interna = interna or (v_ok and exists (select 1 from cuenta_vip where correo = v_norm)),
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
revoke all on function mi_cuenta(text, text, text) from public, anonymous;
grant execute on function mi_cuenta(text, text, text) to authenticated;

-- 2) Invitaciones: candado por cuenta, una sola vez por invitado, código guardado (sin recorrer toda la tabla)
alter table cuenta add column if not exists codigo text;
update cuenta set codigo = upper(left(encode(digest(user_id, 'sha256'), 'hex'), 8)) where codigo is null;
create index if not exists cuenta_codigo on cuenta(codigo);
create unique index if not exists moneda_mov_invitado_uq on moneda_mov(user_id) where motivo = 'gana:invitado';

create or replace function mi_codigo() returns text
language sql stable security definer set search_path = public, pg_temp as $$
  select upper(left(encode(digest(yo(), 'sha256'), 'hex'), 8))
$$;

create or replace function usar_invitacion(p_codigo text) returns json
language plpgsql security definer set search_path = public, pg_temp as $$
declare u text := yo(); c cuenta; inv text; v text := upper(trim(coalesce(p_codigo, '')));
begin
  if u is null then raise exception 'Sin sesión'; end if;
  perform pg_advisory_xact_lock(hashtext('monedas:' || u));
  select * into c from cuenta where user_id = u for update;
  if c is null or c.invito is not null or c.creado < now() - interval '3 days' then return json_build_object('ok', false, 'motivo', 'no_aplica'); end if;
  select user_id into inv from cuenta where codigo = v
     or (codigo is null and upper(left(encode(digest(user_id, 'sha256'), 'hex'), 8)) = v) limit 1;
  if inv is null or inv = u then return json_build_object('ok', false, 'motivo', 'codigo'); end if;
  perform pg_advisory_xact_lock(hashtext('invita:' || inv));
  if exists (select 1 from cuenta x where x.user_id <> u and (x.correo_norm = c.correo_norm or (c.disp is not null and x.disp = c.disp)))
     or borrado_antes(c.correo_norm) then
    update cuenta set invito = inv where user_id = u; return json_build_object('ok', false, 'motivo', 'repetida'); end if;
  if (select count(*) from moneda_mov where user_id = inv and motivo = 'gana:invitacion' and creado > now() - interval '30 days') >= 20 then
    update cuenta set invito = inv where user_id = u; return json_build_object('ok', false, 'motivo', 'tope'); end if;
  update cuenta set invito = inv where user_id = u;
  insert into moneda_mov(user_id, delta, motivo, ref) values (inv, 10, 'gana:invitacion', u), (u, 5, 'gana:invitado', inv);
  return json_build_object('ok', true, 'ganadas', 5);
end $$;
revoke all on function mi_codigo(), usar_invitacion(text) from public, anonymous;
grant execute on function mi_codigo(), usar_invitacion(text) to authenticated;

-- código propio de cada cuenta nueva
create or replace function cuenta_poner_codigo() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
begin new.codigo := upper(left(encode(digest(new.user_id, 'sha256'), 'hex'), 8)); return new; end $$;
drop trigger if exists t_cuenta_codigo on cuenta;
create trigger t_cuenta_codigo before insert on cuenta for each row execute function cuenta_poner_codigo();

-- cuenta eliminada: su correo queda anotado (sin el correo, solo la forma normalizada) para que no vuelva como «invitado nuevo»
create or replace function eliminar_cuenta_de(v_uid text) returns json
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_correo text; v_norm text;
begin
  if v_uid is null then raise exception 'sin sesion'; end if;
  if exists(select 1 from superadmin where user_id = v_uid) then
    raise exception 'La cuenta del superadministrador no se puede eliminar desde la app';
  end if;
  select correo, correo_norm into v_correo, v_norm from cuenta where user_id = v_uid;
  if v_norm is not null then insert into cuenta_borrada(correo_norm) values (md5(v_norm)) on conflict do nothing; end if;
  delete from pantalla   where user_id = v_uid;
  delete from moneda_mov where user_id = v_uid;
  delete from perfil     where user_id = v_uid;
  delete from cuenta     where user_id = v_uid;
  delete from neon_auth.session where "userId"::text = v_uid;
  delete from neon_auth.account where "userId"::text = v_uid;
  delete from neon_auth."user"  where id::text = v_uid;
  insert into bitacora(quien, accion, detalle)
    values (v_uid, 'cuenta eliminada por el usuario', md5(lower(coalesce(v_correo,''))));
  return json_build_object('ok', true);
end $$;
revoke all on function eliminar_cuenta_de(text) from public, anonymous, authenticated;
-- (cuenta_borrada guarda md5 del correo normalizado; las comparaciones de arriba usan la misma forma)
create or replace function borrado_antes(v_norm text) returns boolean
language sql stable security definer set search_path = public, pg_temp as $$
  select exists (select 1 from cuenta_borrada where correo_norm = md5(coalesce(v_norm,'')))
$$;
revoke all on function borrado_antes(text) from public, anonymous, authenticated;

-- 3) Canje 10 %: las SkyCoins se APARTAN al abrir el pago (no se pueden gastar dos veces);
--    si el pago no llega en 2 horas, se devuelven solas la próxima vez que la persona abra un pago.
create unique index if not exists sp_pedido_ref_uq on sp_pedido(referencia);
create or replace function registrar_pedido(p_ref text, p_plan text) returns json
language plpgsql security definer set search_path = public, pg_temp as $$
declare u text := yo(); req int := 0; s int; r record;
begin
  if u is null then raise exception 'Sin sesión'; end if;
  if p_ref !~ '^SGSKYNET-[0-9]+-[0-9a-f]+$'
     or p_plan !~ '^skynet-play:(mensual-d10|anual-d10|mensual|anual|monedas50|monedas120|monedas300)$' then
    raise exception 'Pedido no válido';
  end if;
  perform pg_advisory_xact_lock(hashtext('monedas:' || u));
  -- devolver apartados viejos de pagos que no llegaron
  for r in select m.id, m.delta, m.ref from moneda_mov m
            where m.user_id = u and m.motivo = 'reserva canje' and m.creado < now() - interval '2 hours'
              and not exists (select 1 from plataforma_bold b where b.referencia = m.ref)
              and not exists (select 1 from moneda_mov d where d.user_id = u and d.motivo = 'devolución canje' and d.ref = m.ref) loop
    insert into moneda_mov(user_id, delta, motivo, ref) values (u, -r.delta, 'devolución canje', r.ref);
  end loop;
  if p_plan = 'skynet-play:mensual-d10' then req := 10;
  elsif p_plan = 'skynet-play:anual-d10' then req := 100; end if;
  insert into sp_pedido(referencia, user_id, plan) values (p_ref, u, p_plan) on conflict (referencia) do nothing;
  if not exists (select 1 from sp_pedido where referencia = p_ref and user_id = u) then
    raise exception 'Referencia en uso';
  end if;
  if req > 0 and not exists (select 1 from moneda_mov where user_id = u and motivo = 'reserva canje' and ref = p_ref) then
    select coalesce(sum(delta), 0) into s from moneda_mov where user_id = u;
    if s < req then raise exception 'Monedas insuficientes'; end if;
    insert into moneda_mov(user_id, delta, motivo, ref) values (u, -req, 'reserva canje', p_ref);
  end if;
  return json_build_object('ok', true);
end $$;
revoke all on function registrar_pedido(text,text) from public, anonymous;
grant execute on function registrar_pedido(text,text) to authenticated;

-- 4) Aplicar pago: una sola vez sin depender de un error, monedas con candado, premio solo si dio Plus
drop trigger if exists t_premio_pago on plataforma_bold;
create or replace function bold_pago_aprobado(
  p_empresa text, p_meses int, p_valor numeric, p_referencia text, p_pago_id text, p_plan text default null
) returns json
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_meses int := 0; v_mon int := 0; v_plan text := nullif(p_plan, ''); v_base text; v_canje int := 0; s int; v_premio int := 0;
begin
  perform pg_advisory_xact_lock(hashtext('monedas:' || p_empresa));
  if v_plan is null then
    select plan into v_plan from sp_pedido where referencia = p_referencia and user_id = p_empresa;
  end if;
  insert into plataforma_bold(pago_id, user_id, plan, meses, valor, referencia)
    values (p_pago_id, p_empresa, v_plan, p_meses, p_valor, p_referencia)
    on conflict (pago_id) do nothing;
  if not found then return json_build_object('ok', true, 'repetido', true); end if;
  if v_plan = 'skynet-play:anual' and p_valor >= 99000 then v_meses := 12; v_premio := 60;
  elsif v_plan = 'skynet-play:anual-d10' and p_valor >= 89100 then v_meses := 12; v_canje := 100; v_premio := 60;
  elsif v_plan = 'skynet-play:mensual' and p_valor >= 9900 * greatest(coalesce(p_meses,1),1) then v_meses := greatest(coalesce(p_meses,1),1); v_premio := 5;
  elsif v_plan = 'skynet-play:mensual-d10' and p_valor >= 8910 then v_meses := 1; v_canje := 10; v_premio := 5;
  elsif v_plan = 'skynet-play:monedas50' and p_valor >= 4900 then v_mon := 50;
  elsif v_plan = 'skynet-play:monedas120' and p_valor >= 9900 then v_mon := 120;
  elsif v_plan = 'skynet-play:monedas300' and p_valor >= 19900 then v_mon := 300;
  end if;
  v_base := replace(coalesce(v_plan, ''), '-d10', '');
  if not exists (select 1 from cuenta where user_id = p_empresa) then return json_build_object('ok', true, 'sin_cuenta', true); end if;
  if v_meses > 0 then
    update cuenta set
      pagado_hasta = (greatest(coalesce(pagado_hasta, current_date), current_date) + make_interval(months => v_meses))::date,
      plan = v_base
    where user_id = p_empresa;
    insert into moneda_mov(user_id, delta, motivo, ref) values (p_empresa, v_premio, 'gana:pago', p_pago_id);
  end if;
  if v_mon > 0 then
    insert into moneda_mov(user_id, delta, motivo, ref) values (p_empresa, v_mon, 'compra Bold', p_pago_id);
  end if;
  if v_canje > 0 then
    if exists (select 1 from moneda_mov where user_id = p_empresa and motivo = 'reserva canje' and ref = p_referencia) then
      -- ya estaban apartadas; si se habían devuelto por demora, se vuelven a cobrar (hasta lo que haya)
      if exists (select 1 from moneda_mov where user_id = p_empresa and motivo = 'devolución canje' and ref = p_referencia) then
        select coalesce(sum(delta), 0) into s from moneda_mov where user_id = p_empresa;
        v_canje := least(v_canje, greatest(s, 0));
        if v_canje > 0 then insert into moneda_mov(user_id, delta, motivo, ref) values (p_empresa, -v_canje, 'canje Plus 10%', p_pago_id); end if;
      end if;
    else
      select coalesce(sum(delta), 0) into s from moneda_mov where user_id = p_empresa;
      v_canje := least(v_canje, greatest(s, 0));
      if v_canje > 0 then insert into moneda_mov(user_id, delta, motivo, ref) values (p_empresa, -v_canje, 'canje Plus 10%', p_pago_id); end if;
    end if;
  end if;
  return json_build_object('ok', true);
end $$;
revoke all on function bold_pago_aprobado(text,int,numeric,text,text,text) from public, authenticated, anonymous;
grant execute on function bold_pago_aprobado(text,int,numeric,text,text,text) to bold_pagos;

-- 5) Beneficio: no gastar el código si la cuenta no existe
create or replace function canjear_beneficio(p_codigo text) returns json
language plpgsql security definer set search_path = public, auth, pg_temp as $$
declare u text := yo(); v text := upper(trim(coalesce(p_codigo,''))); m text[]; k beneficio_llave; c cuenta;
begin
  if u is null then raise exception 'Sin sesión'; end if;
  m := regexp_match(v, '^([A-Z]+[0-9]+)-([A-Z0-9]{6,16})-([0-9A-F]{12})$');
  if m is null then raise exception 'Código no válido'; end if;
  select * into k from beneficio_llave where prefijo = m[1];
  if k is null or upper(left(encode(hmac(m[1] || '-' || m[2], k.llave, 'sha256'), 'hex'), 12)) <> m[3] then raise exception 'Código no válido'; end if;
  if not exists (select 1 from cuenta where user_id = u) then raise exception 'Abra primero su cuenta en SkyNet Play'; end if;
  if exists (select 1 from beneficio_canje where codigo = v) then
    if exists (select 1 from beneficio_canje where codigo = v and user_id = u) then
      select * into c from cuenta where user_id = u;
      return json_build_object('ok', true, 'ya', true, 'pagado_hasta', c.pagado_hasta);
    end if;
    raise exception 'Este código ya fue usado en otra cuenta';
  end if;
  insert into beneficio_canje(codigo, user_id, meses) values (v, u, k.meses);
  update cuenta set pagado_hasta = (greatest(coalesce(pagado_hasta, current_date), current_date) + make_interval(months => k.meses))::date,
                    plan = coalesce(plan, 'skynet-play:egresado')
   where user_id = u returning * into c;
  insert into bitacora(quien, accion, detalle) values (u, 'beneficio', v);
  return json_build_object('ok', true, 'ya', false, 'pagado_hasta', c.pagado_hasta, 'meses', k.meses);
end $$;
revoke all on function canjear_beneficio(text) from public, anonymous;
grant execute on function canjear_beneficio(text) to authenticated;

-- 6) Defensa en profundidad e índices
revoke all on function yo(), soy_super() from public, anonymous;
grant execute on function yo(), soy_super() to authenticated;
revoke all on cuenta_vip, pantalla from public, anonymous;
create index if not exists moneda_mov_usuario on moneda_mov(user_id, motivo, creado);
create index if not exists sp_pedido_usuario on sp_pedido(user_id);
create index if not exists plataforma_bold_usuario on plataforma_bold(user_id);
create index if not exists beneficio_canje_usuario on beneficio_canje(user_id);
