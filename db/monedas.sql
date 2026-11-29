-- SkyNet Play · Monedas (solo para productos propios: SkyNet Originales)
-- Paquetes por Bold: skynet-play:monedas50 ($4.900), monedas120 ($9.900), monedas300 ($19.900)
-- Un SkyNet Original que no es gratis se desbloquea para siempre con 30 monedas (Plus los ve todos).
create table if not exists moneda_mov(
  id bigserial primary key, user_id text not null, delta int not null,
  motivo text, ref text, creado timestamptz not null default now());
create index if not exists moneda_mov_user on moneda_mov(user_id);
create table if not exists moneda_compra(
  user_id text not null, item text not null, precio int not null,
  creado timestamptz not null default now(), primary key(user_id, item));
alter table moneda_mov enable row level security;
alter table moneda_compra enable row level security;
revoke all on moneda_mov, moneda_compra from anonymous, authenticated;

create or replace function mis_monedas() returns json
language sql stable security definer set search_path = public, pg_temp as $$
  select json_build_object(
    'saldo', coalesce((select sum(delta) from moneda_mov where user_id = yo()), 0),
    'items', coalesce((select json_agg(item) from moneda_compra where user_id = yo()), '[]'::json))
$$;

create or replace function gastar_monedas(p_item text) returns json
language plpgsql security definer set search_path = public, pg_temp as $$
declare u text := yo(); pr int := 30; s int;
begin
  if u is null then raise exception 'sin sesion'; end if;
  if p_item !~ '^original:[a-z0-9-]{1,40}$' then return json_build_object('ok', false, 'error', 'item'); end if;
  perform pg_advisory_xact_lock(hashtext('monedas:' || u));
  if exists (select 1 from moneda_compra where user_id = u and item = p_item) then
    return json_build_object('ok', true, 'ya', true);
  end if;
  select coalesce(sum(delta), 0) into s from moneda_mov where user_id = u;
  if s < pr then return json_build_object('ok', false, 'error', 'saldo', 'saldo', s, 'precio', pr); end if;
  insert into moneda_mov(user_id, delta, motivo, ref) values (u, -pr, 'compra', p_item);
  insert into moneda_compra(user_id, item, precio) values (u, p_item, pr);
  return json_build_object('ok', true, 'saldo', s - pr);
end $$;
revoke all on function mis_monedas(), gastar_monedas(text) from public, anonymous;
grant execute on function mis_monedas(), gastar_monedas(text) to authenticated;

-- cobro: ahora también acredita paquetes de monedas
create or replace function bold_pago_aprobado(
  p_empresa text, p_meses int, p_valor numeric, p_referencia text, p_pago_id text, p_plan text default null
) returns json
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_meses int := 0; v_mon int := 0;
begin
  if exists (select 1 from plataforma_bold where pago_id = p_pago_id) then
    return json_build_object('ok', true, 'repetido', true);
  end if;
  if p_plan = 'skynet-play:anual' and p_valor >= 99000 then v_meses := 12;
  elsif p_plan = 'skynet-play:mensual' and p_valor >= 9900 * greatest(coalesce(p_meses,1),1) then v_meses := greatest(coalesce(p_meses,1),1);
  elsif p_plan = 'skynet-play:monedas50' and p_valor >= 4900 then v_mon := 50;
  elsif p_plan = 'skynet-play:monedas120' and p_valor >= 9900 then v_mon := 120;
  elsif p_plan = 'skynet-play:monedas300' and p_valor >= 19900 then v_mon := 300;
  end if;
  if v_meses > 0 and exists (select 1 from cuenta where user_id = p_empresa) then
    update cuenta set
      pagado_hasta = (greatest(coalesce(pagado_hasta, current_date), current_date) + make_interval(months => v_meses))::date,
      plan = p_plan
    where user_id = p_empresa;
  end if;
  if v_mon > 0 and exists (select 1 from cuenta where user_id = p_empresa) then
    insert into moneda_mov(user_id, delta, motivo, ref) values (p_empresa, v_mon, 'compra Bold', p_pago_id);
  end if;
  insert into plataforma_bold(pago_id, user_id, plan, meses, valor, referencia)
    values (p_pago_id, p_empresa, p_plan, p_meses, p_valor, p_referencia);
  return json_build_object('ok', true);
end $$;
revoke all on function bold_pago_aprobado(text,int,numeric,text,text,text) from public, authenticated, anonymous;
grant execute on function bold_pago_aprobado(text,int,numeric,text,text,text) to bold_pagos;
