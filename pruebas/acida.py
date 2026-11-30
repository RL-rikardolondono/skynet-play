import sys; sys.path.insert(0,'/home/claude/pa-play')
from t import *
import json, uuid
sup("delete from moneda_mov; delete from moneda_compra; delete from perfil; delete from pantalla; delete from plataforma_bold; delete from sp_pedido; delete from cuenta; delete from superadmin;")
C={}
nombres=[('c1','pequeno.pc@prueba.test','Ana Pérez'),('c2','familia.grande@prueba.test','María José Núñez de la Peña Castañeda Gómez'),
         ('c3','celular@prueba.test','Luis'),('c4','se.equivoca@prueba.test',''),('c5','no.paga@prueba.test','Pedro')]
for k,mail,nom in nombres:
    C[k]=u(str(uuid.uuid4()),mail)
    o,e=rpc(C[k], f"mi_cuenta('{nom}','v1 2026-11-30','disp-{k}')")
    j=json.loads(o) if o else {}
    check(f'{k} registro', j.get('estado')=='gratis' and j.get('nueva') is True, o+e)
    o,e=rpc(C[k], "count(*) from perfil")
    check(f'{k} perfil principal', o=='1', o+e)
# nombre largo con ñ
o,e=rpc(C['c2'],"mi_cuenta()"); check('c2 nombre con ñ', 'Núñez' in o, o)
# nombre vacío
o,e=rpc(C['c4'],"mi_cuenta()"); j=json.loads(o); check('c4 nombre vacío queda null', j['nombre'] is None, o)
# segunda cuenta con mismo gmail normalizado / mismo equipo -> sin_prueba
dup=u(str(uuid.uuid4()),'Pequeno.PC+otra@prueba.test')
o,e=rpc(dup,"mi_cuenta('x',null,'disp-otro')"); check('correo repetido sin prueba', json.loads(o)['sin_prueba'] is True, o)
# perfiles: hasta 6, avatares altos (hasta 51)
for i in range(5):
    o,e=psql(f"insert into perfil(user_id,nombre,avatar) values ('{C['c2']['sub']}','Hijo {i}',{45+i}) returning id;",'authenticated',C['c2'])
    check(f'c2 perfil avatar {45+i}', not e, e[:120])
o,e=psql(f"insert into perfil(user_id,nombre,avatar) values ('{C['c2']['sub']}','Séptimo',3);",'authenticated',C['c2'])
check('máximo 6 perfiles', 'Máximo 6' in e, e[:120])
# nombre de perfil vacío y largo
o,e=psql(f"insert into perfil(user_id,nombre) values ('{C['c4']['sub']}','');",'authenticated',C['c4']); check('perfil nombre vacío rechazado', bool(e), e)
o,e=psql(f"insert into perfil(user_id,nombre) values ('{C['c4']['sub']}','{'x'*25}');",'authenticated',C['c4']); check('perfil nombre >20 rechazado', bool(e), e)
# aislamiento: c1 no ve perfiles ni cuenta de c2, no puede insertar perfil a nombre de otro
o,e=rpc(C['c1'],f"count(*) from perfil where user_id='{C['c2']['sub']}'"); check('aislamiento perfiles', o=='0', o)
o,e=rpc(C['c1'],"count(*) from cuenta"); check('aislamiento cuentas', o=='1', o)
o,e=psql(f"insert into perfil(user_id,nombre) values ('{C['c2']['sub']}','intruso');",'authenticated',C['c1']); check('no inserta perfil ajeno', bool(e), e[:80])
o,e=psql(f"update perfil set nombre='hack' where user_id='{C['c2']['sub']}' returning 1;",'authenticated',C['c1']); check('no cambia perfil ajeno', o=='' , o)
# no puede volverse plus a mano
o,e=psql(f"update cuenta set pagado_hasta='2030-01-01' where user_id='{C['c1']['sub']}';",'authenticated',C['c1']); check('cuenta no editable', bool(e), e[:80])
o,e=psql("select bold_pago_aprobado('x',1,9900,'r','p','skynet-play:mensual');",'authenticated',C['c1']); check('bold solo receptor', bool(e), e[:80])
o,e=rpc(C['c1'],"sa_cuentas()"); check('sa_cuentas solo super', 'No autorizado' in e, e[:80])
o,e=rpc(C['c1'],"sa_marcar('x','interna','y')"); check('sa_marcar solo super', 'No autorizado' in e, e[:80])
o,e=psql("select * from plataforma_bold;",'authenticated',C['c1']); check('pagos no visibles', bool(e) or o=='', e[:60])
o,e=psql("select * from sp_pedido;",'authenticated',C['c1']); check('pedidos no visibles', bool(e), e[:60])
o,e=psql("select * from moneda_mov;",'authenticated',C['c1']); check('movimientos no visibles', bool(e), e[:60])
# pantallas gratis 1
o1,_=rpc(C['c3'],"pantalla_latido('tel','Celular')"); o2,_=rpc(C['c3'],"pantalla_latido('tv','TV')")
check('gratis 1 pantalla', json.loads(o1)['ok'] and not json.loads(o2)['ok'], o1+o2)
rpc(C['c3'],"pantalla_fin('tel')"); o2,_=rpc(C['c3'],"pantalla_latido('tv','TV')"); check('al cerrar entra otra', json.loads(o2)['ok'], o2)
# PAGOS: c1 mensual, c2 anual, c3 monedas, c4 pedido ajeno/valor bajo, c5 vencido
def pedido(k,ref,plan):
    return rpc(C[k],f"registrar_pedido('{ref}','{plan}')")
