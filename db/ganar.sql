-- SkyNet Play · Ganar SkyCoins (20 dic 2026, decisión del señor: se ganan usando la app y también por pagar Plus)
-- Entrar cada día: +1 · Reto del día de la Trivia: +2 (una vez al día) · Invitar a un amigo que crea su cuenta: +10 (y el amigo +5)
-- Premio por pagar Plus: mensual +5, anual +60 (trigger sobre plataforma_bold; nunca bloquea un pago)
alter table cuenta add column if not exists invito text;

create or replace function ganar_monedas(p_tipo text) returns json
language plpgsql security definer set search_path = public, pg_temp as $$
declare u text := yo(); n int; hoy date := (now() at time zone 'America/Bogota')::date;
begin
  if u is null then raise exception 'Sin sesión'; end if;
  if p_tipo = 'diario' then n := 1; elsif p_tipo = 'trivia' then n := 2; else return json_build_object('ok', false); end if;
  perform pg_advisory_xact_lock(hashtext('monedas:' || u));
  if exists (select 1 from moneda_mov where user_id = u and motivo = 'gana:' || p_tipo and (creado at time zone 'America/Bogota')::date = hoy) then
    return json_build_object('ok', true, 'ganadas', 0);
  end if;
  insert into moneda_mov(user_id, delta, motivo, ref) values (u, n, 'gana:' || p_tipo, hoy::text);
  return json_build_object('ok', true, 'ganadas', n);
end $$;

create or replace function mi_codigo() returns text
language sql stable security definer set search_path = public, pg_temp as $$
  select upper(left(encode(digest(yo(), 'sha256'), 'hex'), 8))
$$;

create or replace function usar_invitacion(p_codigo text) returns json
language plpgsql security definer set search_path = public, pg_temp as $$
declare u text := yo(); c cuenta; inv text;
begin
  if u is null then raise exception 'Sin sesión'; end if;
  select * into c from cuenta where user_id = u;
  if c is null or c.invito is not null or c.creado < now() - interval '3 days' then return json_build_object('ok', false, 'motivo', 'no_aplica'); end if;
  select user_id into inv from cuenta where upper(left(encode(digest(user_id, 'sha256'), 'hex'), 8)) = upper(trim(coalesce(p_codigo, ''))) limit 1;
  if inv is null or inv = u then return json_build_object('ok', false, 'motivo', 'codigo'); end if;
  -- contra trampas: el invitado no puede repetir correo ni equipo de otra cuenta, y máximo 20 invitaciones pagadas por mes
  if exists (select 1 from cuenta x where x.user_id <> u and (x.correo_norm = c.correo_norm or (c.disp is not null and x.disp = c.disp))) then
    update cuenta set invito = inv where user_id = u; return json_build_object('ok', false, 'motivo', 'repetida'); end if;
  if (select count(*) from moneda_mov where user_id = inv and motivo = 'gana:invitacion' and creado > now() - interval '30 days') >= 20 then
    update cuenta set invito = inv where user_id = u; return json_build_object('ok', false, 'motivo', 'tope'); end if;
  update cuenta set invito = inv where user_id = u;
  insert into moneda_mov(user_id, delta, motivo, ref) values (inv, 10, 'gana:invitacion', u), (u, 5, 'gana:invitado', inv);
  return json_build_object('ok', true, 'ganadas', 5);
end $$;

revoke all on function ganar_monedas(text), mi_codigo(), usar_invitacion(text) from public, anonymous;
grant execute on function ganar_monedas(text), mi_codigo(), usar_invitacion(text) to authenticated;

create or replace function premio_pago_plus() returns trigger
language plpgsql security definer set search_path = public, pg_temp as $$
declare n int := 0;
begin
  begin
    if new.plan like 'skynet-play:anual%' and new.valor >= 89100 then n := 60;
    elsif new.plan like 'skynet-play:mensual%' and new.valor >= 8910 then n := 5; end if;
    if n > 0 and exists (select 1 from cuenta where user_id = new.user_id) then
      insert into moneda_mov(user_id, delta, motivo, ref) values (new.user_id, n, 'gana:pago', new.pago_id);
    end if;
  exception when others then null; -- nunca bloquear un pago
  end;
  return new;
end $$;
drop trigger if exists t_premio_pago on plataforma_bold;
create trigger t_premio_pago after insert on plataforma_bold for each row execute function premio_pago_plus();
