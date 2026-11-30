import json, pathlib, collections, datetime
p=pathlib.Path(__file__).parent
D=json.loads((p/'dummy_data/dataset.json').read_text()); B={b['id']:b for b in D['blocks']}; P={x['id']:x for x in D['problems']}; A=D['action_plans']; C={x['id'] for x in D['categories']}; U=D['updates']; R=D['production']; S=D['sampling']; cutoff=datetime.date.fromisoformat(D['as_of'])
assert len(B)==109 and len(P)==42 and len(A)==38 and len(C)==16
assert len({a['problem_id'] for a in A})==38 and all(a['problem_id'] in P for a in A)
assert all(x['block_id'] in B and x['category_id'] in C for x in P.values())
assert collections.Counter(a['status'] for a in A)=={'Dijadwalkan':4,'Dikerjakan':6,'Selesai':28}
active=[a for a in A if a['status']!='Selesai']; days=[(datetime.date.fromisoformat(a['deadline'])-cutoff).days for a in active]; assert (sum(d<0 for d in days),sum(0<=d<=7 for d in days),sum(d>7 for d in days))==(1,3,6)
for a in A:
 assert 0<=a['actual']<=a['target'] and max(u['actual'] for u in U if u['action_id']==a['id'])==a['actual']
 assert a['status']!='Selesai' or a['actual']==a['target']
p2={x['id'] for x in P.values() if B[x['block_id']]['division']==2}; a2=[a for a in A if a['problem_id'] in p2]; assert len(p2)==11 and len(a2)==10 and sum(a['status']=='Selesai' for a in a2)==7
assert len(R)==2616 and len({(x['block_id'],x['month']) for x in R})==2616 and all(x['block_id'] in B and x['potential_t']>0 for x in R)
assert collections.Counter(x['type'] for x in S)=={'Problem':12,'Action Plan':8} and collections.Counter(x['result'] for x in S)=={'Sesuai':17,'Perlu Koreksi':3}
for k,v in D.items():
 if isinstance(v,list):assert json.loads((p/'dummy_data'/f'{k}.json').read_text())==v
area=sum(x['area_ha'] for x in B.values()); monthly=[x for x in R if x['month']=='2026-09']; rolling=[x for x in R if x['month']>='2025-10']; print('PASS: record counts, foreign keys, status and deadline totals, division 2, sampling, production keys and split files')
for label,rows in [('Monthly',monthly),('Rolling 12 months',rolling)]:print(label, {k:round(sum(x[k] for x in rows)/area,2) for k in ['actual_t','projection_t','potential_t']})