o,e=pedido('c1','SGSKYNET-1000-aa01','skynet-play:mensual'); check('c1 pedido', '"ok" : true' in o or '"ok":true' in o.replace(' ',''), o+e)
o,e=psql(f"select bold_pago_aprobado('{C['c1']['sub']}',1,9900,'SGSKYNET-1000-aa01','PAGO1',null);",'bold_pagos'); check('c1 pago', 'true' in o, o+e)
o,e=rpc(C['c1'],"mi_cuenta()"); j=json.loads(o); check('c1 plus 1 mes', j['estado']=='plus', o)
c1hasta=j['pagado_hasta']
o,e=psql(f"select bold_pago_aprobado('{C['c1']['sub']}',1,9900,'SGSKYNET-1000-aa01','PAGO1',null);",'bold_pagos'); check('pago repetido no suma', 'repetido' in o, o)
o,e=rpc(C['c1'],"mi_cuenta()"); check('sigue misma fecha', json.loads(o)['pagado_hasta']==c1hasta, o)
# renovación suma desde la fecha vigente
pedido('c1','SGSKYNET-1001-aa02','skynet-play:mensual'); psql(f"select bold_pago_aprobado('{C['c1']['sub']}',1,9900,'SGSKYNET-1001-aa02','PAGO1b',null);",'bold_pagos')
o,e=rpc(C['c1'],"mi_cuenta()"); check('renovación suma', json.loads(o)['pagado_hasta']>c1hasta, o)
o,e=sup(f"select pagado_hasta - current_date from cuenta where user_id='{C['c1']['sub']}'"); check('renovación ~2 meses', 58<=int(o)<=62, o)
pedido('c2','SGSKYNET-1002-bb01','skynet-play:anual'); psql(f"select bold_pago_aprobado('{C['c2']['sub']}',1,99000,'SGSKYNET-1002-bb01','PAGO2',null);",'bold_pagos')
o,e=sup(f"select pagado_hasta - current_date from cuenta where user_id='{C['c2']['sub']}'"); check('anual 12 meses', 364<=int(o)<=366, o)
# plus 2 pantallas
o1,_=rpc(C['c2'],"pantalla_latido('a')"); o2,_=rpc(C['c2'],"pantalla_latido('b')"); o3,_=rpc(C['c2'],"pantalla_latido('c')")
check('plus 2 pantallas', json.loads(o1)['ok'] and json.loads(o2)['ok'] and not json.loads(o3)['ok'], o1+o2+o3)
# monedas c3
pedido('c3','SGSKYNET-1003-cc01','skynet-play:monedas120'); psql(f"select bold_pago_aprobado('{C['c3']['sub']}',1,9900,'SGSKYNET-1003-cc01','PAGO3',null);",'bold_pagos')
o,e=rpc(C['c3'],"mis_monedas()"); check('monedas 120', '"saldo" : 120' in o or '"saldo":120' in o.replace(' ',''), o)
o,e=rpc(C['c3'],"mi_cuenta()"); check('monedas no dan plus', json.loads(o)['estado']=='gratis', o)
for i in range(4):
    o,e=rpc(C['c3'],f"gastar_monedas('original:obra-{i}')")
