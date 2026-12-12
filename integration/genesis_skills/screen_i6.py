"""A necessary condition for an I.3 page pair to explain one labelled row.

Only reject a pair with a witness that rules out ALL operators and terminals.
XI still synthesizes the program and chooses the queries. No ranking, sampling
or fallback to a shorter prefix. No holdout, pool or transfer labels are used.
"""
from itertools import combinations
from math import comb
import time
import skills_i as sk
import skills_i3 as i3
from skill_graph import digest

def possible(values,y):
    # Terminals, min/max and predicates. Overaccepting is intentional.
    if y in (0,1) or y in values:
        return True
    for a in values:
        # Addition, both subtraction orders and absolute difference.
        if y-a in values or a-y in values or y+a in values:
            return True
        # y cannot be zero here. Integer multiplication is exact on this domain.
        if a!=0 and y%a==0 and y//a in values:
            return True
    return False

def supports(keys,columns,initial):
    return [set(row[:8])|{0,1,-1,2}|{columns[k][i] for k in keys}
            for i,row in enumerate(initial)]

class WindowView:
    """Reveal whole candidate pages only. Dependency resolution uses the owner."""
    def __init__(self,owner,keys):
        self.owner=owner
        self.visible=keys

    def keys(self,page_size=128):
        yield from self.visible

    def __getattr__(self,name):
        return getattr(self.owner,name)

def screen(g,initial,page_size=15,max_pairs=64,*,max_index_pairs=65536):
    t=time.monotonic()
    initial=[i3.observed_row(r,'numeric') for r in sk.array(initial,2,64)]
    size=sk.integer(page_size,1,(i3.BANK-1)//2)
    sk.integer(max_pairs,1,1000000)
    sk.integer(max_index_pairs,1,1000000)
    if i3.OPS!=['terminal','add','sub','mul','min','max','eq','lt','absdiff','ne'] or i3.RAW!=12:
        raise ValueError('Revalidate screen against the native grammar')
    keys=[]
    for k in g.keys():
        r=g.node(k)
        if r['representation'] in ('language','policy','probability'):continue
        if r['domain']=='numeric' or r['representation']=='expression':
            keys.append(k)
            if comb((len(keys)+size-1)//size,2)>max_index_pairs:
                raise ValueError('Presupuesto de índice agotado antes de hacer consultas')
    pages=[keys[i:i+size] for i in range(0,len(keys),size)]
    pairs=comb(len(pages),2)
    info=dict(eligible=len(keys),pages=len(pages),pairs=pairs,page_size=size,
              pair_budget=max_pairs,screened=False)
    if pairs<=max_pairs:
        return g,info
    # At most 65536 page pairs and 64 rows by default. Release column
    # vectors after indexing each page. Keep every page with any viable partner.
    values=[]
    for page in pages:
        columns=g.columns(page,[r[:8] for r in initial])
        values.append(supports(page,columns,initial))
    retained=set()
    failed=[]
    for left,right in combinations(range(len(pages)),2):
        for j,row in enumerate(initial):
            if not possible(values[left][j]|values[right][j],row[-1]):
                failed.append([left,right,j])
                break
        else:
            retained.update([left,right])
    if not retained:
        raise ValueError('Ningún par puede explicar los ejemplos iniciales')
    if comb(len(retained),2)>max_pairs:
        raise ValueError('El presupuesto no alcanza. Aporta ejemplos iniciales más informativos.')
    # Dropping entire pages preserves order, local slots and tie-breaking. All
    # pages except the original last one have exactly size entries.
    visible=[k for i in sorted(retained) for k in pages[i]]
    return WindowView(g,visible),dict(info,screened=True,ruled_out=len(failed),
          witnesses_sha256=digest(failed),retained_pages=sorted(retained),xi_pairs=comb(len(retained),2),
          index_ms=1000*(time.monotonic()-t))

