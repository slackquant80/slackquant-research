"""Aggregate-only ADAA V2 target-history workbook, using the existing writer.
No publication rights, live execution authority, or model computation.
"""
import hashlib
import io
import json
import tempfile
import zipfile
from math import isfinite, fsum
from pathlib import Path
from xml.etree import ElementTree as ET

ASSETS=['QQQ','SPY','IWM','EEM','EFA','EWY','VGK','AGG','TIP','DBC','IEF','TLT','LQD','VNQ','GLD','HYG','SHY','BIL']
MEMBERS={'[Content_Types].xml','_rels/.rels','xl/workbook.xml','xl/_rels/workbook.xml.rels','xl/styles.xml','xl/worksheets/sheet1.xml','xl/worksheets/sheet2.xml'}
STATIC_SHA256={
    '[Content_Types].xml':'872ae384ee7cd076e1e86e9ddaca1f4e58aae381ab61b9275ff492fca481d235',
    '_rels/.rels':'f2f3948a1b6f661f2a5169a86b7029166acd4b79d7abfd37fa2b646fe302bfd6',
    'xl/workbook.xml':'093c36ba0165b6a42f34dc3aed4d0e1d3399ccac05346917f7681a746596ea18',
    'xl/_rels/workbook.xml.rels':'2372344717cc04fdf4983d6b5a2a815515cb851c5fcca40de351ff35dfdd63a2',
    'xl/styles.xml':'513eb4ec6dff825ae9031fe6c928fd6c002ff6e698130c0d9cb9a098207351d5',
}
NS={'x':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
HEADERS=['Status','Signal Month','Holding Month',*ASSETS]


def need(ok,code):
    if not ok:raise ValueError(code)


def digest(x):return hashlib.sha256(json.dumps(x,sort_keys=True,separators=(',',':'),allow_nan=False).encode('utf-8')).hexdigest()


def rows_and_meta(snap):
    rows=snap['portfolio_history_display'];c=snap['decision_clock']
    need(c['decision_state'] in ('OFFICIAL','TARGET_READY'),'XLSX_STATE')
    ready=c['decision_state']=='TARGET_READY';states=[r['Status'] for r in rows]
    pending=not ready and c.get('preview_status')=='NOT_ACTIVE'
    if pending:need(c.get('preview_pending_dependency')=='UNRATE_LAA_INFORMATION_STATE' and all(r['Preview_Target'] is r['Preview_Delta'] is None for r in snap['portfolio_state']),'XLSX_PENDING_PREVIEW')
    tail=['OFFICIAL'] if pending else ['OFFICIAL','TARGET_READY' if ready else 'PREVIEW']
    need(len(rows)>=len(tail) and states==['HISTORY']*(len(rows)-len(tail))+tail,'XLSX_STATE_ORDER')
    months=[r['Holding Month'] for r in rows]
    from datetime import date
    def after(m):
        d=date.fromisoformat(m+'-01');return f'{d.year+(d.month==12):04d}-{d.month%12+1:02d}'
    need(months==sorted(set(months)) and all(after(a)==b for a,b in zip(months,months[1:])) and months[-len(tail)]==c['executable_common_close'][:7],'XLSX_MONTHS')
    for r in rows:
        need(set(r)==set(HEADERS) and after(r['Signal Month'])==r['Holding Month'],'XLSX_SCOPE')
        w=[r[a] for a in ASSETS]
        need(all(type(v) in (int,float) and isfinite(v) and v>=0 for v in w) and abs(fsum(w)-1)<=1e-10,'XLSX_WEIGHT')
    ordered=list(reversed(rows))
    data=[HEADERS]+[[r[k] for k in HEADERS] for r in ordered]
    meta=[['Field','Value'],['Definition','ADAA integrated USD Core — aggregate ETF target history'],['History','Current-definition reconstructed targets; not an as-issued execution record.'],['Official','Effective target of the current executed holding period.'],['Preview','Pending: required unemployment-rate information used by LAA is not yet available.' if pending else 'Provisional next target; not an executed holding.'],['Target Ready','Completed next target awaiting its scheduled execution; excluded from realized performance.'],['Market through',c['market_data_through']],['Effective execution close',c['executable_common_close']],['Next scheduled execution',c['ready_execution_close'] or 'Not finalized'],['Completed through',c['canonical_performance_support_end']],['Authority','Research information only; no order or execution authority.'],['Rows',str(len(rows))]]
    return ordered,data,meta



def expected_sheet(rows,number):
    from xml.sax.saxutils import escape
    def col(n):
        s=''
        while n:n,r=divmod(n-1,26);s=chr(65+r)+s
        return s
    rr=[];widths=[11,12,12]+[9]*18 if number==1 else [27,96]
    for ri,row in enumerate(rows,1):
        cc=[]
        for ci,val in enumerate(row,1):
            ref=f'{col(ci)}{ri}'
            if number==1 and ri>1 and ci>=4:
                cc.append(f'<c r="{ref}" s="1"><v>{float(val):.16g}</v></c>')
            else:
                st=' s="2"' if ri==1 else ''
                cc.append(f'<c r="{ref}"{st} t="inlineStr"><is><t>{escape(str(val))}</t></is></c>')
        rr.append(f'<row r="{ri}">{"".join(cc)}</row>')
    cols='<cols>'+''.join(f'<col min="{i}" max="{i}" width="{w}" customWidth="1"/>' for i,w in enumerate(widths,1))+'</cols>'
    return ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane xSplit="3" ySplit="1" topLeftCell="D2" activePane="bottomRight" state="frozen"/></sheetView></sheetViews>'+cols+'<sheetData>'+''.join(rr)+'</sheetData></worksheet>').encode('utf-8')


def audit_workbook(raw,snap):
    _,data,meta=rows_and_meta(snap)
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        need(len(z.namelist())==len(MEMBERS) and set(z.namelist())==MEMBERS and z.testzip() is None,'XLSX_MEMBER_SCOPE')
        need(all(hashlib.sha256(z.read(n)).hexdigest()==pin for n,pin in STATIC_SHA256.items()),'XLSX_STATIC_TEMPLATE')
        need(not z.comment and all(not x.comment and not x.extra for x in z.infolist()),'XLSX_ZIP_METADATA')
        wb=ET.fromstring(z.read('xl/workbook.xml'))
        need([x.attrib['name'] for x in wb.findall('x:sheets/x:sheet',NS)]==['Portfolio History','Metadata'],'XLSX_SHEET_SCOPE')
        for i,expected in [(1,data),(2,meta)]:
            sheet=z.read(f'xl/worksheets/sheet{i}.xml')
            # Exact writer presentation, including XML envelope, attributes and all values.
            # This rejects hidden extra nodes/comments/metadata, not merely visible cells.
            need(sheet==expected_sheet(expected,i),'XLSX_SHEET_BYTES')
            root=ET.fromstring(sheet)
            rows=root.findall('x:sheetData/x:row',NS)
            need(len(rows)==len(expected) and not root.findall('.//x:f',NS),'XLSX_ROW_SCOPE')
            for row,values in zip(rows,expected):
                cells=row.findall('x:c',NS);need(len(cells)==len(values),'XLSX_COLUMNS')
                for cell,v in zip(cells,values):
                    t=cell.find('.//x:t',NS);n=cell.find('x:v',NS)
                    if type(v) in (int,float):need(n is not None and t is None and abs(float(n.text)-v)<=1e-10,'XLSX_NUMERIC_PARITY')
                    else:need(t is not None and n is None and t.text==str(v),'XLSX_TEXT_PARITY')
        for name in ('_rels/.rels','xl/_rels/workbook.xml.rels'):
            rel=ET.fromstring(z.read(name))
            need(all(x.get('TargetMode')!='External' and not x.get('Target','').startswith(('http:','https:','file:','/')) for x in rel),'XLSX_EXTERNAL_REL')
    return len(data)-1


def build_review_workbook(candidate,*,expected_snapshot,writer):
    """Return deterministic candidate bytes from independently pinned projection.

    Caller pins the existing ADAA writer source. No private workbook is copied.
    Only the generated aggregate worksheet and fixed public-shaped metadata remain.
    """
    need(candidate['contract']=='ADAA_PRIVATE_PUBLIC_SHAPED_SNAPSHOT_V2' and candidate['authority']=='SHADOW_ONLY' and candidate['release'] is False,'XLSX_CANDIDATE_AUTHORITY')
    snap=candidate['snapshot'];need(digest(snap)==candidate['snapshot_sha256']==expected_snapshot,'XLSX_SNAPSHOT_PIN')
    need(snap['snapshot_meta']['snapshot_class']=='SHADOW_ONLY' and snap['snapshot_meta']['validation_status']=='SHADOW_INPUT_ONLY','XLSX_SNAPSHOT_SCOPE')
    need(list(writer.ASSETS)==ASSETS,'XLSX_WRITER_ASSETS')
    rows,_,meta=rows_and_meta(snap)
    with tempfile.TemporaryDirectory(prefix='adaa_v2_xlsx_') as td:
        path=Path(td)/'history.xlsx';writer.write_xlsx(rows,path,shadow_only=True)
        out=io.BytesIO()
        with zipfile.ZipFile(path) as src,zipfile.ZipFile(out,'w') as dst:
            need(len(src.namelist())==len(MEMBERS) and set(src.namelist())==MEMBERS and src.testzip() is None,'XLSX_WRITER_SCOPE')
            for name in sorted(MEMBERS):
                raw=writer.sheet_xml(meta,set(),[27,96]).encode('utf-8') if name=='xl/worksheets/sheet2.xml' else src.read(name)
                info=zipfile.ZipInfo(name,date_time=(1980,1,1,0,0,0));info.create_system=3;info.external_attr=0o600<<16
                dst.writestr(info,raw,compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)
        raw=out.getvalue()
    audit_workbook(raw,snap)
    return raw