check('4 originales con 120', 'saldo' in o and '0' in o, o)
o,e=rpc(C['c3'],"gastar_monedas('original:obra-9')"); check('sin saldo', 'saldo' in o and 'false' in o, o)
o,e=rpc(C['c3'],"gastar_monedas('original:obra-1')"); check('ya comprado no cobra', '"ya"' in o, o)
o,e=rpc(C['c3'],"gastar_monedas('canal:x')"); check('item inválido', 'item' in o, o)
# c4: pedido con plan falso / referencia mala; valor menor; pedido de otro
o,e=pedido('c4','SGSKYNET-1004-dd01','skynet-play:anual-gratis'); check('plan falso rechazado', 'no válido' in e, e[:80])
pedido('c4','SGSKYNET-1004-dd02','skynet-play:anual'); psql(f"select bold_pago_aprobado('{C['c4']['sub']}',1,9900,'SGSKYNET-1004-dd02','PAGO4',null);",'bold_pagos')
o,e=rpc(C['c4'],"mi_cuenta()"); check('valor menor no da anual', json.loads(o)['estado']=='gratis', o)
# pedido registrado por c4 pero pagado con empresa=c5 -> no aplica a c5
pedido('c4','SGSKYNET-1004-dd03','skynet-play:anual'); psql(f"select bold_pago_aprobado('{C['c5']['sub']}',1,99000,'SGSKYNET-1004-dd03','PAGO5',null);",'bold_pagos')
o,e=rpc(C['c5'],"mi_cuenta()"); check('pedido de otro no aplica', json.loads(o)['estado']=='gratis', o)
# c4 registra el mismo pedido dos veces con otro plan (no cambia)
pedido('c4','SGSKYNET-1004-dd02','skynet-play:mensual'); o,e=sup("select plan from sp_pedido where referencia='SGSKYNET-1004-dd02'"); check('pedido no se reescribe', o=='skynet-play:anual', o)
# c5 vencido: plus ayer -> gratis; vence hoy -> plus
sup(f"update cuenta set pagado_hasta=current_date where user_id='{C['c5']['sub']}'"); o,_=rpc(C['c5'],"mi_cuenta()"); check('último día sigue plus', json.loads(o)['estado']=='plus', o)
sup(f"update cuenta set pagado_hasta=current_date-1 where user_id='{C['c5']['sub']}'"); o,_=rpc(C['c5'],"mi_cuenta()"); check('vencido pasa a gratis', json.loads(o)['estado']=='gratis', o)
pedido('c5','SGSKYNET-1005-ee01','skynet-play:mensual'); psql(f"select bold_pago_aprobado('{C['c5']['sub']}',1,9900,'SGSKYNET-1005-ee01','PAGO6',null);",'bold_pagos')
o,e=sup(f"select pagado_hasta - current_date from cuenta where user_id='{C['c5']['sub']}'"); check('reactivar cuenta desde hoy', 28<=int(o)<=31, o)
# superadmin
sup(f"insert into superadmin values ('{C['c1']['sub']}','pequeno.pc@prueba.test')")
o,e=rpc(C['c1'],"json_array_length(sa_cuentas())"); check('super ve cuentas', o=='6', o+e)
o,e=rpc(C['c1'],"sa_marcar('{0}','bloquear','')".format(C['c4']['sub'])); check('motivo obligatorio', 'motivo' in e, e[:80])
rpc(C['c1'],"sa_marcar('{0}','bloquear','prueba de bloqueo')".format(C['c4']['sub']))
o,_=rpc(C['c4'],"mi_cuenta()"); j=json.loads(o); check('bloqueada con motivo', j['estado']=='bloqueada' and j['motivo']=='prueba de bloqueo', o)
rpc(C['c1'],"sa_marcar('{0}','desbloquear','listo')".format(C['c4']['sub'])); o,_=rpc(C['c4'],"mi_cuenta()"); check('desbloqueada', json.loads(o)['estado']=='gratis', o)
rpc(C['c1'],"sa_marcar('{0}','interna','familia')".format(C['c4']['sub'])); o,_=rpc(C['c4'],"mi_cuenta()"); check('interna', json.loads(o)['estado']=='interna', o)
o,e=rpc(C['c1'],"json_array_length(sa_pagos())"); check('super ve pagos', int(o or 0)>=6, o+e)
# sin sesión
o,e=psql("select mi_cuenta();",'authenticated',{}); check('sin sesión rechaza', 'Sin sesi' in e, e[:60])
o,e=psql("select registrar_pedido('SGSKYNET-1-a','skynet-play:mensual');",'anonymous',{}); check('anónimo no registra pedido', bool(e), e[:60])
import t
print('OK', t.OK, 'FALLAS', len(FAIL)); [print(' -',f) for f in FAIL]
