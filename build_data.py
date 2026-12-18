import json, pathlib
root=pathlib.Path(__file__).parent
def rows(name):
    return [l.rstrip('\n').split('|') for l in (root/'research'/name).read_text().splitlines() if l.strip()]
events=[dict(type='event',date=r[0],time=r[1],title=r[2],summary=r[3],place=r[4],source=r[5],url=r[6]) for r in rows('bn-events.txt')]
photos=[dict(type='photo',date=r[0],time=r[1],title=r[2],caption=r[3],place=r[4],credit=r[5],license=r[6],url=r[7],img=r[8]) for r in rows('bn-photos.txt')]
videos=[dict(type='video',date=r[1],time=r[2],title=r[3],caption=r[4],source=r[5],url=r[6],youtube=r[7]) for r in rows('bn-media.txt')]
news=[dict(type=r[0],date=r[1],time=r[2],title=r[3],summary=r[4],source=r[5],url=r[6]) for r in rows('bn-news.txt')]
sources=[dict(type='archive',kind=r[0],title=r[1],summary=r[2],source=r[3],url=r[4],date='') for r in rows('bn-sources.txt')]
hasina=[]
for fn in ['bn-hasina-2009-2014.txt','bn-hasina-2015-2019.txt','bn-hasina-2020-2026.txt','bn-hasina-evidence.txt']:
    if (root/'research'/fn).exists():
        hasina += [dict(type='hasina',date=r[0],category=r[1],evidence=r[2],title=r[3],summary=r[4],source=r[5],url=r[6]) for r in rows(fn)]
data=dict(events=events,photos=photos,videos=videos,news=news,sources=sources,hasina=hasina)
(root/'data').mkdir(exist_ok=True)
(root/'data'/'data.js').write_text('window.ARCHIVE='+json.dumps(data,ensure_ascii=False,indent=1)+';\n')
(root/'data'/'archive.json').write_text(json.dumps(data,ensure_ascii=False,indent=1)+'\n')
print({k:len(v) for k,v in data.items()}, 'total', sum(len(v) for v in data.values()))
