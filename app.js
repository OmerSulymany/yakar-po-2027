'use strict';
const $=q=>document.querySelector(q), root=document.documentElement, modal=$('#dialog');
const languages={he:'עברית',ar:'العربية',en:'English',ru:'Русский'};
const languageList=Object.keys(languages);
const languageParam=new URLSearchParams(location.search).get('lang');
let lang=languageList.includes(languageParam)?languageParam:'he';
let category='all', statusFilter='all', expanded=false, jokeIndex=-1, qIndex=0, score=0, answer=null;
let forecasts=false, cycle=1;
const amounts={water:'',power:'',house:'',basket:'',rent:''};
const trans=s=>{const list=String(s).split('|');return list[languageList.indexOf(lang)]??list[0]};
const t=trans;
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const byId=k=>entries.find(v=>v.id===k);
const rates={house:.0305,power:.0217,water:.058,basket:.02,rent:.03};
const asset=file=>'assets/'+file;
function icon(id,size=20,cls=''){
 const nodes=icons[id];
 return `<svg aria-hidden="true" class="ic ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${nodes.map(([tag,props])=>`<${tag} ${Object.entries(props).map(([k,v])=>k+'="'+v+'"').join(' ')}/>`).join('')}</svg>`;
}
const wink=`<svg width="24" height="24" class="ic" aria-hidden="true" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.35"><circle cx="14" cy="14" r="12"/><path d="M8 15q6 2 12 0q-1 6-6 6t-6-6Zm0-4 2-2 2 2m4 0 2-2 2 2"/></svg>`;
const star=`<svg aria-hidden="true" viewBox="0 0 42 46"><path d="M20 2C19 15 15 20 2 23C14 24 18 30 21 44C23 29 27 25 40 22C26 20 23 17 20 2Z" fill="currentColor" stroke="#18151d" stroke-width="2.6" stroke-linejoin="round"/></svg>`;
const burst=`<svg class="burst" aria-hidden="true" viewBox="0 0 60 56" stroke="currentColor" fill="currentColor" stroke-linecap="round" stroke-width="2" stroke-linejoin="round"><path d="M43 24 54 2 48 1ZM30 34 5 12 10 6ZM25 46 3 44 2 51Z"/></svg>`;
const brush=`<svg class="brush" aria-hidden="true" viewBox="0 0 415 35" preserveAspectRatio="none"><path d="M4 18 Q170 -2 410 8L398 14 412 19Q248 11 16 34L24 27 1 28Z" fill="#ffda34"/><path d="M27 26Q230 0 400 17" stroke="#171520" fill="none" stroke-width="3.9" stroke-linecap="round"/></svg>`;
function words(){
 return {
 name:t('יקר פה|غالي هون|Pricey|Дорого'),
 guide:t('מדריך ההתייקרויות 2027|دليل غلاء الأسعار 2027|2027 price guide|Гид по ценам 2027'),
 heading:t('מה מתייקר?|شو عم يغلى؟|What’s going up?|Что дорожает?'),
 calc:t('מחשבון אישי|حاسبة شخصية|My calculator|Калькулятор'),
 quiz:t('אמת או בלוף?|صحّ ولا حكي؟|True or bluff?|Правда или блеф?'),
 sources:t('מקורות|المصادر|Sources|Источники'),
 share:t('שתפו בדיחה|شاركوا نكتة|Share a joke|Поделиться шуткой'),
 humor:t('רק באתי לצחוק|جيت أضحك|Just here to laugh|Я за шутками'),
 price:t('כמה זה יעלה לי?|قدّيش رح أدفع؟|What’ll it cost me?|Сколько выйдет?'),
 info:t('לפרטים|للتفاصيل|Details|Подробнее'),
 date:t('נכון ל־29.12.2026|حتى 29.12.2026|As of 29 Dec 2026|На 29.12.2026'),
 title:t('הכול עולה.|كل شي بطلع.|Prices up.|Цены растут.'),
 second:t('גם הגבה.|حتى حواجبي.|Brows up.|Брови тоже.'),
 close:t('סגירה|إغلاق|Close|Закрыть'),
 menu:t('תפריט|القائمة|Menu|Меню'),
 reset:t('איפוס|تصفير|Reset|Сбросить'),
 demo:t('מילוי לדוגמה|مثال|Try example|Пример'),
 more:t('עוד בדיחה|نكتة ثانية|Another joke|Ещё шутка'),
 lang:t('בחירת שפה|اختيار اللغة|Language|Выбор языка'),
 copy:t('העתקה|نسخ|Copy|Скопировать'),
 copied:t('הועתק!|تمّ النسخ!|Copied!|Скопировано!'),
 receipt:t('תוספת משוערת לחודש|الزيادة الشهرية المقدّرة|Estimated monthly extra|Доплата за месяц')
 };
}
let ui=words();
function brand(){
 return `<a class="brand" href="#top" aria-label="${ui.name}!"><img src="${asset('coin.svg')}" alt="" width="47" height="47"><span>${ui.name}<strong>!</strong></span></a>`;
}
function nav(){
 return `<a href="#prices">${ui.heading}</a><a href="#calc">${ui.calc}</a><a href="#quiz">${ui.quiz}</a><button data-do="sources">${ui.sources}</button>`;
}
function header(){
 return `<a class="skip" href="#prices">${t('דילוג לתוכן|انتقال إلى المحتوى|Skip to content|К содержанию')}</a>
 <header id="top"><div class="page bar">${brand()}
 <nav class="desk">${nav()}</nav>
 <div class="tools"><label class="selector lang">${icon('globe',19)}<select id="language" aria-label="${ui.lang}">${languageList.map(k=>`<option lang="${k}" value="${k}" ${lang===k?'selected':''}>${languages[k]}</option>`).join('')}</select>${icon('chevron-down',16)}</label>
 <button class="pill share" data-do="share" aria-label="${ui.share}">${icon('share-2',18)}<span>${ui.share}</span></button>
 <button class="mob" aria-controls="mobnav" aria-expanded="false" aria-label="${ui.menu}" data-do="menu">${icon('menu',26)}</button></div>
 </div><nav hidden id="mobnav">${nav()}<button data-do="share">${ui.share}</button></nav></header>`;
}
function hero(){
 return `<section class="hero">
  <div class="halftone right"></div><div class="halftone left"></div>
  <div class="page hero-grid"><div class="hero-copy">
  <div class="kicker">${icon('megaphone',19)}${ui.guide}</div>
  <h1><span>${ui.title}${burst}</span><span class="second">${ui.second}${brush}</span></h1>
  <p>${t('מה כבר אושר, מה עוד באוויר וכמה זה יכאב בכיס?|شو أقرّوا، شو لسه قيد البحث، وقدّيش رح ندفع؟|What’s official, what’s up in the air, and what’ll it cost you?|Что уже решено, что обсуждают и сколько это будет стоить?')} <b>${t('הכניסה חינם. בינתיים.|الدخول مجّانًا. لحدّ الآن.|Free entry. For now.|Вход бесплатный. Пока.')}</b></p>
  <div class="actions"><a href="#calc" class="btn main-btn">${icon('calculator',22)}${ui.price}</a>
  <button class="btn joke-btn" data-do="joke">${wink}${ui.humor}</button></div></div>
  <div class="hero-art"><span class="doodle d1">${star}</span><span class="doodle d2">${star}</span>
  <button class="runner" data-do="joke" aria-label="${ui.more}"><img src="${asset('wallet.webp')}" alt="${t('ארנק בורח ומפזר שקלים|محفظة تركض وتتطاير منها النقود|A running wallet losing shekels|Удирающий кошелёк теряет шекели')}" fetchpriority="high" width="1250" height="949"></button>
  <svg class="loop" aria-hidden="true" viewBox="0 0 118 85" fill="none" stroke="#201a27" stroke-width="3.4" stroke-linecap="round"><path d="M3 70C93 68 71 6 44 27C21 45 82 60 111 4M5 80Q14 81 20 78"/></svg>
  </div></div></section>`;
}
function badge(d){
 const [title,glyph,id]=labels[d.status];return `<span class="badge ${id}">${icon(glyph,16)}${t(title)}</span>`;
}
function art(d){
 if(entries.indexOf(d)<6)return `<img src="${asset(d.id+'.webp')}" alt="" width="170" height="170" loading="lazy">`;
 return icon(d.icon,41);
}
const value=d=>`<bdi dir="${/^[+$0-9]/.test(t(d.value))&&!/[֐-ۿа-я]/i.test(t(d.value))?'ltr':'auto'}">${t(d.value)}</bdi>`;
const matched=()=>entries.filter(d=>(category==='all'||category===d.cat)&&(statusFilter==='all'||labels[d.status][2]===statusFilter));
function card(d){
 return `<button data-do="entry" data-key="${d.id}" class="tile color-${d.id}">
 <span class="tile-top"><span class="tile-copy">${badge(d)}<span class="tile-title">${t(d.name)}</span><strong>${value(d)}</strong></span>
 <span class="tile-art">${art(d)}</span></span>
 <span class="tile-bottom"><span>${t(d.joke)}</span>${icon('plus',21,'detail-plus')}</span>
 </button>`;
}
function compact(d){
 return `<button class="compact cat-${d.cat}" data-do="entry" data-key="${d.id}"><span class="cico">${art(d)}</span><b>${t(d.name)}</b>${badge(d)}<strong>${value(d)}</strong>${icon('plus',20,'detail-plus')}</button>`;
}
function catalogue(){
 return `<section class="page prices" id="prices"><div class="section-head">
  <h2>${ui.heading}<span class="hstar">${star}</span></h2>
  <span class="date">${icon('calendar-days',17)}${ui.date}</span></div>
  <div class="filterbar"><div class="filters" role="group" aria-label="${ui.heading}">${filters.map(([k,title,i])=>`<button class="chip" data-do="cat" data-key="${k}" aria-pressed="${category===k}">${i?icon(i,18):''}${t(title)}</button>`).join('')}</div>
  <label class="selector status">${icon('sliders-horizontal',18)}<select id="status" aria-label="${t('סינון לפי סטטוס|حسب الحالة|Filter by status|Фильтр по статусу')}">${Object.entries(statusOptions).map(([k,v])=>`<option value="${k}" ${k===statusFilter?'selected':''}>${t(v)}</option>`).join('')}</select>${icon('chevron-down',16)}</label>
  </div><div class="sr" role="status" id="result-count"></div><div id="results"></div></section>`;
}
function showResults(){
 const list=matched(), top=list.filter(d=>d.joke), rest=list.filter(d=>!d.joke), showAll=category!=='all'||statusFilter!=='all'||expanded;
 $('#result-count').textContent=t('תוצאות|النتائج|Results|Результаты')+' '+list.length;
 $('#results').innerHTML=`${top.length?`<div class="tiles">${top.map(card).join('')}</div>`:''}
 ${!top.length&&!rest.length?`<div class="empty">${icon('search',28)}<p>${t('אין סעיפים בשילוב הזה. ננסה שוב?|لا نتائج لهذه الاختيارات. نجرّب من جديد؟|No matches for this combination. Try again?|Нет совпадений. Попробуем ещё?')}</p><button data-do="clear" class="btn mini">${t('ניקוי מסננים|مسح الفلاتر|Clear filters|Сбросить фильтры')}</button></div>`:''}
 ${rest.length&&showAll?`<div class="list" id="extra">${rest.map(compact).join('')}</div>`:''}
 ${category==='all'&&statusFilter==='all'?`<div class="more-row"><button data-do="expand" aria-expanded="${expanded}" class="btn mini">${icon(expanded?'minus':'plus',19)}${expanded?t('הצג פחות|عرض أقل|Show less|Свернуть'):t('לכל 31 הסעיפים|عرض كل البنود الـ31|See all 31 items|Все 31 пункт')}</button></div>`:''}`;
}
function fmt(n){
 const f=new Intl.NumberFormat(lang==='ru'?'ru-RU':'en-US',{minimumFractionDigits:2,maximumFractionDigits:2}).format(n);
 return lang==='en'?'₪'+f:f+' ₪';
}
function calcInput(k){
 const d=byId(k);
 return `<label class="amount cat-${d.cat}" for="in-${k}"><span class="cico">${icon(d.icon,21)}</span>
 <span class="amount-copy">${t(d.name)}<small dir="ltr">${t(d.value)}</small></span><span class="inputbox"><span aria-hidden="true">₪</span><input id="in-${k}" name="${k}" autocomplete="off" inputmode="decimal" dir="ltr" maxlength="11" placeholder="0" value="${esc(amounts[k])}"></span></label>`;
}
function calcSection(){
 return `<section id="calc" class="calc band"><div class="page">
 <h2>${ui.price}</h2><p class="intro">${t('הזינו סכומים מחשבונות 2026. אפשר להשאיר שדות ריקים.|أدخلوا مبالغ من فواتير 2026. يمكن ترك حقول فارغة.|Enter amounts from your 2026 bills. You can leave fields blank.|Введите суммы из счетов за 2026 год. Поля можно оставлять пустыми.')}</p>
 <div class="calc-grid"><div class="inputs">
 <div class="switch" role="group" aria-label="${t('תקופת חשבון|فترة الفاتورة|Bill period|Период расчёта')}">
 <button data-do="period" data-key="1" aria-pressed="${cycle===1}">${t('חשבון חודשי|فاتورة شهرية|Monthly|За месяц')}</button><button data-do="period" data-key="2" aria-pressed="${cycle===2}">${t('חשבון דו־חודשי|فاتورة لشهرين|Two months|За два месяца')}</button></div>
 ${['water','power','house'].map(calcInput).join('')}
 <label class="opt"><input type="checkbox" id="forecast" ${forecasts?'checked':''}><span>${t('לכלול תחזיות למזון ולשכירות|إضافة توقّعات الغذاء والإيجار|Include food and rent forecasts|Добавить прогноз по продуктам и аренде')}</span></label>
 <div id="forecast-block" ${forecasts?'':'hidden'}><p>${t('בסעיפים האלה מזינים סכום לחודש אחד. ההערכה מניחה שנה מלאה במחיר החדש.|لهذه البنود أدخلوا مبلغ شهر واحد. التقدير يفترض سنة كاملة بالسعر الجديد.|Enter one month for these items. The estimate assumes a full year at the new price.|Для этих строк введите сумму за месяц. Расчёт предполагает целый год по новой цене.')}</p>${['basket','rent'].map(calcInput).join('')}</div>
 <div class="calc-ctrl"><button data-do="demo">${icon('sparkles',17)}${ui.demo}</button><button data-do="reset">${icon('rotate-ccw',16)}${ui.reset}</button></div>
 </div><div class="slip-wrap"><div class="slip"><div class="tape"></div>
 <h3>${ui.receipt}</h3><div id="total" aria-live="polite" aria-atomic="true"></div>
 <div class="receipt-end">${t('רוצים שקית? בעצם, עזבו.|بدّكم كيس؟ خلّص، بلاها.|Want a bag? On second thought, never mind.|Пакет нужен? Хотя ладно, забудьте.')}</div><div class="barcode"></div></div>
 <p class="privacy">${icon('lock-keyhole',16)}${t('המספרים נשארים בדפדפן ונמחקים ברענון.|الأرقام تبقى في المتصفّح وتُحذف عند التحديث.|Numbers stay in this browser and clear on refresh.|Данные остаются в браузере и исчезнут при обновлении.')}</p></div></div>
 <details><summary>${t('איך חישבנו?|كيف حسبنا؟|How we calculate|Как мы считаем')}</summary><p>${t('מכפילים כל חשבון חודשי בשיעור העדכון שלו, ואת התוצאה ב־12. חשבון לחודשיים מחלקים קודם בשתיים. במים השתמשנו בממוצע בתאגידים עירוניים, בחשמל בחשבון מייצג ובארנונה בשיעור הבסיס הארצי. החישוב מניח צריכה קבועה. הסכומים מעוגלים לתצוגה בלבד. הנחות, שינויים מקומיים ומועדי חידוש חוזים עשויים לשנות את התוצאה. תחזית המזון נעה בין 2% ל־2.5% והשכירות מוערכת ב־3%.|نضرب مبلغ الشهر بنسبة الزيادة ثم في 12. نقسم فاتورة الشهرين على اثنين أولًا. استخدمنا متوسّط شركات المياه البلدية وفاتورة كهرباء نموذجية ونسبة الأرنونا الأساسية مع ثبات الاستهلاك. نقرّب الأرقام للعرض فقط. قد تؤثر التخفيضات والتغييرات المحلية ومواعيد تجديد العقود. توقّع الغذاء بين 2% و2.5% والإيجار 3%.|Each monthly bill is multiplied by its rate and by 12 for a year. Two-month bills are halved first. We use municipal water averages, a representative electricity bill and the national arnona adjustment, assuming constant consumption. Rounding is for display only. Local rates, discounts and renewal dates can change the result. The food forecast is 2–2.5%, rent 3%.|Сумму за месяц умножаем на ставку и на 12. Счёт за два месяца сначала делим пополам. Берём средний тариф водоканалов, типовой счёт за электричество и базовый рост арноны при постоянном потреблении. Цифры округлены только для показа. Скидки, местные ставки и сроки договоров влияют на итог. Прогноз для продуктов — 2–2,5%, для аренды — 3%.')}</p></details>
 </div></section>`;
}
function numberOf(s){
 const raw=s.replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/[٬\s]/g,'').replace(/٫/g,'.');
 const val=raw.replace(/[.,](?=\d{3}(?:[.,]|$))/g,'').replace(',','.');
 const n=Number(val);
 return Number.isFinite(n)&&n>0?n:0;
}
function calc(){
 let k=key=>numberOf(amounts[key])*rates[key]/(key==='basket'||key==='rent'?1:cycle);
 const fixed=k('water')+k('power')+k('house'), extra=forecasts?k('basket')+k('rent'):0, hi=extra+(forecasts ? .005*numberOf(amounts.basket):0);
 return {fixed,extra,hi,k};
}
function updateTotal(){
 const {fixed,extra,hi,k}=calc();
 const cash=(l,h=l)=>`<bdi dir="ltr">${fmt(l)}${Math.abs(l-h)>.001?' – '+fmt(h):''}</bdi>`;
 const total=fixed+extra;
 const lines=['water','power','house'].map(id=>'<div class="subtotal"><span>'+t(byId(id).name)+'</span><b>'+cash(k(id))+'</b></div>').join('');
 $('#total').innerHTML=`${lines}
 ${forecasts?`<div class="subtotal"><span>${t('תחזיות לחודש|توقّعات شهريّة|Monthly forecasts|Прогноз за месяц')}</span><b>${cash(extra,hi)}</b></div>`:''}
 <div class="monthly"><span>${t('סה״כ לחודש|المجموع الشهري|Monthly total|Итого за месяц')}</span><b>${cash(total,fixed+hi)}</b></div>
 <div class="yearly ${hi>extra?'range':''}"><span>${t('תוספת לשנה|إضافة سنوية|Extra per year|Доплата за год')}</span><strong>${cash(total*12,(fixed+hi)*12)}</strong></div>`;
}

