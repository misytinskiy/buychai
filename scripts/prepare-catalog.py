"""Read the source workbook, build an auditable SQL import. Never modifies XLSX."""
import json, zipfile, hashlib, re
from pathlib import Path
import xml.etree.ElementTree as ET
root=Path(__file__).resolve().parents[1]
source=root/'public/Ассортимент.xlsx'
ns={'s':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
with zipfile.ZipFile(source) as z:
    strings=[''.join(n.itertext()) for n in ET.fromstring(z.read('xl/sharedStrings.xml')).findall('s:si',ns)]
    rows=ET.fromstring(z.read('xl/worksheets/sheet1.xml')).findall('s:sheetData/s:row',ns)
    styles=ET.fromstring(z.read('xl/styles.xml'))
    xfs=styles.find('s:cellXfs',ns)
    fills=styles.find('s:fills',ns)
    print('Gray styles:',[(i,xfs[i].get('fillId'),ET.tostring(fills[int(xfs[i].get('fillId'))],encoding='unicode')) for i in [1,17,18]])
    data=[]; category=None
    headers={6:'Матча',18:'Белый чай',25:'Зелёный чай',32:'Улуны',42:'Красный чай',49:'Чёрный чай',53:'Пуэр',58:'Травы, цветы и сборы',79:'Аксессуары'}
    for row in rows:
        r=int(row.get('r')); cells={}; style=None
        for c in row.findall('s:c',ns):
            col=re.sub(r'\d','',c.get('r')); v=c.find('s:v',ns)
            value=strings[int(v.text)] if c.get('t')=='s' and v is not None else (v.text if v is not None else '')
            cells[col]=value
            if col=='A':style=c.get('s')
        if r in headers: category=headers[r];continue
        if not category or not cells.get('A','').strip():continue
        if r>94:continue
        data.append({'row':r,'category':category,'raw':cells,'retail':style not in ['1','17','18']})
assert len(data)==76, len(data)
(root/'supabase/seed/source.json').write_text(json.dumps({'file':source.name,'sha256':hashlib.sha256(source.read_bytes()).hexdigest(),'sheet':'Опт','products':data},ensure_ascii=False,indent=2))
print('Extracted',len(data),'retail',sum(p['retail'] for p in data))
