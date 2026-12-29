import s from "./audience.module.css";

const lime = "var(--brand)";
const paper = "var(--background)";
const ink = "currentColor";

function Tree({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path fill={lime} d="M-5-85q-15 9-20-4-16 4-16-10-13-4-7-16-12-10 1-20-5-12 5-14-4-14 10-15-1-15 12-13 5-16 16-10 11-20 22 0 14-6 15 11 16-2 13 15 15 6 6 19 11 10 0 20 6 14-7 19 1 14-14 11-6 12-17 4Z"/>
      <path fill="none" strokeWidth="2.7" d="M0-15v-143M0-74l-26-43-10-4m10 4-2-16M0-97l28-31 3-14m-3 14 10-3M0-124l-12-16-1-12m13 14 11-15"/>
      <path d="m-15-21 30-2v21L-3 0l-12-3Zm12 21v-20l18-3"/>
    </g>
  );
}

function Planter({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path fill={lime} d="M-9-20q-17-9-8-18-6-10 5-11 1-12 10-10 10-13 15 4 12 0 7 12 10 5-3 20ZM0-18l-2-24m2 13 9-13M0-27l-10-9"/>
      <path d="M-17-23 16-25V-2L-8 0l-9-2Zm9 23v-22l24-3"/>
    </g>
  );
}

function Person({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} fill={ink}>
      <path d="M-3-68q-5-11 4-11 7 0 4 7l2 3-4 1-1 3q6 4 6 17l6 16-3 1-6-13 6 23H7l9 17 5 1v2h-9L0-21-12-4l5 2v2l-11-1 10-21-4-1 4-28-7 17-2-1 8-26Z"/>
      <path d="m-4-61-4 22" stroke={paper} strokeWidth=".8"/>
    </g>
  );
}

function Lamp({ x, y, drop = 38 }: { x: number; y: number; drop?: number }) {
  return <g transform={`translate(${x} ${y + drop})`} fill={ink}>
    <path d={`M0 ${-drop}V0M-9 7Q0-8 9 7Z`}/>
    <path className={s.light} stroke="none" fill={lime} d="M-8 9H8L26 47H-26Z"/>
  </g>;
}

function Terrace({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy="-32" rx="30" ry="3"/>
      <path d="M0-29V0m-12 0h24M-8-36h7v4h-7Zm12-1h7l-1 5H5Z"/>
      {[-1,1].map(side => <g key={side} transform={`scale(${side} 1)`}>
        <path d="M20 0l3-19h19l4-21h-8v19M42-19l2 19M25-18l-1 18"/>
        <path fill={ink} d="M26-48q-4-9 3-10 8 0 4 10l-2 3q8 3 7 25H21L15-4l-6 1 7-21 10-1v-10l-5 5-8-6 1-2 7 4Z"/>
      </g>)}
    </g>
  );
}

