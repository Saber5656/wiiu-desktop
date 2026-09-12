"""Explicit, read-only connectivity probe. Does not pair or configure Sunshine."""
import argparse, ipaddress, json, socket, time
p=argparse.ArgumentParser();p.add_argument('host',help='Sunshine PC IPv4; only this host is probed');a=p.parse_args()
host=str(ipaddress.IPv4Address(a.host));out={'host':host,'note':'Open ports do not prove streaming/pairing works','ports':[]}
for port in [47984,47989,48010]:
 t=time.monotonic()
 try:
  with socket.create_connection((host,port),timeout=1):status='open'
 except OSError as e:status=type(e).__name__
 out['ports'].append({'port':port,'status':status,'durationMs':round((time.monotonic()-t)*1000,1)})
print(json.dumps(out,indent=2))
