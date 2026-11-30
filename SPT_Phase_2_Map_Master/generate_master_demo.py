"""Offline reference generator; never modifies the source inventory."""
import argparse, collections, json, math, pathlib, re, copy
P=pathlib.Path(__file__).parent
parser=argparse.ArgumentParser(); parser.add_argument('master',type=pathlib.Path); parser.add_argument('--output',type=pathlib.Path,required=True); parser.add_argument('--allow-total-area-proxy',action='store_true'); args=parser.parse_args()
D=json.loads((P/'dummy_data/dataset.json').read_text()); old={b['id']:b for b in D['blocks']}; master=json.loads(args.master.read_text()); assert isinstance(master,list) and master, 'Expected nonempty array of normalized master records'
blocks=[]; seen=set(); bydiv=collections.defaultdict(list)
for r in master:
 if r['estate']!='TNKE': continue
 key=r['compositeKey']; assert key=='|'.join(r[k] for k in ('estate','divisi','blok')) and key not in seen, f'Invalid/duplicate key {key}'
 assert re.fullmatch(r'[A-Za-z0-9 |_.\-/]+',key), f'Unsupported key for offline HTML {key}'
 m=re.fullmatch(r'DIVISI\s+(\d+)',r['divisi'],re.I); assert m, f'Unsupported division label {r["divisi"]}; adapt explicitly'
 area=float(r['areaHa']); assert math.isfinite(area) and area>0, f'Invalid master area {key}'
 proxy=r.get('productiveAreaHa') is None; assert not proxy or args.allow_total_area_proxy, f'Missing productive area {key}'
 prod=area if proxy else float(r['productiveAreaHa']); assert math.isfinite(prod) and 0<prod<=area, f'Invalid productive area {key}'
 b={'id':key,'division':int(m[1]),'estate':r['estate'],'divisi':r['divisi'],'blok':r['blok'],'block_key':key,'total_area_ha':area,'area_ha':prod,'area_basis':'total-area proxy' if proxy else 'productive area','synthetic':False}; blocks.append(b); bydiv[b['division']].append(b); seen.add(key)
assert blocks, 'No TNKE master rows'; blocks.sort(key=lambda b:b['id']); [v.sort(key=lambda b:b['id']) for v in bydiv.values()]
idx=collections.Counter()
for problem in D['problems']:
 d=old[problem['block_id']]['division']; assert bydiv[d], f'Reference division {d} absent; adapt allocations explicitly'
 b=bydiv[d][idx[d]%len(bydiv[d])]; idx[d]+=1; problem['block_id']=b['id']; problem['note']='Temuan simulasi pada '+b['id']+'; validasi kategori dan volume sebelum demo.'
 if problem['unit']=='ha': problem['volume']=min(problem['volume'],b['total_area_ha'])
curves=collections.defaultdict(list)
for r in D['production']: curves[r['block_id']].append(r)
templates=sorted(curves); out=[]
for i,b in enumerate(blocks):
 t=templates[i%len(templates)]
 for r in curves[t]:
  out.append({'block_id':b['id'],'month':r['month'],**{k:round(r[k]/old[t]['area_ha']*b['area_ha'],6) for k in ('actual_t','projection_t','potential_t')}})
D['blocks']=blocks; D['production']=out; D['master_basis']='normalized TNKE master export'; D['area_proxy']=any(b['area_basis']=='total-area proxy' for b in blocks)
assert len(out)==24*len(blocks) and len({(r['block_id'],r['month']) for r in out})==len(out)
assert all(r['block_id'] in seen and r['potential_t']>0 for r in out); assert all(r['block_id'] in seen for r in D['problems']); assert len(D['problems'])==42 and len(D['action_plans'])==38
args.output.mkdir(parents=True,exist_ok=False)
for k,v in D.items():
 if isinstance(v,list): (args.output/(k+'.json')).write_text(json.dumps(v,ensure_ascii=False,indent=2))
(args.output/'dataset.json').write_text(json.dumps(D,ensure_ascii=False,indent=2))
s=(P/'SPT_Operational_Prototype.html').read_text(); s,n=re.subn(r'(<script type="application/json" id="data">).*?(</script>)',lambda m:m[1]+json.dumps(D,ensure_ascii=False).replace('<','\\u003c')+m[2],s,count=1,flags=re.S); assert n==1,'Cannot locate embed'
s=s.replace('LAYOUT REFERENCE ONLY — synthetic blocks, not TNKE master. Generate against actual inventory before use.','DEMO — imported master inventory; synthetic transactions; provisional categories. '+('YPH total-area proxy (not official productive YPH).' if D['area_proxy'] else 'YPH uses supplied productive area.'))
(args.output/'SPT_Operational_Prototype.html').write_text(s)
(args.output/'VALIDATION_RESULTS.txt').write_text(f'PASS: {len(blocks)} supplied TNKE keys; {len(out)} unique monthly production records; 42 demo findings; 38 demo Action Plans. Productive area proxy: {D["area_proxy"]}. Source geometry, master authenticity, and official category mapping not validated by this utility.\n')
print((args.output/'VALIDATION_RESULTS.txt').read_text())
