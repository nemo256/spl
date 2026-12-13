const I=new TextEncoder;function v(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,"")}let u=null;function C(t){if(!u){u=new Uint32Array(256);for(let l=0;l<256;l++){let m=l;for(let c=0;c<8;c++)m=m&1?3988292384^m>>>1:m>>>1;u[l]=m>>>0}}let o=4294967295;for(const l of t)o=u[(o^l)&255]^o>>>8;return(o^4294967295)>>>0}function S(t=new Date){const o=t.getHours()<<11|t.getMinutes()<<5|Math.floor(t.getSeconds()/2),l=t.getFullYear()-1980<<9|t.getMonth()+1<<5|t.getDate();return{time:o,date:l}}function $(t){const{time:o,date:l}=S(),m=[],c=[];let f=0;const n=e=>Uint8Array.of(e&255,e>>8&255),r=e=>Uint8Array.of(e&255,e>>8&255,e>>16&255,e>>>24&255);for(const e of t){const a=I.encode(e.name),s=typeof e.data=="string"?I.encode(e.data):e.data,i=C(s),p=[r(67324752),n(20),n(0),n(0),n(o),n(l),r(i),r(s.length),r(s.length),n(a.length),n(0),a,s],w=p.reduce((g,k)=>g+k.length,0);m.push(...p),c.push([r(33639248),n(20),n(20),n(0),n(0),n(o),n(l),r(i),r(s.length),r(s.length),n(a.length),n(0),n(0),n(0),n(0),r(0),r(f),a]),f+=w}const b=c.reduce((e,a)=>e+a.reduce((s,i)=>s+i.length,0),0),y=[r(101010256),n(0),n(0),n(t.length),n(t.length),r(b),r(f),n(0)],d=[...m,...c.flat(),...y],F=d.reduce((e,a)=>e+a.length,0),h=new Uint8Array(F);let x=0;for(const e of d)h.set(e,x),x+=e.length;return h}const E=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
<Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`,R=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`,A=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`,M=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<fonts count="3">
<font><sz val="11"/><color rgb="FF202027"/><name val="Calibri"/><family val="2"/></font>
<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/><family val="2"/></font>
<font><b/><sz val="11"/><color rgb="FF0A0A0C"/><name val="Calibri"/><family val="2"/></font>
</fonts>
<fills count="4">
<fill><patternFill patternType="none"/></fill>
<fill><patternFill patternType="gray125"/></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FF0A0A0C"/><bgColor indexed="64"/></patternFill></fill>
<fill><patternFill patternType="solid"><fgColor rgb="FFF6F6F8"/><bgColor indexed="64"/></patternFill></fill>
</fills>
<borders count="2">
<border><left/><right/><top/><bottom/><diagonal/></border>
<border><left/><right/><top/><bottom style="thin"><color rgb="FFE6E6EC"/></bottom><diagonal/></border>
</borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="6">
<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
<xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"><alignment vertical="top" wrapText="1"/></xf>
<xf numFmtId="0" fontId="0" fillId="3" borderId="1" xfId="0" applyFill="1" applyBorder="1"><alignment vertical="top" wrapText="1"/></xf>
<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"><alignment horizontal="center" vertical="top"/></xf>
<xf numFmtId="0" fontId="0" fillId="3" borderId="1" xfId="0" applyFill="1" applyBorder="1"><alignment horizontal="center" vertical="top"/></xf>
</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`,T=t=>{let o="";for(;t>0;){const l=(t-1)%26;o=String.fromCharCode(65+l)+o,t=Math.floor((t-1)/26)}return o},z=(t="Export")=>String(t).replace(/[\\/?*[\]:]/g," ").trim().slice(0,31)||"Export";function D(t,o,l){return o==null||o===""?`<c r="${t}" s="${l}"/>`:typeof o=="number"&&Number.isFinite(o)?`<c r="${t}" s="${l}"><v>${o}</v></c>`:`<c r="${t}" s="${l}" t="inlineStr"><is><t xml:space="preserve">${v(o)}</t></is></c>`}function U({sheetName:t="Export",columns:o,rows:l}){const m=Math.max(o.length,1),c=T(m),f=1+l.length,n=o.map((e,a)=>{const s=l.reduce((i,p)=>Math.max(i,String(p[a]??"").length),0);return Math.min(Math.max(e.width||Math.max(String(e.label||"").length+4,Math.min(s+2,52)),10),60)}),r=(e,a,s)=>`<row r="${e}"${s?` ht="${s}" customHeight="1"`:""}>${a.map((i,p)=>D(`${T(p+1)}${e}`,i.v,i.s)).join("")}</row>`,b=`<cols>${n.map((e,a)=>`<col min="${a+1}" max="${a+1}" width="${e}" customWidth="1"/>`).join("")}</cols>`,y=o.map(e=>({v:e.label,s:1})),d=l.map((e,a)=>{const s=a%2===1,i=e.map((p,w)=>{var g;return{v:p,s:((g=o[w])==null?void 0:g.align)==="center"?s?5:4:s?3:2}});return r(2+a,i)}),F=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>
<dimension ref="A1:${c}${Math.max(f,1)}"/>
<sheetViews><sheetView tabSelected="1" workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A2" sqref="A2"/></sheetView></sheetViews>
<sheetFormatPr defaultRowHeight="19"/>
${b}
<sheetData>
${r(1,y,26)}
${d.join(`
`)}
</sheetData>
<autoFilter ref="A1:${c}${Math.max(f,1)}"/>
<pageMargins left="0.35" right="0.35" top="0.5" bottom="0.5" header="0.2" footer="0.2"/>
<pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0" paperSize="9"/>
</worksheet>`,h=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<bookViews><workbookView xWindow="0" yWindow="0" windowWidth="22000" windowHeight="13000"/></bookViews>
<sheets><sheet name="${v(z(t))}" sheetId="1" r:id="rId1"/></sheets>
</workbook>`,x=$([{name:"[Content_Types].xml",data:E},{name:"_rels/.rels",data:R},{name:"xl/workbook.xml",data:h},{name:"xl/_rels/workbook.xml.rels",data:A},{name:"xl/styles.xml",data:M},{name:"xl/worksheets/sheet1.xml",data:F}]);return new Blob([x],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"})}export{U as buildXlsx,v as xlsxEscape};