function Balcony({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y})`}>
    <path d="M0 0h34v57H0Z"/><path fill={lime} d="M4 4h26v50H4ZM17 4v50"/>
    <path d="M-4 38h42v3H-4ZM-4 55h42v4H-4Z"/>
    {Array.from({length:9},(_,i)=><path key={i} d={`M${i*4.5-1} 41v14`}/>)}
  </g>;
}

function Cafe() {
  return (
    <g>
      <path d="M65 728V497l58-29h204v239l-204 19Z M123 468v258M65 570l58-21h204v11H123l-58 20Z"/>
      <path d="m61 492 62-28h213l-9 16H123l-58 29ZM63 501l60-28h207M123 464v16"/>
      <path fill={lime} d="M83 523l19-9v38l-19 6ZM92 519v36"/>
      {[160,214,267].map(x=><path key={x} transform={`translate(${x} 501)`} d="M0 0h34v47H0Z M4 3h26v40H4ZM17 3v40" fill={lime} fillRule="evenodd"/>)}
      <path d="M144 724V581h180v126ZM177 720V612h126v98M154 625h15v66h-15ZM177 678l126-6v37l-126 13Z"/>
      <Lamp x={208} y={606} drop={24}/><Lamp x={262} y={606} drop={24}/>
      <path fill={ink} d="M208 676v-17h43v17h-5v-12h-33v12Z"/>
      <path d="M215 658v-7h7v7m4 0v-7h7v7m4 0v-7h7v7m-25 9h16l-2 7h-12Zm42-2h7v7h-7Zm10 0h7v7h-7Z"/>
      <path className={s.canopy} fill={lime} d="M135 566h170l34 33v12H165v-12Zm30 33h174"/>
      <Terrace x={255} y={737}/><Tree x={64} y={742}/><Planter x={149} y={740}/><Person x={116} y={752}/>
    </g>
  );
}

function Bar() {
  return <g>
    <path d="M328 714V518l118-26 45 7v203Z"/>
    <path fill="url(#street-slats)" d="M339 560v-22l23-20 129-19v60Z"/>
    <path d="M364 712V560h122v140Zm0-56 125-6v7l-125 7Z"/>
    {[391,426,461].map(x=><g key={x}>
      <Lamp x={x} y={560} drop={28}/>
      <path transform={`translate(${x} ${677-(x-391)*.08})`} d="M-11 0h22v4h-22Zm4 4-4 38M7 4l4 38M-9 30H9"/>
    </g>)}
    {[625,653].map(y=><g key={y} transform={`translate(377 ${y})`}>
      <path d="M0 0h51" strokeWidth="3"/>
      {[6,15,24,33,42].map(x=><path key={x} fill={ink} d={`M${x} 0v-10l2-3v-5h1v5l2 3V0Z`}/>)}
    </g>)}
    <path fill={ink} d="M459 630q-5-8 3-8 7 0 5 10l-3 2q15 2 13 32l-18 3-4 19-5 1 3-24 9-4v-12l-8 7h-12v-3l11-2 9-14Z"/>
    <Planter x={338} y={726}/>
  </g>;
}

function Restaurant() {
  return <g>
    {[458,508,552,681,723].map(x=><g key={x} transform={`translate(${x} 440)`}>
      <path fill={lime} d="M-29 16q-9-13 2-15-4-10 10-9 0-9 9-8 5-16 17-6 12-8 15 6 15-2 11 16L25 16Z"/>
    </g>)}
    <path d="M431 496v-31l59-25h272v240l-271 22V499Z"/>
    <path d="m428 463 62-24h272l-5 12H490l-59 22ZM490 439v57m0-18h272v5H490Z"/>
    {Array.from({length:12},(_,i)=><path key={i} d={`M${505+i*22} 465h10v6h-2v5h-6v-5h-2Z`}/>)}
    {[540,621,703].map(x=><g key={x} transform={`translate(${x} 549)`}>
      <path d="M-33 128V0a33 39 0 0 1 66 0v128ZM-39-9a39 39 0 0 1 78 0" fill="none"/>
      <path fill={lime} d="M-32 0a32 38 0 0 1 64 0Z"/>
      <path d="M0-38V91M-35 0H35" strokeWidth="2.5"/>
      <Lamp x={0} y={0} drop={33}/>
      <path d="M-26 139V95l52-3v43Zm6-44v-9h11v8m12-1v-8h8v8m4-1v-10h7v10"/>
    </g>)}
    <Planter x={521} y={713}/><Terrace x={625} y={705}/>
    <Tree x={729} y={688} scale={.56}/>
    <path d="m692 691-5-37h8l3 19h15l2 18m-17-18-2 18m44-1 6-36h-8l-3 18h-13l-2 19m-1-29v28"/>
    <ellipse cx="718" cy="662" rx="21" ry="3"/>
  </g>;
}

function Lounge() {
  return <g>
    <path d="M762 678V477l44-16 125-22 47 7v214Z"/>
    <path fill="url(#street-slats)" d="M763 519v-23l41-28 166-22v65Z"/>
    <path d="M788 518v139l179-10V512ZM788 545l179-4M854 516v136m62-139v137" fill="none" strokeWidth="3"/>
    <path d="M837 627v-33a25 25 0 0 1 50-4" fill="none"/>
    <Lamp x={887} y={582} drop={2}/>
    {[798,866].map(x=><path key={x} transform={`translate(${x} 649)`} fill={lime} d="M0 0v-28q0-6 6-6h44q8 0 8 8v26Zm0-22h12v21m46-21H46v21M12-12h34"/>)}
    <path d="M789 653l179-5v13l-179 15Z"/>
    <Planter x={949} y={649}/><Person x={780} y={694} flip/>
  </g>;
}

function Hotel() {
  return <g>
    <path d="M929 439v-74l52-24h211v298l-211 21V446Z M981 341v105"/>
    <path fill={lime} d="M949 386l17-7v50l-17 5ZM957 383v48"/>
    {[1004,1137].map(x=><path key={x} fill={lime} d={`M${x-20} 326v-14q-5-8 6-8 2-9 9-5 7-12 13 0 11-2 10 10 7 4 3 17Z`}/>)}
    <path fill="url(#street-slats)" d="M981 318h191v18H981Z"/>
    <path d="m919 363 62-30h222l-10 16H981l-52 29ZM924 370l57-29h216M981 333v16M982 358h210"/>
    {[1010,1073,1136].map(x=><g key={x}><Balcony x={x} y={374}/><Balcony x={x} y={450}/></g>)}
    <path d="M982 531h210m-181-9h163l-8 9h-149ZM1042 655v-90h109v83Z"/>
    <path fill={lime} d="M1064 652v-85h56v84Zm28-85v84"/>
    <path strokeWidth="3" d="M1086 609v10m12-10v10"/>
    <path className={s.canopy} fill={lime} d="M1040 570a55 42 0 0 1 110 0Z"/>
    <Planter x={1005} y={667}/><Planter x={1176} y={657}/>
    <g transform="translate(1136 659)" fill={ink}>
      <circle cy="-67" r="5"/><path d="M-4-60h9l6 18-4 5 2 37H3L0-30-3 0h-6l2-38-4-3Z"/>
      <path stroke={paper} d="m-3-59 3 6 3-6m-10 12 2 4h9" fill="none"/>
    </g>
  </g>;
}

function Catering() {
  return <g>
    <Tree x={1254} y={594} scale={1.08}/>
    <path d="M1200 632v-30l13-56q6-22 29-24l118-10 13 14v94Z"/>
    <path d="m1208 588 7-28 23-2-5 30Zm35-29 12-1v27l-13 2ZM1209 607h18v20h-18ZM1264 538l96-5v63l-96 5Z"/>
    <path fill={ink} d="m1268 552 87-6v47l-87 5Z"/>
    <path d="M1263 597l102-6v5l-102 6Z"/>
    <path fill={lime} d="m1264 533 95-20 56 14-126 17Z"/>
    <circle cx="1326" cy="557" r="5"/>
    <path d="M1301 595v-8l10-1q6-31 21-17 8 5 9 23Z M1273 595v-13h8v13m3-1v-18h9v18"/>
    {[1259,1352].map((x,i)=><g key={x} transform={`translate(${x} ${634-i*6})`}>
      <circle r="15" fill={ink}/><circle r="10"/><circle r="7" fill={lime}/>
    </g>)}
    <Person x={1381} y={644}/>
  </g>;
}

function Pastry() {
  return <g>
    <path d="M1369 516V405l47-21 199-17v239l-199 19v-96Z M1416 384v241"/>
    <path d="m1360 404 56-27 168-24 41 13-10 14-199 29-46 10Zm5 6 51-18 209-26M1416 377v32"/>
    <path fill={lime} d="m1385 435 13-4v49l-13 3ZM1391 433v47M1438 468l168-21v153l-168 19Z"/>
    <path d="m1437 414 157-23v20l-157 23Zm31 60 121-12v140l-121 12ZM1445 509l17-2v70l-17 2Z"/>
    <path strokeWidth="3" d="m1484 550 97-6m-97 39 97-7m-110 13 117-9"/>
    <Lamp x={1558} y={474} drop={28}/>
    {[1500,1536,1564].map((x,i)=><g key={x} transform={`translate(${x} ${549-i*2})`}>
      <path d="M-12 0v-12h24V0Zm5-12v-8H7v8ZM-11 31V21Q0 7 11 21v10ZM0 16v-5"/>
      <circle cy="-23" r="3" fill={lime}/>
    </g>)}
    <path className={s.canopy} fill={lime} d="m1431 441 161-23 33 40v9q-8 18-21 3-9 17-21 2-10 17-21 2-10 17-21 2-10 17-21 2-10 17-21 2-10 17-21 2-10 17-20 2v-9Zm27 34 167-17"/>
    <Planter x={1428} y={632}/><Person x={1631} y={616}/>
  </g>;
}

export function Street({ east }: { east: boolean }) {
  const buildings = east ? [Lounge, Hotel, Catering, Pastry] : [Cafe, Bar, Restaurant];
  return (
    <svg className={s.street} viewBox={east ? "762 0 910 941" : "0 0 762 941"} aria-hidden="true"
      fill={paper} stroke={ink} strokeWidth="1.65" strokeLinejoin="round" strokeLinecap="round">
      {!east && <defs>
        <pattern id="street-slats" width="7" height="10" patternUnits="userSpaceOnUse">
          <rect width="7" height="10" fill={paper} stroke="none"/>
          <path d="M1 0v10" strokeWidth="1.2"/>
        </pattern>
      </defs>}
      <path d="M14 745 1614 599 1660 618 62 766Z"/>
      {buildings.map(Building => <g key={Building.name} className={s.building}><Building /></g>)}
    </svg>
  );
}
