-- SkyNet Play · eliminar la propia cuenta desde la app (requisito de Google Play)
-- Borra los datos de uso y el usuario de Neon Auth. Los registros de pagos
-- (moneda_compra, sp_pedido) se conservan por obligación contable, sin datos de uso.
create or replace function eliminar_cuenta_de(v_uid text) returns json
language plpgsql security definer set search_path = public, pg_temp as $$
declare v_correo text;
begin
  if v_uid is null then raise exception 'sin sesion'; end if;
  if exists(select 1 from superadmin where user_id = v_uid) then
    raise exception 'La cuenta del superadministrador no se puede eliminar desde la app';
  end if;
  select correo into v_correo from cuenta where user_id = v_uid;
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

create or replace function eliminar_mi_cuenta() returns json
language sql security definer set search_path = public, pg_temp as $$
  select eliminar_cuenta_de(yo())
$$;
revoke all on function eliminar_mi_cuenta() from public, anonymous;
grant execute on function eliminar_mi_cuenta() to authenticated;
