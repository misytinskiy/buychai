import s from "./supply.module.css";

const lime = "var(--brand)";
const shade = "color-mix(in srgb, var(--brand) 85%, var(--ink))";
const light = "var(--background)";

function Pouch() {
  return (
    <g fill={lime}>
      <path d="M0 120 20 0 96 14 110 123 92 120 77 134Z" />
      <path fill={shade} d="M77 134 96 14 110 123 92 120Z" />
      <path d="M20 0 96 14 93 37 15 23Z" />
      <path strokeWidth="6" strokeLinecap="butt" d="m27 75 35 6" />
    </g>
  );
}

function ImportBox() {
  return (
    <>
      <path className={s.guides} d="M54 110V363M370 169V424M490 105V365" />
      <path d="m42 361 91-62 366 62-121 66Z" />
      <path fill={lime} d="m68 358 68-48 334 56-94 49Z" />
      <path fill={shade} d="m68 358 68-48v61Z" />
      <path className={s.guides} d="M132 270V367M265 300V390M373 321V410" />
      <path d="M42 361 378 427V550L42 485Z" />
      <path fill={lime} d="m378 427 121-66v121l-121 68Z" />
      {[0, 40, 80].map(y => (
        <g key={y} transform={`translate(0 ${y})`}>
          <path fill={lime} d="m42 377 21 4v20l-21-4ZM378 442l-22-4v20l22 4Z" />
          <path fill={light} d="m499 374-17 9v20l17-9Z" />
        </g>
      ))}
      <text transform="matrix(1 .19 0 1 132 452)" fill="currentColor" stroke="none" fontSize="39" fontWeight="700">BUYCHAI</text>
      <g className={s.middle}>
        {[0, 1, 2].map(i => <g key={i} transform={`translate(${98 + i * 112} ${151 + i * 20})`}><Pouch /></g>)}
      </g>
      <g className={s.upper}>
        <path fill={lime} d="M44 88v19l326 60 133-85V62L370 149Z" />
        <path d="M44 88 200 5 503 62 370 149Z M370 149v18" />
        <g fill="currentColor">
          <ellipse cx="68" cy="85" rx="4" ry="2"/><ellipse cx="203" cy="15" rx="4" ry="2"/>
          <ellipse cx="480" cy="66" rx="4" ry="2"/><ellipse cx="365" cy="139" rx="4" ry="2"/>
        </g>
      </g>
    </>
  );
}

function Sprig() {
  return (
    <g fill={lime}>
      <path d="M-3 0Q4-50 28-96L32-96Q11-45 3 0Z" />
      <path d="M10-34Q-46-40-60-118Q7-98 10-34ZM15-44Q40-112 107-93Q77-42 15-44Z" />
      <path fill={shade} d="M24-79Q9-126 62-159Q65-108 24-79Z" />
      <path fill="none" d="M6-40Q-20-82-51-108M-20-76l-18-6m18 6-2-14M18-46Q52-77 96-90M49-68l8-15m-8 15 21 1M25-81l31-66"/>
    </g>
  );
}

function Selection() {
  return (
    <>
      <path className={s.guides} d="M70 200V411M261 222V441M447 251V472" />
      <path fill={lime} d="M18 431v18l378 91 127-89v-18L396 518Z" />
      <path d="m18 431 130-83 375 85-127 85Z M396 518v22" />
      {[0, 1, 2].map(i => (
        <g key={i} transform={`translate(${137 + 123 * i} ${407 + i * 29})`}>
          <ellipse rx="55" ry="19" />
          <ellipse cy="-3" rx="24" ry="8" />
          <path d="M-45-45Q-41-6 0-6T45-45Z" />
          <ellipse cy="-45" rx="45" ry="15" />
          <ellipse cy="-41" rx="41" ry="10" fill={[lime,shade,"currentColor"][i]} />
        </g>
      ))}
      <g className={s.middle}>
        <path d="m18 277 130-83 375 85-127 85Z" />
        {[0,1,2].map(i => (
          <g key={i} transform={`translate(${142 + 122*i} ${249 + 29*i})`}>
            <path d="m-75 15 59-40 96 20-59 43Z" fill={light} />
            {Array.from({length: 23}, (_, j) => (
              <ellipse key={j} cx="0" cy="0" rx="8" ry="2.5" fill={j%3 ? "currentColor" : lime}
                transform={`translate(${(Math.cos(j*4)*Math.sqrt(j)*7).toFixed(2)} ${(Math.sin(j*4)*Math.sqrt(j)*3+4).toFixed(2)}) rotate(${j*47})`} />
            ))}
          </g>
        ))}
      </g>
      <g className={s.upper}>
        <g transform="translate(119 180) rotate(-22) scale(.9)"><Sprig /></g>
        <g transform="translate(246 207) scale(1.2)"><Sprig /></g>
        <g transform="translate(393 243) rotate(15) scale(.93)"><Sprig /></g>
      </g>
    </>
  );
}

