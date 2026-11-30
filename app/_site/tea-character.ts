import type { Tea } from "./teas";

// Editorial display characteristics based on catalog descriptions, not tasting scores.
// For unconfirmed lots use known tea form/process rather than invented flavor notes.
const profiles: Record<string, string[]> = {
  "007": ["Травяной", "Терпкий", "Порошковый"],
  "008": ["Зелёный чай", "Порошковый"], "009": ["Зелёный чай", "Порошковый"],
  "010": ["Зелёный чай", "Порошковый"], "012": ["Зелёный чай", "Порошковый"],
  "014": ["Обжаренный", "Тёплый", "Порошковый"],
  "019": ["Медовый", "Травяной", "Сухофруктовый"], "020": ["Медовый", "Травяной", "Сухофруктовый"],
  "021": ["Насыщенный", "Листовой"], "022": ["Почечный", "Листовой"], "023": ["Почечный", "Белый чай"],
  "026": ["Ореховый", "Хлебный", "Травяной"], "027": ["Цветочный", "Обжаренный"],
  "028": ["Умами", "Ореховый", "Освежающий"], "029": ["Травяной", "Лёгкий", "Освежающий"],
  "030": ["Лёгкий", "Обжаренный", "Освежающий"],
  "033": ["Сливочный", "Улун"], "034": ["Цветочный", "Улун"], "035": ["Цветочный", "Улун"],
  "036": ["Улун", "Листовой"], "037": ["Габа-обработка", "Улун"],
  "038": ["Обжаренный", "Утёсный"], "039": ["Утёсный", "Улун"],
  "040": ["Цветочный", "Фруктовый"], "041": ["Цветочный", "Улун"],
  "043": ["Насыщенный", "Мягкий"], "044": ["Насыщенный", "Мягкий"],
  "045": ["Медовый", "Цветочный", "Фруктовый"], "046": ["Красный чай", "Листовой"],
  "047": ["Солнечная сушка", "Красный чай"], "048": ["Красный чай", "Листовой"],
  "054": ["Шэн пуэр", "Листовой"], "055": ["Насыщенный", "Ферментированный", "Почечный"],
  "056": ["Камфорный", "Ферментированный"],
  "059": ["Травяной", "Купаж"], "060": ["Травяной", "Купаж"], "061": ["Травяной", "Купаж"], "062": ["Травяной", "Купаж"],
  "063": ["Травяной", "Листовой"], "064": ["Ореховый", "Хлебный", "Сладковатый"],
  "065": ["Древесный", "Ореховый", "Мягкий"], "066": ["Фруктовый", "Кислинка", "Рубиновый настой"],
  "067": ["Травяной", "Интенсивный"], "071": ["Цветочный", "Ароматный"],
  "072": ["Цветочный", "Для купажей"], "073": ["Цветочный", "Травяной", "Мягкий"],
  "074": ["Цветочный", "Для заваривания"], "075": ["Цветочный", "Синий настой"],
  "076": ["Цветочный", "Для купажей"],
};

export function teaCharacters(tea: Tea): string[] {
  if (tea.kind === "Аксессуары") return [];
  const curated = profiles[tea.id.replace("assortment-", "")];
  if (curated) return curated;
  return [...new Set([...tea.flavors, tea.note, tea.kind].map(value => value.trim()).filter(Boolean))].slice(0, 3);
}

// A soft silhouette sampled on the same modular dot grid as the original design.
export function characterStrength(label: string, x: number, y: number): number {
  const r = Math.hypot(x, y);
  const a = Math.atan2(y, x);
  const blob = (cx: number, cy: number, sx = 1.2, sy = sx) => Math.exp(-1 * (((x-cx)/sx)**2 + ((y-cy)/sy)**2));
  const ring = (radius: number, thickness = .55) => Math.exp(-1 * ((r-radius)/thickness)**2);
  if (/цвет/i.test(label)) {
    const petals = Array.from({ length: 6 }, (_, i) => { const angle = i*Math.PI/3; return blob(3*Math.cos(angle), 3*Math.sin(angle), 1.35); });
    return Math.max(blob(0,0,.85), ...petals);
  }
  if (/орех/i.test(label)) return Math.exp(-1 * ((x/2.7)**2+(y/4.2)**2)**2) * (.28 + .72*Math.min(1,Math.abs(x)));
  if (/фрукт|рубинов/i.test(label)) return Math.max(blob(-1.4,.8,2,2.8),blob(1.4,.8,2,2.8),blob(.8,-3.6,.6,1.3));
  if (/кислин|цитрус/i.test(label)) return Math.max(ring(3.8),r<3.5 ? Math.pow(Math.abs(Math.cos(a*3)),12)*.85 : 0);
  if (/мед|слад/i.test(label)) return Math.max(...[[-2,-1],[0,2.4],[2,-1]].map(([cx,cy]) => Math.exp(-1 * ((Math.hypot(x-cx,y-cy)-1.7)/.45)**2)));
  if (/обжар|тёпл|солнеч/i.test(label)) return Math.max(blob(0,2,2.3,1.7),blob(-1,0,1.3,2),blob(1,-2,1,2));
  if (/древ|камфор/i.test(label)) return Math.max(ring(1),ring(2.4),ring(4));
  if (/слив|мягк/i.test(label)) return Math.max(blob(0,1.5,3.3,2),blob(-1,-.3,2,1.6),blob(1,-1.6,1.3,1.2));
  if (/хлеб/i.test(label)) return Math.max(blob(0,1,3.8,2.3)*(.45+.55*Math.abs(Math.sin(x*1.5))),blob(-2,-2,.35,1),blob(1,-2,.35,1));
  if (/порош|купаж|фермент/i.test(label)) return Math.max(...[[-3,-2],[0,-3],[3,-1],[-2,2],[1,1],[2.5,3.5]].map(([cx,cy])=>blob(cx,cy,.85)));
  if (/почеч/i.test(label)) return Math.max(blob(0,-1,1.3,3.2),blob(-2,1,1.2,2),blob(2,1,1.2,2));
  if (/интенсив|насыщ|терпк|умами/i.test(label)) return Math.max(ring(3.6,.7),blob(0,0,1.7));
  if (/настой/i.test(label)) return Math.max(blob(0,1,2.5,2.7),blob(0,-1.5,1.3,2));
  // Diagonal leaf with a fine central vein.
  const u = (x-y)/Math.SQRT2, v = (x+y)/Math.SQRT2;
  return Math.exp(-1 * ((u/4.5)**2+(v/2.1)**2)**2)*(.3+.7*Math.min(1,Math.abs(v)*1.7));
}