function quizSection(){
 return `<section class="quiz" id="quiz"><div class="page quiz-area">
 <div class="quiz-art"><h2>${ui.quiz}</h2><img src="${asset('receipt.webp')}" alt="" loading="lazy" width="245" height="245"></div>
 <div class="game" id="game" aria-live="polite"></div></div></section>`;
}
function renderQuiz(focus=false){
 const over=qIndex>=quiz.length;
 const [id,truth,prompt,why]=quiz[qIndex]||[];
 const picked=answer!==null;
 const count=`<bdi dir="ltr">${score} / ${quiz.length}</bdi>`;
 const again=t('משחק נוסף|العبوا مرّة ثانية|Play again|Сыграть снова');
 const good=t('בול!|بالضبط!|Spot on!|Верно!'), bad=t('כמעט!|قريبة!|Almost!|Почти!');
 $('#game').innerHTML=over?`<span class="quiz-label">${t('התוצאה שלכם|نتيجتكم|Your score|Ваш результат')}</span><h3 tabindex="-1">${count}</h3>
 <p>${score>=4?t('אפשר לעבוד בקופה. או לפחות להתווכח איתה.|بتقدروا تشتغلوا عالكاشير. أو تتناقشوا معه.|Ready to run the checkout. Or at least argue with it.|Можно работать на кассе. Или хотя бы с ней спорить.'):t('החדשות הטובות הן שסיבוב נוסף עדיין בחינם.|الخبر الحلو إنّ الجولة الثانية لسه ببلاش.|Good news. The next round is still free.|Хорошая новость — ещё один раунд пока бесплатный.')}</p>
 <button class="btn main-btn mini" data-do="replay">${icon('rotate-ccw')}${again}</button>`:
 `<span class="quiz-label">${t('שאלה|السؤال|Question|Вопрос')} <bdi dir="ltr">${qIndex+1} / ${quiz.length}</bdi></span>
 <h3 tabindex="-1">${t(prompt)}</h3>
 <div class="answers">${[true,false].map(v=>`<button class="btn ${v?'yes':'no'} ${picked&&v===truth?'right-answer':''}" data-do="answer" data-key="${v}" ${picked?'disabled':''}>${icon(v?'check':'x',20)}${v?t('אמת|صحّ|True|Правда'):t('בלוף|حكي|Bluff|Блеф')}</button>`).join('')}</div>
 ${picked?`<p class="why"><b>${truth===answer?good:bad}</b> ${t(why)}</p>
 <div class="next-row"><button class="btn mini main-btn" data-do="next">${qIndex===quiz.length-1?t('לתוצאה|النتيجة|See score|Результат'):t('השאלה הבאה|السؤال التالي|Next question|Дальше')}</button><button class="text-link" data-do="entry" data-key="${id}">${ui.info}</button></div>`:''}`;
 if(focus)$('#game '+(picked&&!over?'[data-do="next"]':'h3')).focus({preventScroll:true});
}
function render(){
 root.lang=lang;root.dir=['he','ar'].includes(lang)?'rtl':'ltr';ui=words();
 document.title=ui.name+'! • '+ui.guide;
 $('#app').innerHTML=header()+'<main>'+hero()+catalogue()+calcSection()+quizSection()+'</main>'+`<footer><div class="page foot">${brand()}<span>${ui.date}</span><button class="text-link" data-do="sources">${t('מקורות ושיטת החישוב|المصادر وطريقة الحساب|Sources & method|Источники и расчёт')}</button><button class="text-link" data-do="joke">${ui.more}</button></div></footer>`;
 showResults();updateTotal();renderQuiz();
}
const sourceNames={
 gov:'ynet • תקציב|ynet • الميزانية|ynet • budget|ynet • бюджет',taxopts:'ynet • מיסוי|ynet • الضرائب|ynet • taxes|ynet • налоги',
 arn:'משרד הפנים|وزارة الداخلية|Interior Ministry|МВД',waterReg:'רשות המים|سلطة المياه|Water Authority|Управление водоснабжения',elec:'רשות החשמל|سلطة الكهرباء|Electricity Authority|Управление электроэнергетики',tax:'הכנסת|الكنيست|Knesset|Кнессет',btl:'משרד האוצר|وزارة المالية|Finance Ministry|Минфин',committee:'זמן כנסת|زمان كنيست|Zman Knesset|Zman Knesset',gas26:'בלו 2026|ضريبة 2026|Excise 2026|Акциз 2026',gas27:'בלו 2027|ضريبة 2027|Excise 2027|Акциз 2027',health:'מכבי|مكابي|Maccabi|Маккаби',card2:'ישראכרט|يسرأكارت|Isracard|Исракарт',test:'משרד התחבורה|وزارة المواصلات|Transport Ministry|Минтранс',taxair:'רשות המסים|سلطة الضرائب|Tax Authority|Налоговое управление',duty:'צו המכס|أمر الجمارك|Customs order|Таможенный приказ'
};
function refs(d){
 return d.refs.map(k=>`<a href="${sources[k]}" target="_blank" rel="noopener noreferrer" dir="auto">${sourceNames[k]?t(sourceNames[k]):new URL(sources[k]).hostname.replace('www.','')}</a>`).join(' ');
}
function popup(content,cls){
 modal.className=cls;
 modal.innerHTML=`<button class="close" aria-label="${ui.close}" data-do="close">${icon('x',23)}</button>${content}`;
 if(!modal.open)modal.showModal();modal.scrollTop=0;
 modal.querySelector('#dialog-title').focus({preventScroll:true});
}
function detail(d){
 const joke=d.joke||asides[d.id];
 popup(`<div class="detail-head color-${d.id}"><div>${badge(d)}<h2 id="dialog-title" tabindex="-1">${t(d.name)}</h2><strong>${value(d)}</strong></div><div class="detail-art">${art(d)}</div></div>
 <div class="detail-content"><p>${t(d.description)}</p>
 ${joke?`<blockquote>${wink}<span>${t(joke)}</span></blockquote>`:''}
 <div class="source-group"><b>${ui.sources}</b>${refs(d)}</div><span class="date">${ui.date}</span>
 ${rates[d.id]?`<button class="btn main-btn mini" data-do="to-calc" data-key="${d.id}">${icon('calculator',19)}${ui.price}</button>`:''}</div>`,'detail');
}
function sourceDirectory(){
 popup(`<div class="directory"><h2 id="dialog-title" tabindex="-1">${ui.sources}</h2>
 <strong>${ui.date}</strong><p>${t('הנתונים משקפים את הפרסומים במועד הזה ועשויים להשתנות. התעריפים מבוססים על פרסומי הרשויות. הודעות ספקים, תחזיות והצעות מסומנות בנפרד. המקורות ברובם בעברית.|تعكس الأرقام ما نُشر في هذا التاريخ وقد تتغيّر. التعرفات من إعلانات رسمية. ميّزنا إعلانات المورّدين والتوقّعات والمقترحات. معظم المصادر بالعبرية.|This snapshot reflects announcements on that date and may change. Tariffs come from public authorities. Supplier notices, forecasts and proposals are labelled separately. Most sources are in Hebrew.|Это срез публикаций на указанную дату. Данные могут измениться. Тарифы взяты из официальных сообщений. Заявления поставщиков, прогнозы и предложения отмечены отдельно. Источники в основном на иврите.')}</p>
 <button class="text-link" data-do="method">${t('איך המחשבון עובד?|كيف تعمل الحاسبة؟|Calculator method|Как работает калькулятор')}</button>
 ${filters.slice(1).map(([k,name])=>`<h3>${t(name)}</h3>${entries.filter(d=>d.cat===k).map(d=>`<div class="ref-row"><b>${t(d.name)}</b><span>${refs(d)}</span></div>`).join('')}`).join('')}</div>`,'ref-modal');
}
function tellJoke(sharing=false){
 if(!sharing||jokeIndex<0){
   let i=Math.floor(Math.random()*(jokes.length-1));
   jokeIndex=jokeIndex===-1?Math.floor(Math.random()*jokes.length):i>=jokeIndex?i+1:i;
 }
 popup(`<div class="joke-box"><img width="84" height="84" src="${asset('coin.svg')}" alt="">
 <h2 id="dialog-title" tabindex="-1">${t('צחוק על חשבוננו|الضحكة علينا|This laugh’s on us|Шутка за наш счёт')}</h2>
 <p id="quip" dir="auto">${t(jokes[jokeIndex])}</p>
 <div class="actions"><button class="btn main-btn mini" data-do="joke">${icon('shuffle',18)}${ui.more}</button>
 ${typeof navigator.share==='function'?`<button class="btn mini" data-do="send">${icon('share-2',18)}${ui.share}</button>`:''}
 <button class="btn mini" data-do="copy">${icon('copy',18)}${ui.copy}</button></div><div id="copy-info" role="status"></div></div>`,'fun');
}
async function copyJoke(native){
 const publicPage=location.protocol==='https:'?'\n'+location.origin+location.pathname+(lang==='he'?'':'?lang='+lang):'';
 const text=t(jokes[jokeIndex])+'\n\n'+ui.name+'! • '+ui.guide+publicPage;
 const feedback=$('#copy-info');
 if(native&&navigator.share){
   try{await navigator.share({text});return}catch(err){if(err.name==='AbortError')return}
 }
 try{await navigator.clipboard.writeText(text);feedback.textContent=ui.copied}
 catch{
  const area=document.createElement('textarea');area.value=text;area.readOnly=true;area.dir='auto';
  area.setAttribute('aria-label',ui.copy);feedback.replaceChildren(area);area.focus();area.select();
  try{if(document.execCommand('copy'))feedback.textContent=ui.copied}catch{}
 }
}
function changeFilters(){
 expanded=false;$('#status').value=statusFilter;
 document.querySelectorAll('.chip').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.key===category)));
 showResults();
}
function setCycle(num){
 if(num===cycle)return;
 // Preserve the user's entries, changing the period they refer to.
 cycle=num;
 document.querySelectorAll('[data-do="period"]').forEach(btn=>btn.setAttribute('aria-pressed',String(Number(btn.dataset.key)===cycle)));
 updateTotal();
}
function setForecast(enabled){
 forecasts=enabled;$('#forecast').checked=enabled;$('#forecast-block').hidden=!enabled;updateTotal();
}
function menu(open){
 $('#mobnav').hidden=!open;$('.mob').setAttribute('aria-expanded',String(open));$('.mob').innerHTML=icon(open?'x':'menu',26);
}
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!$('#mobnav').hidden){menu(false);$('.mob').focus()}});
document.addEventListener('change',event=>{
 const el=event.target;
 if(el.id==='language'){
  lang=el.value;render();
  const url=new URL(location.href);url.searchParams.set('lang',lang);
  try{history.replaceState(null,'',url)}catch{}$('#language').focus({preventScroll:true});
 }
 if(el.id==='status'){statusFilter=el.value;changeFilters()}
 if(el.id==='forecast')setForecast(el.checked);
});
document.addEventListener('input',event=>{
 const el=event.target;
 if(!el.matches('.amount input'))return;
 const s=el.value.replace(/[^0-9٠-٩.,٫]/g,'');
 if(s!==el.value)el.value=s;
 amounts[el.name]=s;updateTotal();
});
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});
document.addEventListener('click',event=>{
 const btn=event.target.closest('[data-do]'), action=btn?.dataset.do, key=btn?.dataset.key;
 if(action!=='menu'&&!$('#mobnav').hidden)menu(false);
 switch(action){
 case 'menu':menu($('#mobnav').hidden);break;
 case 'entry':detail(byId(key));break;
 case 'close':modal.close();break;
 case 'sources':sourceDirectory();break;
 case 'method':modal.close();$('#calc details').open=true;$('#calc details').scrollIntoView({block:'center'});$('#calc summary').focus({preventScroll:true});break;
 case 'to-calc':modal.close();if(['basket','rent'].includes(key))setForecast(true);$('#in-'+key).focus({preventScroll:true});$('#calc').scrollIntoView();break;
 case 'joke':tellJoke();break;
 case 'share':tellJoke(true);break;
 case 'send':copyJoke(true);break;
 case 'copy':copyJoke(false);break;
 case 'cat':category=key;changeFilters();break;
 case 'clear':category='all';statusFilter='all';changeFilters();$('.chip').focus();break;
 case 'expand':expanded=!expanded;showResults();
  if(expanded){$('#extra').scrollIntoView({block:'start'});$('#extra button').focus({preventScroll:true})}else{$('#prices').scrollIntoView();$('.chip').focus({preventScroll:true})}break;
 case 'period':setCycle(Number(key));break;
 case 'reset':case 'demo':{
  const ex=action==='demo'?{water:220*cycle,power:550*cycle,house:650*cycle,basket:forecasts?2000:'',rent:forecasts?5000:''}:{};
  Object.keys(amounts).forEach(k=>{$('#in-'+k).value=amounts[k]=String(ex[k]??'')});
  if(action==='reset'){setCycle(1);setForecast(false)}updateTotal();break;}
 case 'answer':if(answer!==null||qIndex>=quiz.length)break;answer=key==='true';if(answer===quiz[qIndex][1])score++;renderQuiz(true);break;
 case 'next':answer=null;qIndex++;renderQuiz(true);break;
 case 'replay':qIndex=0;score=0;answer=null;renderQuiz(true);break;
 }
});
render();

