import re,glob,json
o={}
for f in glob.glob('/root/.claude/projects/-home-claude/*.jsonl'):
    for l in open(f,errors='ignore'):
        if 'gebaeude_wohnungs_register' not in l:continue
        for m in re.finditer(r'(277\d{4})(?:\.\d+)?,(1(?:198|199|200)\d{3})(?:\.\d+)?,(10[1-8]0),(\d{0,4}),(\d*),(\d*),(\d*),([^\\\n<]*)',l):
            g=m.groups();o[g[:2]]=[int(g[0]),int(g[1]),int(g[2])]+[int(x) if x else None for x in g[3:7]]+[g[7].strip('" ')]
json.dump(list(o.values()),open('gwr.json','w'));print(len(o))
