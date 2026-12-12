-- SkyNet Play · Canje de SkyCoins: 10% de descuento en el Plus (12 dic 2026)
-- Planes nuevos en el firmador: skynet-play:mensual-d10 = $8.910 (10 SkyCoins),
--                               skynet-play:anual-d10   = $89.100 (100 SkyCoins).
-- Los SkyCoins se descuentan SOLO cuando el pago se confirma; nunca bloquean el Plus
-- ni dejan el saldo en negativo (se descuenta como mucho lo que haya).

-- 1) Guardar el pedido antes de pagar (acepta los planes -d10 y exige saldo suficiente al abrir el pago)
create or replace function registrar_pedido(p_ref text, p_plan text) returns json
language plpgsql security definer set search_path = public, pg_temp as $$
declare u text := yo(); req int := 0; s int;
begin
  if u is null then raise exception 'Sin sesión'; end if;
  if p_ref !~ '^SGSKYNET-[0-9]+-[0-9a-f]+$'
     or p_plan !~ '^skynet-play:(mensual-d10|anual-d10|mensual|anual|monedas50|monedas120|monedas300)$' then
    raise exception 'Pedido no válido';
  end if;
  if p_plan = 'skynet-play:mensual-d10' then req := 10;
  elsif p_plan = 'skynet-play:anual-d10' then req := 100; end if;
  if req > 0 then
    select coalesce(sum(delta), 0) into s from moneda_mov where user_id = u;
    if s < req then raise exception 'Monedas insuficientes'; end if;
  end if;
  insert into sp_pedido(referencia, user_id, plan) values (p_ref, u, p_plan) on conflict (referencia) do nothing;
  return json_build_object('ok', true);
end $$;
revoke all on function registrar_pedido(text,text) from public, anonymous;
grant execute on function registrar_pedido(text,text) to authenticated;

-- 2) Aplicar el pago (reconoce los planes -d10, da el mes/año y descuenta los SkyCoins)
create or replace function bold_pago_aprobado(
  p_empresa text, p_meses int, p_valor numeric, p_referencia text, p_pago_id text, p_plan text default null
) returns json
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_meses int := 0; v_mon int := 0; v_plan text := nullif(p_plan, ''); v_base text; v_canje int := 0; s int;
begin
  if exists (select 1 from plataforma_bold where pago_id = p_pago_id) then
    return json_build_object('ok', true, 'repetido', true);
  end if;
  if v_plan is null then
    select plan into v_plan from sp_pedido where referencia = p_referencia and user_id = p_empresa;
  end if;
  if v_plan = 'skynet-play:anual' and p_valor >= 99000 then v_meses := 12;
  elsif v_plan = 'skynet-play:anual-d10' and p_valor >= 89100 then v_meses := 12; v_canje := 100;
  elsif v_plan = 'skynet-play:mensual' and p_valor >= 9900 * greatest(coalesce(p_meses,1),1) then v_meses := greatest(coalesce(p_meses,1),1);
  elsif v_plan = 'skynet-play:mensual-d10' and p_valor >= 8910 then v_meses := 1; v_canje := 10;
  elsif v_plan = 'skynet-play:monedas50' and p_valor >= 4900 then v_mon := 50;
  elsif v_plan = 'skynet-play:monedas120' and p_valor >= 9900 then v_mon := 120;
  elsif v_plan = 'skynet-play:monedas300' and p_valor >= 19900 then v_mon := 300;
  end if;
  v_base := replace(coalesce(v_plan, ''), '-d10', '');
  if v_meses > 0 and exists (select 1 from cuenta where user_id = p_empresa) then
    update cuenta set
      pagado_hasta = (greatest(coalesce(pagado_hasta, current_date), current_date) + make_interval(months => v_meses))::date,
      plan = v_base
    where user_id = p_empresa;
  end if;
  if v_mon > 0 and exists (select 1 from cuenta where user_id = p_empresa) then
    insert into moneda_mov(user_id, delta, motivo, ref) values (p_empresa, v_mon, 'compra Bold', p_pago_id);
  end if;
  if v_canje > 0 then
    select coalesce(sum(delta), 0) into s from moneda_mov where user_id = p_empresa;
    v_canje := least(v_canje, greatest(s, 0));
    if v_canje > 0 then
      insert into moneda_mov(user_id, delta, motivo, ref) values (p_empresa, -v_canje, 'canje Plus 10%', p_pago_id);
    end if;
  end if;
  insert into plataforma_bold(pago_id, user_id, plan, meses, valor, referencia)
    values (p_pago_id, p_empresa, v_plan, p_meses, p_valor, p_referencia);
  return json_build_object('ok', true);
end $$;
revoke all on function bold_pago_aprobado(text,int,numeric,text,text,text) from public, authenticated, anonymous;
grant execute on function bold_pago_aprobado(text,int,numeric,text,text,text) to bold_pagos;
