-- Beneficio de egresados (19 dic 2026): Plus gratis al instante con un código firmado.
-- AcademIA (portal del egresado) entrega un código EG6-<id>-<firma>; la firma es HMAC-SHA256 con una llave
-- que solo conocen AcademIA y esta base (tabla beneficio_llave, sin permisos para nadie). La llave NO va en este archivo.
create table if not exists beneficio_llave(prefijo text primary key, llave text not null, meses int not null);
alter table beneficio_llave enable row level security;
revoke all on beneficio_llave from public, anonymous, authenticated;

create table if not exists beneficio_canje(codigo text primary key, user_id text not null, meses int, creado timestamptz not null default now());
alter table beneficio_canje enable row level security;
revoke all on beneficio_canje from public, anonymous, authenticated;

create or replace function canjear_beneficio(p_codigo text) returns json
language plpgsql security definer set search_path = public, auth, pg_temp as $$
declare u text := yo(); v text := upper(trim(coalesce(p_codigo,''))); m text[]; k beneficio_llave; c cuenta;
begin
  if u is null then raise exception 'Sin sesión'; end if;
  m := regexp_match(v, '^([A-Z]+[0-9]+)-([A-Z0-9]{6,16})-([0-9A-F]{12})$');
  if m is null then raise exception 'Código no válido'; end if;
  select * into k from beneficio_llave where prefijo = m[1];
  if k is null or upper(left(encode(hmac(m[1] || '-' || m[2], k.llave, 'sha256'), 'hex'), 12)) <> m[3] then raise exception 'Código no válido'; end if;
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
-- Llave (se pone a mano en la consola de Neon, nunca aquí):
-- insert into beneficio_llave(prefijo, llave, meses) values ('EG6', '<llave>', 6);
