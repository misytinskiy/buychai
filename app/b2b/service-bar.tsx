export default function ServiceBar() {
  return (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="680 0 880 941" fill="var(--background)" stroke="currentColor" strokeWidth="1.45" strokeLinejoin="round" strokeLinecap="round">
    <defs>
      <g id="service-pack">
        <path fill="#e9f1d3" d="M0 0 8-82 62-90 64-75Q73-55 72 0L18 9Z"/>
        <path fill="#d6dfc3" d="M0 0 8-82 18 9Z"/>
        <path fill="none" d="M0 0 10-7 18 9M10-7 8-82M9-70 63-78"/>
        <path strokeWidth="6" strokeLinecap="butt" d="M32-33 55-37"/>
      </g>
      <g id="service-bowl">
        <ellipse cy="17" rx="12" ry="5"/>
        <path d="M-26 0Q-23 18 0 18T26 0Z"/>
        <ellipse rx="26" ry="8"/>
        <ellipse cy="4" rx="22" ry="3.5" stroke="none" fill="var(--brand)"/>
      </g>
      <g id="service-jar">
        <path d="M-19-42V0C-19 7 19 7 19 0V-42Z"/>
        <ellipse cy="-42" rx="19" ry="5"/>
        <ellipse cy="-43" rx="15" ry="3"/>
        <circle cy="-46" r="2.5"/>
      </g>
      <g id="service-twig" fill="currentColor" strokeWidth="1.2">
        <path fill="none" d="M0 0Q-8-44 0-71M-4-17Q-14-36-32-42M-3-31Q13-48 20-55M-3-48-14-61"/>
        <path d="M0-71Q-8-79 1-84Q6-76 0-71M-14-61Q-26-64-21-72Q-14-70-14-61M-4-50Q1-63 9-60Q8-53-4-50M-32-42Q-43-39-44-47Q-36-50-32-42M-20-36Q-29-43-24-51Q-17-47-20-36M-12-30Q-22-34-25-26Q-19-23-12-30M20-55Q22-66 30-64Q30-57 20-55M11-45Q19-50 24-44Q17-38 11-45M6-41Q1-47 9-52Z"/>
      </g>
      <g id="service-plant">
        <use href="#service-jar" transform="scale(1 .85)"/>
        <use href="#service-twig" transform="translate(0 -36) scale(.9)"/>
        <use href="#service-twig" transform="translate(0 -36) rotate(38) scale(.8)"/>
        <use href="#service-twig" transform="translate(0 -36) rotate(-35) scale(.75)"/>
      </g>
      <g id="service-sample">
        <use href="#service-bowl"/>
        <path d="M-7 37 38 29 76 46 31 54Z"/>
        <g strokeWidth="2" fill="#d6dfc3">
          <path d="M14 41 24 37 24 42 34 34 36 40 44 37 42 42 53 43 39 47 31 44 24 47Z"/>
          <path d="m18 38 10 7m10-8-7 10m-2-11 12 8m-2-2 10-2m-27 4 15-3"/>
        </g>
      </g>
      <g id="service-menu">
        <path d="M0 0 180-28 298 39 116 69Z"/>
        <path fill="none" strokeWidth="1" d="m46 3 110-17M63 10l96-15M82 20l63-10M102 30l57-9M119 39l50-8M140 48l65-10M184 4l8-1m10 10 8-1m10 10 8-1"/>
      </g>
      <g id="service-student">
        <path d="M-21 0-17-51H15L30-8"/>
        <path d="M-4-113 3-148 20-146 24-130 29-124 23-122 22-113 12-113 12-99Z"/>
        <path fill="currentColor" d="M-3-116Q-22-143-3-155Q10-162 25-155Q35-139 16-143Q12-118-3-122ZM-17-48Q-35-105-6-115Q22-113 27-87L33-44Z"/>
        <path fill="none" stroke="var(--background)" strokeWidth="2" d="M-10-48Q-18-109-1-114M7-46Q3-98 20-100"/>
        <path d="M20-45 30-44 35-9 29-8Z"/>
      </g>
    </defs>
    <g>
      <path strokeDasharray="1 5" fill="none" d="M705 267V860M815 278V909M843 270V556M990 249V517M1170 216V497M1363 182V455M1491 159V459M1524 565V800M1402 580V763M716 631V858"/>
    </g>
    <g>
      <path d="M715 859 1411 755 1524 799 821 906Z"/>
      <path d="M715 859v8l106 46 703-106v-8L821 906v7-7Z"/>
      <use href="#service-sample" x="870" y="824"/><use href="#service-sample" x="964" y="810"/>
      <use href="#service-sample" x="1058" y="796"/><use href="#service-sample" x="1152" y="782"/>
      <use href="#service-sample" x="1246" y="768"/><use href="#service-sample" x="1340" y="754"/>
    </g>
    <g>
      <use href="#service-menu" x="784" y="713"/><use href="#service-menu" x="996" y="682"/><use href="#service-menu" x="1203" y="655"/>
    </g>
    <g>
      <path fill="var(--background)" d="M705 553 811 594 1542 477V567L811 679 705 637Z"/>
      <path fill="none" strokeWidth="1" d="M811 594V679M940 576V659M1090 550V636M1265 522V609M1414 500V586"/>
      <path d="M705 552 1431 437 1542 472 811 590Z"/>
      <path d="M705 552v8l106 39 731-117v-10L811 590v9-9Z"/>
      <path fill="var(--background)" d="M820 549 917 534 966 553 869 569Z"/>
      <path d="M917 534v24M866 538v-49a18 18 0 0 1 36 0v8h-5v-8a13 13 0 0 0-26 0v49Z"/>
      <path d="M956 538 1011 529 1042 542 987 550Z M971 538l20 8m-12-10 20 8m-12-9 20 8m-12-9 20 8m-12-9 20 8"/>
      <path fill="currentColor" d="M1041 520 1082 513 1108 522v8l-41 7-26-10Z"/>
      <path fill="none" strokeWidth="5" d="M1082 483h17l9 22"/>
      <path d="M1051 507C1034 508 1046 470 1025 474 1043 481 1028 512 1051 512L1049 518Q1075 530 1099 518L1088 472H1059Z"/>
      <ellipse cx="1074" cy="472" rx="15" ry="3"/><ellipse fill="currentColor" cx="1074" cy="466" rx="5" ry="3"/>
      <use href="#service-jar" transform="translate(1154 515) scale(.57 .65)"/><use href="#service-jar" transform="translate(1178 511) scale(.57 .65)"/>
      <use href="#service-jar" x="1242" y="493"/><use href="#service-jar" x="1282" y="487"/><use href="#service-jar" x="1322" y="481"/>
      <path d="m1391 455-7-31 3-1 9 32 1-35h3v35l8-32 3 1-8 31Z M1387 450h21v27q-10 4-21 0Z"/>
      <use href="#service-plant" x="1469" y="470"/>
    </g>
    <g>
      <path fillOpacity=".4" d="M689 417 1378 299 1504 341 799 456Z"/>
      <clipPath id="service-plane"><path d="M700 200H1504V341L799 456Z"/></clipPath>
      <g clipPath="url(#service-plane)">
        <use href="#service-student" x="960" y="436"/><use href="#service-student" transform="translate(1037 423) scale(.82)"/>
        <circle cx="1029" cy="321" r="9" fill="currentColor"/>
        <path d="M1201 300Q1195 297 1189 285L1180 281 1185 288 1168 283Q1171 294 1189 298L1198 306Z"/>
        <path fill="currentColor" d="M1233 343 1233 320 1214 325 1190 303 1195 295 1216 308Q1236 268 1263 271Q1294 269 1298 334Q1296 343 1283 340Z"/>
        <path d="M1241 244Q1235 277 1251 272L1253 285 1268 273 1261 247Z"/>
        <path fill="currentColor" d="M1239 254Q1234 233 1257 235Q1279 236 1264 266L1257 257 1248 242Q1239 244 1239 254Z"/>
        <circle cx="1269" cy="242" r="8" fill="currentColor"/>
        <path d="M1226 390 1236 300 1245 278h4l-8 22 22 3 5-27h4l-5 27 9 1 11 79Z"/>
        <path d="m1222 309 28 2 6 35-25-1Z M1284 327l-37-3q-10 0 1 10l36 5" />
        <use href="#service-bowl" transform="translate(1108 368) scale(.34 .6)"/><use href="#service-bowl" transform="translate(1130 364) scale(.34 .6)"/><use href="#service-bowl" transform="translate(1151 361) scale(.34 .6)"/>
        <path d="M1172 339h22l4 31q-14 6-30 0ZM1194 341q13-3 8 19h-6"/>
        <path fill="currentColor" d="M1172 360h23v9h-23Z"/>
      </g>
    </g>
    <g>
      <path d="M686 259 1462 123 1534 142 752 282Z M686 259v7l66 23 782-140v-7L752 282v7-7Z"/>
      <use href="#service-pack" x="765" y="256"/><use href="#service-pack" x="841" y="242"/>
      <use href="#service-pack" x="917" y="228"/><use href="#service-pack" x="993" y="214"/>
      <use href="#service-pack" x="1069" y="200"/><use href="#service-pack" x="1145" y="186"/>
      <use href="#service-pack" x="1221" y="172"/><use href="#service-pack" x="1297" y="158"/>
      <use href="#service-plant" x="1435" y="145"/>
    </g>
  </svg>
  );
}
