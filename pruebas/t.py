import subprocess, json, uuid, sys
OK=0; FAIL=[]
def psql(sql, role=None, claims=None):
    pre='\\o /dev/null\n'
    if claims is not None:
        pre+="select set_config('request.jwt.claims', %s, false);\n" % ("'"+json.dumps(claims).replace("'","''")+"'")
    if role: pre+=f"set role {role};\n"
    pre+='\\o\n'
    r=subprocess.run(['su','postgres','-c','psql -d sp -At -q -v ON_ERROR_STOP=1'],input=pre+sql,capture_output=True,text=True)
    out=[l for l in r.stdout.strip().split('\n') if l]
    return (out[-1] if out else ''), r.stderr.strip()
def u(uid,email): return dict(sub=uid,email=email)
def rpc(user, fn):
    return psql(f"select {fn};", 'authenticated', user)
def check(name, cond, info=''):
    global OK
    if cond: OK+=1
    else: FAIL.append(f'{name}: {info}')
def sup(sql): return psql(sql)