function Shelf() {
  return (
    <>
      <path fill={lime} d="m30 94 378 66 102-62v14l-102 62-378-66Z"/>
      <path d="m30 94 100-60 380 64-102 62Z M408 160v14" />
      {[0,1,2,3,4].map(i => (
        <g key={i} transform={`translate(${78+73*i} ${i*13}) scale(.64)`}><Pouch /></g>
      ))}
    </>
  );
}

function Stock() {
  return (
    <>
      <path className={s.guides} d="M30 118V453M510 124V460M408 166V528M130 55V410" />
      <g transform="translate(0 375)"><Shelf /></g>
      <g className={s.middle}><g transform="translate(0 197)"><Shelf /></g></g>
      <g className={s.upper}><g transform="translate(0 18)"><Shelf /></g></g>
    </>
  );
}

function Parcel() {
  return (
    <>
      <path fill={lime} d="m0 0 70-38 95 19v94l-66 40L0 95Z" />
      <path fill={light} d="m0 0 70-38 95 19-66 39Z" />
      <path fill={shade} d="m99 20 66-39v94l-66 40Z" />
      <path d="M39 8v24l20 4V12l68-39-20-4Z" />
      <path strokeWidth="6" d="m16 72 31 6" />
    </>
  );
}

function Delivery() {
  return (
    <>
      <path className={s.guides} d="M38 110V342M286 158V391M406 88V318M160 42V268" />
      <path fill="currentColor" d="M40 413 167 337 517 402 400 505 49 439Z"/>
      <path d="M38 335 160 265 408 315 286 389Z" />
      <path fill={lime} d="M38 335 286 389V485L38 426Z" />
      <path d="M286 389V292L370 309 424 400 424 508 286 485Z" />
      <path fill={shade} d="M370 309 478 245 531 335 424 400Z" />
      <path fill="currentColor" d="M386 312 474 259 516 332 427 385Z M303 316 358 327 399 396 303 377Z" />
      <path fill={lime} d="m424 400 107-65v105l-107 68Z"/>
      <path d="m286 292 106-63 86 16-108 64Z M303 398l18 4M433 426l20-13v16l-20 13ZM523 371l-17 10v16l17-10Z" />
      <path strokeWidth="5" d="m466 414 29-18m-29 31 29-18" />
      {[103,347].map(x => (
        <g key={x} transform={`translate(${x} ${x === 103 ? 437 : 489}) skewY(12)`}>
          <ellipse rx="36" ry="43" fill="currentColor" />
          <ellipse rx="21" ry="26" fill={light} />
          <ellipse rx="9" ry="11" fill={lime}/>
        </g>
      ))}
      <text transform="matrix(1 .22 0 1 137 405)" fill="currentColor" stroke="none" fontSize="27" fontWeight="700">BUYCHAI</text>
      <g className={s.middle}>
        <g transform="translate(50 196) scale(.87)"><Parcel /></g>
        <g transform="translate(176 223) scale(.87)"><Parcel /></g>
      </g>
      <g className={s.upper}>
        <path fill={lime} d="m38 84 248 53 120-73v20l-120 72-248-52Z"/>
        <path d="M38 84 160 13 406 64 286 137Z M286 137v19"/>
      </g>
    </>
  );
}

const scenes = [Selection, ImportBox, Stock, Delivery];

export default function SupplyArt({ index }: { index: number }) {
  const Scene = scenes[index];
  return (
    <svg viewBox="0 0 540 560" fill="var(--background)" stroke="currentColor" strokeWidth="1.65"
      strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      <Scene />
    </svg>
  );
}
