-- SkyNet Play: el receptor de Bold (tipo neon) no envía el plan; se guarda el pedido antes de pagar
create table if not exists sp_pedido(
  referencia text primary key,
  user_id    text not null,
  plan       text not null,
  creado     timestamptz not null default now()
);
alter table sp_pedido enable row level security;
revoke all on sp_pedido from public, authenticated, anonymous;

create or replace function registrar_pedido(p_ref text, p_plan text) returns json
language plpgsql security definer set search_path = public, pg_temp as $$
declare u text := yo();
begin
  if u is null then raise exception 'Sin sesión'; end if;
  if p_ref !~ '^SGSKYNET-[0-9]+-[0-9a-f]+$' or p_plan !~ '^skynet-play:(mensual|anual|monedas50|monedas120|monedas300)$' then
    raise exception 'Pedido no válido';
  end if;
  insert into sp_pedido(referencia, user_id, plan) values (p_ref, u, p_plan) on conflict (referencia) do nothing;
  return json_build_object('ok', true);
end $$;
revoke all on function registrar_pedido(text,text) from public, anonymous;
grant execute on function registrar_pedido(text,text) to authenticated;

create or replace function bold_pago_aprobado(
  p_empresa text, p_meses int, p_valor numeric, p_referencia text, p_pago_id text, p_plan text default null
) returns json
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_meses int := 0; v_mon int := 0; v_plan text := nullif(p_plan, '');
begin
  if exists (select 1 from plataforma_bold where pago_id = p_pago_id) then
    return json_build_object('ok', true, 'repetido', true);
  end if;
  if v_plan is null then
    select plan into v_plan from sp_pedido where referencia = p_referencia and user_id = p_empresa;
  end if;
  if v_plan = 'skynet-play:anual' and p_valor >= 99000 then v_meses := 12;
  elsif v_plan = 'skynet-play:mensual' and p_valor >= 9900 * greatest(coalesce(p_meses,1),1) then v_meses := greatest(coalesce(p_meses,1),1);
  elsif v_plan = 'skynet-play:monedas50' and p_valor >= 4900 then v_mon := 50;
  elsif v_plan = 'skynet-play:monedas120' and p_valor >= 9900 then v_mon := 120;
  elsif v_plan = 'skynet-play:monedas300' and p_valor >= 19900 then v_mon := 300;
  end if;
  if v_meses > 0 and exists (select 1 from cuenta where user_id = p_empresa) then
    update cuenta set
      pagado_hasta = (greatest(coalesce(pagado_hasta, current_date), current_date) + make_interval(months => v_meses))::date,
      plan = v_plan
    where user_id = p_empresa;
  end if;
  if v_mon > 0 and exists (select 1 from cuenta where user_id = p_empresa) then
    insert into moneda_mov(user_id, delta, motivo, ref) values (p_empresa, v_mon, 'compra Bold', p_pago_id);
  end if;
  insert into plataforma_bold(pago_id, user_id, plan, meses, valor, referencia)
    values (p_pago_id, p_empresa, v_plan, p_meses, p_valor, p_referencia);
  return json_build_object('ok', true);
end $$;
revoke all on function bold_pago_aprobado(text,int,numeric,text,text,text) from public, authenticated, anonymous;
grant execute on function bold_pago_aprobado(text,int,numeric,text,text,text) to bold_pagos;

-- aplicar el pago de prueba del 30 nov 2026 (CNPMM8ZPJEX9R, Plus mensual $9.900) que llegó sin plan
insert into sp_pedido(referencia, user_id, plan) values ('SGSKYNET-1796047316-708d18fb','dc3158d8-5f53-4bd7-84f7-b01b06c4d0f1','skynet-play:mensual') on conflict do nothing;
update cuenta set pagado_hasta = (greatest(coalesce(pagado_hasta, current_date), current_date) + interval '1 month')::date, plan = 'skynet-play:mensual'
  where user_id = 'dc3158d8-5f53-4bd7-84f7-b01b06c4d0f1' and exists (select 1 from plataforma_bold where pago_id = 'CNPMM8ZPJEX9R' and plan is null);
update plataforma_bold set plan = 'skynet-play:mensual' where pago_id = 'CNPMM8ZPJEX9R' and plan is null;
select user_id, plan, pagado_hasta from cuenta where user_id = 'dc3158d8-5f53-4bd7-84f7-b01b06c4d0f1';
