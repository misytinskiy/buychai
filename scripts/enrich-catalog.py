"""Conservative editorial enrichment; source provenance is imported into Supabase."""
import json,re
from pathlib import Path
root=Path(__file__).resolve().parents[1]
source=json.loads((root/'supabase/seed/source.json').read_text())
M='https://global.ippodo-tea.co.jp/blogs/tea-recipe/basic-usucha-matcha'
T='https://ippodotea.com/collections/matcha-tools'
D='https://www.teavivre.com/info/phoenix-dan-cong-oolong-tea.html'
B='https://www.teavivre.com/organic-yunnan-black-tea.html'
W='https://www.taotealeaf.com/shou-mei-white-tea/'
R='https://www.teavivre.com/info/authentic-da-hong-pao.html'
extras={}
def add(rows,description,url=None,brewing=None,note='',tags=None):
    for row in rows: extras[row]=dict(description=description,url=url,brewing=brewing,note=note,tags=tags or [])
add(range(7,14),'Матча — тонко измельчённый зелёный чай. Его взбивают с водой, а не настаивают и процеживают.',M,'Базовый способ для матча: просейте 2 г, добавьте 60 мл воды 80 °C и взбивайте венчиком около 15 секунд. Пропорции можно скорректировать по вкусу.', 'Порошковый зелёный чай')
add([7],'Японский матча Makinoshiro. В линейке Yamamasa Koyamaen это чай для усутя с заметной терпкостью; подходит и для кулинарии. Производитель данной партии требует подтверждения.','https://yamamasa-koyamaen.com/products/matcha-makinoshiro','Отправная точка для усутя: 1,5 г на 70 мл воды около 80 °C; предварительно просейте и взбивайте около 15 секунд.','Матча / усутя')
add([14],'Ходзича — обжаренный японский зелёный чай. Порошковую форму используют для латте и десертов; обжарка придаёт ей тёплый, поджаристый характер.','https://hojicha.co/collections/ground-hojicha',None,'Обжаренный чай')
A='https://www.tea.ru/article/kak-prigotovit-chay-anchan-i-golubuyu-matchu-master-klass-ot-chempiona-rossii-po-chaynoy-miksologii/'
add([15],'Порошок анчана для ярких синих напитков. Добавление кислого компонента, например лимонного сока, меняет оттенок настоя на фиолетовый.',A,None,'Синий цвет / напитки')
add([16],'Убе в ассортименте ингредиентов для напитков. Состав, форма продукта и дозировка уточняются у поставщика.')
add([17],'Фиолетовый батат в ассортименте ингредиентов для напитков. Состав, форма продукта и дозировка уточняются у поставщика.')
add([21],'Шоу Мэй — листовой белый чай с более насыщенным настоем, чем у почечных белых чаёв. Состав лимонной версии и год урожая уточняются.',W,None,'Белый чай')
add([22],'Бай Мудань, или «Белый пион», — белый чай из почек и листьев, который проходит завяливание и сушку.','https://www.teavivre.com/catalog/product/view/id/1538/s/white-tea-sample-packs/category/15/',None,'Белый чай')
add([23],'Я Бао — чай из почек. В ассортименте BUYCHAI представлен в разделе белого чая. Точный вид сырья и вкусовой профиль партии уточняются.')
add([33],'Молочный улун — чай со сливочным характером. У разных производителей такой профиль получают по-разному; наличие ароматизатора и состав этой партии уточняются.',None,None,'Сливочный профиль')
add([34],'Те Гуань Инь Хуа Сян — улун с акцентом на цветочный аромат. Для этого стиля характерны свежесть и светлый настой.','https://www.teavivre.com/tea/tie-guan-yin-oolong-tea.html',None,'Цветочный аромат',['Цветочный'])
add([35],'Цинсин — сорт чайного растения, используемый для тайваньских улунов. Для светлой обработки характерен мягкий цветочный профиль.','https://www.taiwanteacrafts.com/product/alishan-high-mountain-qing-xin-oolong-tea/',None,'Цветочный профиль',['Цветочный'])
add([36],'Дун Дин — тайваньский улун, традиционно связанный с Лугу. Его характер раскрывается через окисление и прогрев листа.','https://taiwanteamap.org/en/tea/t21/','Для заваривания проливами: 3 г на 150 мл воды 95–100 °C; первый настой около 40 секунд. Дальше подбирайте время по вкусу.','Тайваньский стиль')
add([37],'Габа-улун проходит обработку в среде с ограниченным доступом кислорода. В таком чае могут проявляться фруктовые и хлебные оттенки.','https://www.taiwanteacrafts.com/product/mid-level-baked-organic-gaba-oolong-tea/',None,'Габа-обработка')
add([38],'Да Хун Пао Чжун Хо — вариант утёсного улуна со средним прогревом. В этом стиле сочетаются аромат листа и тёплые ноты обжарки.',R,None,'Средний прогрев')
add([39],'Да Хун Пао — известный стиль утёсного улуна из Уишань. Прогрев формирует насыщенный аромат; профиль зависит от сырья и купажа.',R,None,'Утёсный улун')
add([40],'Фэнхуан Даньцун — семейство гуандунских улунов с выразительными цветочными и фруктовыми ароматами.',D,None,'Цветы / фрукты',['Цветочный','Фруктовый'])
add([41],'Яши Сян — разновидность Фэнхуан Даньцуна с ярким цветочным ароматом и мягким сладковатым послевкусием.',D,None,'Цветочный аромат',['Цветочный'])
add([43],'Дянь Хун — юньнаньский красный чай с насыщенным мягким настоем. Версия «Морозная почка» представлена в ассортименте как Сюэ Я; детали сырья уточняются.',B,None,'Юньнаньский красный чай')
add([44],'Дянь Хун Мао Фэн относится к юньнаньским красным чаям. Для этой группы характерны насыщенность и мягкость настоя.',B,None,'Юньнаньский красный чай')
add([45],'Цзинь Цзюнь Мэй — почечный красный чай, развившийся из традиции Сяо Чжуна. Для стиля характерны медовые, цветочные и фруктовые оттенки.','https://www.teavivre.com/info/?p=31535',None,'Мёд / цветы',['Цветочный','Фруктовый'])
add([46],'Сяо Чжун — традиционный китайский красный чай. Существуют копчёные и некопчёные варианты; обработку этой партии уточняем.','https://www.teavivre.com/info/chinese-black-tea-production-areas.html')
add([47],'Айлао Шайхун — красный чай, название которого указывает на горы Айлао и солнечную сушку. Данные конкретной партии требуют подтверждения.','https://yunnansourcing.com/en-th/collections/black-tea/products/high-mountain-red-ai-lao-mountain-black-tea')
add([48],'Цинсин Хун Ча — красный чай из сырья сорта Цинсин. Регион, обработка и вкусовой профиль партии уточняются.')
add([51],'Ассам — индийский чёрный чай. Данные о плантации, сорте листа и партии уточняются.')
add([52],'Эрл Грей — чёрный чай с бергамотовым ароматом. Состав ароматизации конкретной партии уточняется.',None,None,'Бергамот / цитрус',['Фруктовый'])
add([54],'Шэн пуэр — чай, который меняется при хранении. Обозначение «Гу Шу» относится к старым деревьям; возраст сырья этой партии требует подтверждения.','https://archive.globalteahut.org/docs/issues/2020-02.pdf',None,'Шэн пуэр')
add([55],'Гунтин — мелколистовая градация шу пуэра с высоким содержанием почек. Шу пуэр проходит ускоренную ферментацию и даёт тёмный насыщенный настой.','https://yunnansourcing.us/collections/certified-organic-ripe-pu-erh-tea-1/products/certified-organic-gong-ting-grade-loose-leaf-ripe-pu-erh-tea',None,'Шу пуэр / почки')
add([56],'Шу пуэр — чай, прошедший ускоренную ферментацию. У версии Чжан Сян название указывает на камфорный ароматический профиль.','https://archive.globalteahut.org/docs/issues/2020-02.pdf',None,'Шу пуэр')
for row in [59,60,61,62]:add([row],'Авторский сбор BUYCHAI. Подробный состав и рекомендации по приготовлению уточняются — поможем подобрать напиток под ваш вкус.')
add([63],'Иван-чай — напиток из кипрея. Его вкус зависит от обработки листа; степень ферментации данной партии уточняется.','https://ru.wikipedia.org/wiki/Копорский_чай',None,'Травяной напиток')
add([65],'Ройбуш — южноафриканский травяной напиток без кофеина. Для него характерны мягкие древесные и ореховые оттенки.','https://www.harney.com/products/organic-rooibos','Базовая рекомендация для ройбуша: вода 100 °C, настаивание около 5 минут. Количество сырья — по инструкции на упаковке.','Мягкий / древесный')
add([66],'Каркаде — настой гибискуса с выразительной кислинкой и рубиновым цветом. Его можно подавать горячим или со льдом.','https://www.harney.com/products/hibiscus','Вода 100 °C, настаивание около 5 минут. Для холодной подачи охладите готовый настой.','Кислинка / рубиновый настой',['Фруктовый'])
add([67],'Саган-дайля — ароматное растение, которое используют как добавку к чаю. У него интенсивный характер, поэтому способ приготовления лучше уточнить для конкретного сырья.','https://www.teastar.ru/blogs/blog/sagan-daylya-svoystva-kak-zavarivat',None,'Ароматная добавка')
add([68],'Лист чёрной смородины для травяных напитков и чайных сочетаний. Пропорции заваривания уточняются.')
add([69],'Лимонная вербена — ароматная трава с ярким цитрусовым запахом. Её используют в напитках и кулинарии.','https://mountainroseherbs.com/lemon-verbena',None,'Цитрусовый аромат',['Свежий'])
add([70],'Ферментированная хвоя пихты из российского сырья. Подробности обработки и приготовления уточняются.')
add([71],'Лаванда — цветочная добавка с выразительным ароматом. Подходит для создания собственных чайных сочетаний.','https://mountainroseherbs.com/catalog/herbs-spices/bulk?page=6',None,'Цветочный аромат',['Цветочный'])
add([72],'Роза из коллекции цветочных добавок BUYCHAI. Форму сырья и рекомендации по приготовлению уточняем.',None,None,'Цветочная добавка',['Цветочный'])
add([73],'Ромашка — цветочный травяной настой без кофеина. Мягкий аромат подходит для неспешной чашки в любое время дня.','https://www.harney.com/products/chamomile',None,'Цветочный настой',['Цветочный'])
add([74],'«Тибетская ромашка» — торговое название цветочного сырья. Ботанический вид и рекомендации поставщика требуют подтверждения; не приравниваем её к обычной ромашке.')
add([75],'Анчан — цветочный напиток синего цвета. С лимонным соком настой меняет оттенок на фиолетовый.',A,None,'Синий цвет / цветочный настой')
add([76],'Османтус в коллекции цветочных добавок BUYCHAI. Можно подобрать сочетание с чаем; форму сырья и дозировку уточняем.',None,None,'Цветочная добавка')
add([77],'Жасмин в коллекции цветочных добавок BUYCHAI. Форму сырья и рекомендации по приготовлению уточняем.',None,None,'Цветочная добавка')
accessories={80:'Фильтр-пакеты для заваривания в чашке. Размер, материал и количество в упаковке уточняются.',81:'Фильтр-пакеты для заваривания в чайнике. Размер, материал и количество в упаковке уточняются.',82:'Тясен — венчик для взбивания матча с водой. Помогает равномерно распределить порошок и получить пену.',83:'Кусенаоши — подставка для венчика тясен. Помогает сохранять его форму между приготовлениями.',84:'Катакучи — сосуд с носиком для приготовления и переливания напитка. Материал и объём уточняются.',85:'Тясаку — ложка для набора порошка матча. Для точной дозировки используйте весы.',86:'Мерная ложка для дозирования чая. Объём и материал уточняются.',87:'Сито для просеивания порошка матча перед взбиванием. Размер и материал уточняются.',88:'Набор для приготовления матча. Комплектация и материалы уточняются.',89:'Капучинатор для приготовления напитков с пеной. Модель, питание и характеристики уточняются.',90:'Бустер для венчика. Совместимость, назначение и технические характеристики уточняются.',91:'Весы Timemore для дозирования ингредиентов. Модель, точность и допустимая нагрузка уточняются.',92:'Дриппер для приготовления чая, заявленный объём 800 мл. Материал и механизм слива уточняются.',93:'Дриппер для приготовления чая, заявленный объём 450 мл. Материал и механизм слива уточняются.',94:'Сервер Гундаобэй для переливания и подачи чайного настоя, заявленный объём 450 мл. Материал уточняется.'}
for row,desc in accessories.items():add([row],desc,T if row in [82,83,85,87] else None)
trans=str.maketrans(dict(zip('абвгдеёжзийклмнопрстуфхцчшщъыьэюя',['a','b','v','g','d','e','e','zh','z','i','y','k','l','m','n','o','p','r','s','t','u','f','kh','ts','ch','sh','sch','','y','','e','yu','ya'])))
products=[]; audits=[]
for item in source['products']:
    r=item['row']; raw=item['raw']; e=extras.get(r,{})
    clean=lambda k: re.sub(r'\s+',' ',raw.get(k,'')).strip() or None
    name=clean('A'); slug=re.sub('[^a-z0-9]+','-',name.lower().translate(trans)).strip('-')
    region=clean('C'); harvest=clean('D'); chinese=clean('B'); desc=clean('E'); brew=clean('F')
    region=None if region=='-' else region; harvest=None if harvest=='-' else harvest; chinese=None if chinese=='-' else chinese
    flags=['price_missing','photo_missing']
    if item['category']!='Аксессуары':flags.append('retail_packaging_missing')
    if not region:flags.append('origin_missing')
    if not harvest and item['category']!='Аксессуары':flags.append('harvest_missing')
    if r in [45,46,47,48]:chinese=None;flags.append('original_name_mismatch')
    if r==21:harvest=None;flags.extend(['harvest_name_conflict','lemon_blend_composition_unknown'])
    if not desc and not e.get('url'):flags.append('supplier_description_required')
    if not brew and not e.get('brewing') and item['category']!='Аксессуары':flags.append('brewing_missing')
    description=desc or e.get('description') or f'{name} из ассортимента BUYCHAI. Подробности уточняются.'
    product=dict(id=f'assortment-{r:03}',slug=slug,name=name,kind=item['category'],original_name=chinese,region=region,harvest=harvest,description=description,description_basis='supplier' if desc else ('type_reference' if e.get('url') else 'pending_supplier'),brewing=brew or e.get('brewing'),brewing_basis='supplier' if brew else ('type_reference' if e.get('brewing') else None),note=e.get('note') or item['category'],flavors=e.get('tags',[]),image=None,retail=item['retail'],published=True,sort_order=r,price=None,currency=None,retail_weights=[],wholesale_weights=[] if item['category']=='Аксессуары' else [100,200,300,500])
    sources=[]
    if e.get('url'):sources=[dict(url=e['url'],scope='General type reference; not confirmation of this supplier batch',fields=(["description"] if not desc else [])+(["brewing"] if not brew and e.get('brewing') else []),checked_at='2026-11-24')]
    products.append(product);audits.append(dict(product_id=product['id'],source_file=source['file'],source_sha256=source['sha256'],source_sheet=source['sheet'],source_row=r,raw=raw,sources=sources,review_flags=flags))
assert len({p['slug'] for p in products})==76
(root/'supabase/seed/catalog.json').write_text(json.dumps(dict(products=products,audits=audits),ensure_ascii=False,indent=2))
# SQL literals are escaped independently from shell commands. No credentials in seed.
def literal(value):return "'"+json.dumps(value,ensure_ascii=False).replace("'","''")+"'::jsonb"
sql='BEGIN;\n'
for table,items in [('products',products),('product_import_metadata',audits)]:
    conflict='id' if table=='products' else 'product_id'
    sql+=f"INSERT INTO public.{table} SELECT * FROM jsonb_populate_recordset(NULL::public.{table}, {literal(items)}) ON CONFLICT ({conflict}) DO NOTHING;\n"
sql+="COMMIT;\nNOTIFY pgrst, 'reload schema';\n"
(root/'supabase/seed/catalog.sql').write_text(sql)
print('Prepared',len(products),'products;',sum(p['description_basis']=='type_reference' for p in products),'web descriptions; source fields preserved')
