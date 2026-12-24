"use strict";
// The original recipe data, migration keys and editor remain in index.html.
// All new data lives in separate localStorage keys; no server or API needed.
const extra = {
 ru:{shopTop:"Покупки",shopTitle:"Список покупок",authorAll:"Все авторы",timeAll:"Любое время",fast:"До 30 мин",medium:"До 60 мин",long:"Более 60 мин",fav:"Избранное",feature:"Из семейной коллекции",placeholder:"Иллюстрация",scale:"Пересчитать ингредиенты",batch:"От исходного объёма",anchor:"По ингредиенту",factor:"Множитель",target:"Новое количество",reset:"Сброс",reference:"Выберите количество",scaleHelp:"Количество округляется; время, размер формы и шаги остаются исходными. Дробные яйца и специи корректируйте по вкусу.",scaled:"Количество пересчитано",addShop:"В список покупок",added:"Добавлено в список",shopEmpty:"Список пуст. Откройте рецепт и добавьте ингредиенты.",copy:"Копировать список",clear:"Очистить список",removeGroup:"Убрать",copied:"Список скопирован",copyFail:"Не удалось скопировать. Выделите текст списка вручную.",clearConfirm:"Очистить весь список покупок?",cook:"Режим готовки",exitCook:"Все шаги",prev:"Назад",next:"Далее",finish:"Готово",step:"Шаг",timer:"Таймер",stop:"Стоп",pause:"Пауза",resume:"Продолжить",timerDone:"Время вышло!",replaceTimer:"Заменить текущий таймер?",min:"мин",allDone:"Все шаги пройдены!",favoriteAdd:"В избранное",favoriteRemove:"Убрать из избранного",saveFailed:"Не удалось сохранить изменения на этом устройстве.",originalPhoto:"Фото блюда",manualTimer:"Свой таймер",manualPrompt:"Введите время в минутах (1–1440)",shopNote:"Количество сохраняется на момент добавления. Повторное добавление рецепта обновит его список.",noPhoto:"Нет фото"},
 en:{shopTop:"Shopping",shopTitle:"Shopping list",authorAll:"All authors",timeAll:"Any time",fast:"Up to 30 min",medium:"Up to 60 min",long:"Over 60 min",fav:"Favorites",feature:"From the family collection",placeholder:"Illustration",scale:"Scale ingredients",batch:"Original batch multiple",anchor:"By ingredient",factor:"Multiplier",target:"New amount",reset:"Reset",reference:"Choose an amount",scaleHelp:"Amounts are rounded; cook times, tin sizes and steps stay as originally written. Adjust fractional eggs and seasoning as needed.",scaled:"Quantities scaled",addShop:"Add to shopping list",added:"Added to shopping list",shopEmpty:"Your list is empty. Open a recipe to add its ingredients.",copy:"Copy list",clear:"Clear list",removeGroup:"Remove",copied:"List copied",copyFail:"Could not copy. Select the list text manually.",clearConfirm:"Clear the entire shopping list?",cook:"Cooking mode",exitCook:"All steps",prev:"Back",next:"Next",finish:"Finish",step:"Step",timer:"Timer",stop:"Stop",pause:"Pause",resume:"Resume",timerDone:"Time is up!",replaceTimer:"Replace the current timer?",min:"min",allDone:"All steps complete!",favoriteAdd:"Save to favorites",favoriteRemove:"Remove favorite",saveFailed:"Could not save changes on this device.",originalPhoto:"Dish photo",manualTimer:"Custom timer",manualPrompt:"Enter minutes (1–1440)",shopNote:"Amounts are saved when added. Adding the same recipe again replaces its shopping items.",noPhoto:"No photo"}
};
for(const lang of ["ru","en"]) Object.assign(UI[lang],extra[lang]);
UI.ru.heroEyebrow="Рецепты, которые хочется сохранить";
UI.en.heroEyebrow="Recipes worth keeping";
UI.ru.photoGuideSteps[1]="Откройте папку photos на GitHub, выберите нужную ветку и используйте Add file → Upload files."; UI.en.photoGuideSteps[1]="Open the photos folder on GitHub, select the intended branch, and choose Add file → Upload files."; UI.ru.photoGuideSteps[3]="После загрузки в выбранную ветку иллюстрация будет заменена фотографией."; UI.en.photoGuideSteps[3]="After the photo is uploaded to the selected branch, it replaces the illustration.";
UI.ru.brand="Семейная книга"; UI.en.brand="Family recipe book";
UI.ru.allRecipes="Оглавление"; UI.en.allRecipes="Contents";
UI.ru.photoGuide="Фотографии"; UI.en.photoGuide="Photos";
UI.ru.open="Читать рецепт"; UI.en.open="Read recipe";
UI.ru.footer="Сделано для семьи. Добавленные рецепты сохраняются на этом устройстве."; UI.en.footer="Made for the family. Added recipes are saved on this device.";
UI.ru.heroDescription="Рецепты семьи Карих, Пирожниковых, Болбенковых, Щербаковых, Ноздриных, Соколовых и наших близких. Передаём из поколения в поколение.";
UI.en.heroDescription="Recipes from the Karikh, Pirozhnikov, Bolbenkov, Shcherbakov, Nozdrin, Sokolov families and friends. Passed from one generation to the next.";
const $=id=>document.getElementById(id), tr=k=>UI[currentLanguage][k] || k;
const FAVORITES_KEY="familyRecipeBook_favorites_v1", SHOP_KEY="familyRecipeBook_shopping_v1";
function readArray(key){try{const a=JSON.parse(safeGet(key)||"[]");return Array.isArray(a)?a:[]}catch{return []}}
let favorites=new Set(readArray(FAVORITES_KEY)), shopping=readArray(SHOP_KEY);
let favoriteOnly=false, authorChoice="", timeChoice="";
let activeRecipe=null, factor=1, chosenMode="batch", checkedIngredients=new Set(), cookMode=false, stepIndex=0, toastId;
const shopDialog=$("shopDialog");
function toast(message){$("toast").textContent=message;$("toast").hidden=false;clearTimeout(toastId);toastId=setTimeout(()=>$("toast").hidden=true,2400)}
function persistFavorites(){if(!safeSet(FAVORITES_KEY,JSON.stringify([...favorites])))toast(tr("saveFailed"))}
function persistShop(){if(!safeSet(SHOP_KEY,JSON.stringify(shopping)))toast(tr("saveFailed"))}
function toggleFavorite(id){favorites.has(id)?favorites.delete(id):favorites.add(id);persistFavorites();renderRecipes();if(activeRecipe?.id===id&&recipeDialog.open){const b=$("recipeFav");if(b){b.textContent=favorites.has(id)?"♥":"♡";b.setAttribute("aria-label",tr(favorites.has(id)?"favoriteRemove":"favoriteAdd"));b.setAttribute("aria-pressed",String(favorites.has(id)))}}}
function timeMinutes(str=""){const s=str.toLowerCase().replace(/,/g,".");if(/д[её]н|дня|дней|day|полдня|несколько часов|several hours|half a day/.test(s))return 9999;const h=s.match(/(\d+(?:\.\d+)?)\s*(?:час|ч\b|ч(?=\s|$)|hours?|hrs?|h\b)/u);const m=s.match(/(\d+(?:\.\d+)?)\s*(?:мин|minutes?|mins?|m\b)/u);const n=(h?Number(h[1])*60:0)+(m?Number(m[1]):0);return n||null}
function normalize(s){return String(s||"").toLowerCase().replace(/ё/g,"е").normalize("NFKC")}
filteredRecipes=function(){
 const terms=normalize(searchInput.value).split(/[,\s]+/).filter(Boolean);
 return recipes.filter(r=>{
  const en=r.en||{}, blob=normalize([r.title,r.author,r.category,r.description,...(r.ingredients||[]),en.title,en.author,en.category,en.description,...(en.ingredients||[])].join(" "));
  const time=timeMinutes(r.time);
  return (activeCategory==="Все"||r.category===activeCategory)&&(!authorChoice||r.author===authorChoice)&&(!favoriteOnly||favorites.has(r.id))&&(!timeChoice||(time!==null&&(timeChoice==="long"?time>60:time<=Number(timeChoice))))&&terms.every(word=>blob.includes(word));
 });
};
function updateFilters(){
 const authors=[...new Set(recipes.map(r=>r.author).filter(Boolean))].sort((a,b)=>a.localeCompare(b,currentLanguage));
 if(!authors.includes(authorChoice))authorChoice="";
 $("authorFilter").innerHTML='<option value="">'+esc(tr("authorAll"))+'</option>'+authors.map(author=>'<option value="'+esc(author)+'">'+esc(localizedRecipe(recipes.find(r=>r.author===author)).author||author)+'</option>').join("");
 $("authorFilter").value=authorChoice;
 $("timeFilter").innerHTML=[["","timeAll"],["30","fast"],["60","medium"],["long","long"]].map(([v,k])=>'<option value="'+v+'">'+esc(tr(k))+'</option>').join("");
 $("timeFilter").value=timeChoice;
 $("favoriteFilter").textContent=(favoriteOnly?"♥ ":"♡ ")+tr("fav");$("favoriteFilter").classList.toggle("btn-primary",favoriteOnly);$("favoriteFilter").setAttribute("aria-pressed",String(favoriteOnly));
 $("shopTop").textContent=tr("shopTop")+(shopping.length?" · "+shopping.length:"");
}
const oldRefresh=refresh;
refresh=function(){updateFilters();oldRefresh();renderHero()};
function renderHero(){
 const src=recipes.find(r=>r.id==="charlotte-masha-baba-tanya")||recipes[0];
 $("heroVisual").innerHTML='<div class="cover-plate"><img class="cover-art" src="cover-art.webp" alt="" fetchpriority="high"></div>'+(src?'<button class="hero-caption" type="button"><small>'+esc(tr("feature"))+'</small><span>'+esc(localizedRecipe(src).title)+'</span></button>':"");
 $("heroVisual").querySelector("button")?.addEventListener("click",()=>openRecipe(src.id));
}
function localizePhotoBadges(root){root.querySelectorAll(".placeholder-badge").forEach(b=>b.textContent=tr("placeholder"))}
const baseRecipeImage=recipeImage;
recipeImage=function(source,context="card"){return baseRecipeImage(source,context)|| (context==="card"?'<div class="card-image" style="display:grid;place-items:center;color:var(--muted)">'+esc(tr("noPhoto"))+'</div>':"")};
searchInput.removeEventListener("input",renderRecipes);
renderRecipes=function(){
 const list=filteredRecipes();
 $("resultLabel").textContent=tr("shown").replace("{shown}",list.length).replace("{total}",recipes.length);
 if(!list.length){grid.innerHTML='<div class="empty"><strong>'+esc(tr("empty"))+'</strong><p>'+esc(tr("emptyHelp"))+'</p><button class="btn" id="resetFilters">'+esc(tr("reset"))+'</button></div>';$("resetFilters").onclick=()=>{activeCategory="Все";authorChoice="";timeChoice="";favoriteOnly=false;searchInput.value="";refresh()};return}
 grid.innerHTML=list.map(source=>{const r=localizedRecipe(source), fav=favorites.has(source.id);return '<article class="card" tabindex="0" role="button" aria-label="'+esc(r.title)+'" data-id="'+esc(source.id)+'">'+recipeImage(source,"card")+'<div class="card-content"><div class="card-top"><span class="tag">'+esc(r.category||tr("other"))+'</span><button class="favorite" type="button" aria-pressed="'+fav+'" aria-label="'+esc(tr(fav?"favoriteRemove":"favoriteAdd"))+'">'+(fav?"♥":"♡")+'</button></div><h3>'+esc(r.title)+'</h3><div class="author">'+esc(r.author||tr("familyRecipe"))+'</div><div class="desc">'+esc(r.description||"")+'</div><div class="card-bottom"><span>'+esc(r.time||"")+'</span><span class="open-link">'+esc(tr("open"))+'</span></div></div></article>'}).join("");
 localizePhotoBadges(grid);
 grid.querySelectorAll(".card").forEach(card=>{card.onclick=e=>{if(!e.target.closest(".favorite"))openRecipe(card.dataset.id)};card.onkeydown=e=>{if(e.target===card&&(e.key==="Enter"||e.key===" ")){e.preventDefault();openRecipe(card.dataset.id)}};card.querySelector(".favorite").onclick=e=>{e.stopPropagation();toggleFavorite(card.dataset.id);[...grid.querySelectorAll(".card")].find(c=>c.dataset.id===card.dataset.id)?.querySelector(".favorite")?.focus()}});
};
searchInput.addEventListener("input",renderRecipes);
$("authorFilter").onchange=e=>{authorChoice=e.target.value;renderRecipes()};$("timeFilter").onchange=e=>{timeChoice=e.target.value;renderRecipes()};$("favoriteFilter").onclick=()=>{favoriteOnly=!favoriteOnly;updateFilters();renderRecipes()};
$("photoGuideFooter").onclick=()=>photoGuideDialog.showModal();
// Ingredient amounts: only numbers in the amount portion, never names, percentages or ratios.
const fractionMap={"½":.5,"⅓":1/3,"⅔":2/3,"¼":.25,"¾":.75,"⅛":.125,"⅜":.375,"⅝":.625,"⅞":.875,"⅕":.2,"⅖":.4,"⅗":.6,"⅘":.8};
const numberPattern="(?:\\d+\\s*[½⅓⅔¼¾⅛⅜⅝⅞⅕⅖⅗⅘]|\\d+\\s+\\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:[.,]\\d+)?|[½⅓⅔¼¾⅛⅜⅝⅞⅕⅖⅗⅘])";
function parseAmount(s){s=s.trim();const f=s.at(-1);if(f in fractionMap)return Number(s.slice(0,-1).trim()||0)+fractionMap[f];if(s.includes("/")){const parts=s.split(/\s+/),[n,d]=parts.at(-1).split("/").map(Number);return (parts.length>1?Number(parts[0]):0)+n/d}return Number(s.replace(",","."))}
function amounts(line){
 const sep=line.search(/\s+[-–—]\s+/);if(sep<0)return [];
 const offset=sep+line.slice(sep).match(/^\s+[-–—]\s+/)[0].length, rest=line.slice(offset);
 const re=new RegExp(numberPattern+"(?:\\s*[-–—]\\s*"+numberPattern+")?","g");
 return [...rest.matchAll(re)].filter(m=>{
   const tail=rest.slice(m.index+m[0].length),before=rest.slice(0,m.index);
   return !/^\s*[%°/:]/.test(tail)&&!/[\d/.:]$/.test(before)&&!/^\s*(?:st|nd|rd|th)\b/i.test(tail);
 }).map(m=>{
  const raw=m[0],parts=raw.split(/\s*[-–—]\s*/),values=parts.map(parseAmount);
  const suffix=rest.slice(m.index+raw.length);
  const unit=(suffix.match(/^\s*([\p{L}.]+(?:\s+[\p{L}.]+)?)/u)?.[1]||"").trim();
  return {start:offset+m.index,end:offset+m.index+raw.length,raw,values,unit};
 }).filter(x=>x.values.every(v=>Number.isFinite(v)&&v>0));
}
function fmt(n){return new Intl.NumberFormat(currentLanguage==="ru"?"ru-RU":"en-US",{maximumFractionDigits:2,useGrouping:false}).format(n)}
function scaleLine(line,f){if(Math.abs(f-1)<1e-8)return line;const tokens=amounts(line);let result=line;for(const t of tokens.reverse())result=result.slice(0,t.start)+t.values.map(x=>fmt(x*f)).join("–")+result.slice(t.end);return result}
function anchors(lines){return lines.flatMap((line,i)=>amounts(line).filter(a=>a.values.length===1).map(a=>({...a,line:i,label:line.slice(0,line.search(/\s+[-–—]\s+/))+" · "+a.raw+" "+a.unit})))}
function anchorUnit(a){const first=a.unit.split(/\s/)[0].toLowerCase();if(["кг","kg"].includes(first))return {unit:"g",ratio:1000,label:currentLanguage==="ru"?"г":"g"};if(["л","l","litre","liter","litres","liters"].includes(first))return {unit:"ml",ratio:1000,label:currentLanguage==="ru"?"мл":"ml"};if(["г","g"].includes(first))return{unit:"g",ratio:1,label:currentLanguage==="ru"?"г":"g"};if(["мл","ml"].includes(first))return{unit:"ml",ratio:1,label:currentLanguage==="ru"?"мл":"ml"};return{unit:first,ratio:1,label:a.unit}}
function renderIngredients(){const r=localizedRecipe(activeRecipe);$("ingredientList").innerHTML=(r.ingredients||[]).map((line,i)=>'<li><label class="ingredient-check"><input type="checkbox" data-i="'+i+'" '+(checkedIngredients.has(i)?"checked":"")+'><span>'+esc(scaleLine(line,factor))+'</span></label></li>').join("");$("ingredientList").querySelectorAll("input").forEach(el=>el.onchange=()=>{const i=Number(el.dataset.i);el.checked?checkedIngredients.add(i):checkedIngredients.delete(i)});$("scaleStatus").textContent=factor===1?"":tr("scaled")+" × "+fmt(factor)}
function scaleControls(){
 const r=localizedRecipe(activeRecipe), points=anchors(r.ingredients||[]);
 $("scaleControls").innerHTML='<label>'+esc(tr("scale"))+'<select id="scaleMode"><option value="batch">'+esc(tr("batch"))+'</option><option value="anchor" '+(!points.length?"disabled":"")+'>'+esc(tr("anchor"))+'</option></select></label><div id="scaleOptions"></div><p class="scale-hint">'+esc(tr("scaleHelp"))+'</p><p class="scale-hint" id="scaleStatus" aria-live="polite"></p>';
 $("scaleMode").value=chosenMode;$("scaleMode").onchange=()=>{chosenMode=$("scaleMode").value;drawOptions()};
 function drawOptions(){
  if(chosenMode==="batch"){$("scaleOptions").innerHTML='<label>'+esc(tr("factor"))+'<div class="scale-row"><button type="button" class="btn" id="smaller" aria-label="−">−</button><input id="batchFactor" type="number" min="0.05" max="100" step="any" value="'+factor+'"><button type="button" class="btn" id="larger" aria-label="+">+</button><button type="button" class="btn" id="resetScale">'+esc(tr("reset"))+'</button></div></label>';const f=$("batchFactor");f.oninput=()=>{const n=Number(f.value);if(n>=.05&&n<=100){factor=n;renderIngredients()}};$("smaller").onclick=()=>{factor=Math.max(.05,Math.round((factor-.25)*100)/100);f.value=factor;renderIngredients()};$("larger").onclick=()=>{factor=Math.min(100,Math.round((factor+.25)*100)/100);f.value=factor;renderIngredients()};}
  else{$("scaleOptions").innerHTML='<label>'+esc(tr("reference"))+'<select id="referenceAmount">'+points.map((a,i)=>'<option value="'+i+'">'+esc(a.label)+'</option>').join("")+'</select></label><label>'+esc(tr("target"))+' <span id="anchorLabel"></span><div class="scale-row"><input id="targetAmount" type="number" min="0.01" step="any"><button type="button" class="btn" id="resetScale">'+esc(tr("reset"))+'</button></div></label>';const sel=$("referenceAmount"),inp=$("targetAmount");function setAnchor(){const a=points[Number(sel.value)],u=anchorUnit(a);$("anchorLabel").textContent="("+u.label+")";inp.value=Number((a.values[0]*u.ratio*factor).toFixed(4))}sel.onchange=setAnchor;inp.oninput=()=>{const a=points[Number(sel.value)],u=anchorUnit(a),n=Number(inp.value)/(a.values[0]*u.ratio);if(n>=.05&&n<=100){factor=n;renderIngredients()}};setAnchor()}
  $("resetScale").onclick=()=>{factor=1;drawOptions();renderIngredients()}
 }
 drawOptions();
}
// Timers attach only to explicit minute/hour durations, not to temperatures.
let activeTimer=null;
function timerChoices(step){const m=[...step.matchAll(/(\d+(?:[.,]\d+)?)(?:\s*[-–—]\s*\d+(?:[.,]\d+)?)?\s*(минут[а-я]*|мин\.?|час[а-я]*|ч\.?\s*(?=$|[,.;])|minutes?|mins?|hours?|hrs?)/giu)];return [...new Set(m.map(x=>Math.round(Number(x[1].replace(",","."))*(/^(час|ч|hour|hr)/i.test(x[2])?60:1))))].filter(n=>n>0&&n<=1440)}
function timerButtons(step){return timerChoices(step).map(n=>'<button class="step-timer" type="button" data-min="'+n+'">◷ '+n+' '+esc(tr("min"))+'</button>').join("")}
function connectTimers(root){root.querySelectorAll("[data-min]").forEach(b=>b.onclick=()=>startTimer(Number(b.dataset.min)))}
function startTimer(minutes){if(activeTimer&&remaining()>0&&!confirm(tr("replaceTimer")))return;activeTimer={end:Date.now()+minutes*60000,paused:null,done:false};drawTimer()}
function remaining(){return activeTimer?Math.max(0,activeTimer.paused??(activeTimer.end-Date.now())):0}
function drawTimer(){
 const hosts=[$("timerBanner"),$("recipeTimer")].filter(Boolean);for(const host of hosts){const visible=!!activeTimer;host.hidden=!visible||(host.id==="timerBanner"&&recipeDialog.open);host.classList.toggle("active",visible);if(!visible){host.innerHTML="";continue}
  const seconds=Math.ceil(remaining()/1000),display=seconds?Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0"):tr("timerDone");
  // Avoid rebuilding controls every second, so keyboard focus is retained.
  if(!host.querySelector(".timer-display")){host.innerHTML='<span class="timer-display"></span><button type="button" data-pause></button><button type="button" data-stop></button>';host.querySelector("[data-stop]").onclick=()=>{activeTimer=null;drawTimer()};host.querySelector("[data-pause]").onclick=()=>{if(!activeTimer||!remaining())return;if(activeTimer.paused!==null){activeTimer.end=Date.now()+activeTimer.paused;activeTimer.paused=null}else activeTimer.paused=remaining();drawTimer()}}
  host.querySelector(".timer-display").textContent=display;host.querySelector("[data-stop]").textContent=tr("stop");const p=host.querySelector("[data-pause]");p.textContent=tr(activeTimer.paused!==null?"resume":"pause");p.disabled=!seconds;
 }
 if(activeTimer&&!remaining()&&!activeTimer.done){activeTimer.done=true;try{const C=window.AudioContext||window.webkitAudioContext;if(C){const c=new C(),o=c.createOscillator(),g=c.createGain();o.connect(g);g.connect(c.destination);g.gain.value=.08;o.frequency.value=740;o.start();o.stop(c.currentTime+.4);o.onended=()=>c.close()}}catch{}}
}
setInterval(drawTimer,500);recipeDialog.addEventListener("close",()=>{activeRecipe=null;drawTimer()});
function renderSteps(){
 const r=localizedRecipe(activeRecipe),steps=r.steps||[],container=$("stepContent");
 $("cookToggle").textContent=tr(cookMode?"exitCook":"cook");
 if(!cookMode){container.innerHTML='<ol class="steps">'+steps.map(s=>'<li>'+esc(s)+'<div>'+timerButtons(s)+'</div></li>').join("")+'</ol>'}
 else if(stepIndex>=steps.length){container.innerHTML='<div class="cook-panel"><p>'+esc(tr("allDone"))+'</p><button class="btn" id="cookRestart">'+esc(tr("exitCook"))+'</button></div>';$("cookRestart").onclick=()=>{cookMode=false;renderSteps()}}
 else{container.innerHTML='<div class="cook-panel"><span class="cook-progress">'+esc(tr("step"))+' '+(stepIndex+1)+' / '+steps.length+'</span><p>'+esc(steps[stepIndex])+'</p><div>'+timerButtons(steps[stepIndex])+'</div><div class="cook-actions"><button class="btn" id="prevStep" '+(!stepIndex?"disabled":"")+'>'+esc(tr("prev"))+'</button><button class="btn" id="nextStep">'+esc(tr(stepIndex===steps.length-1?"finish":"next"))+'</button></div></div>';$("prevStep").onclick=()=>{stepIndex--;renderSteps()};$("nextStep").onclick=()=>{stepIndex++;renderSteps()}}
 connectTimers(container)
}
window.openRecipe=function(id){
 const src=recipes.find(r=>r.id===id);if(!src)return;activeRecipe=src;factor=1;chosenMode="batch";checkedIngredients=new Set();stepIndex=0;cookMode=false;const r=localizedRecipe(src),fav=favorites.has(id);
 $("recipeDialogBody").innerHTML='<div style="display:flex;justify-content:space-between;align-items:center;gap:12px"><div class="eyebrow">'+esc(r.author||tr("familyRecipe"))+'</div><button id="recipeFav" class="favorite" aria-pressed="'+fav+'" aria-label="'+esc(tr(fav?"favoriteRemove":"favoriteAdd"))+'">'+(fav?"♥":"♡")+'</button></div><h2 class="recipe-title">'+esc(r.title)+'</h2><div class="recipe-meta"><span>'+esc(r.category||tr("other"))+'</span>'+(r.time?'<span>◷ '+esc(r.time)+'</span>':"")+'</div>'+recipeImage(src,"modal")+(r.description?'<div class="recipe-lead">'+esc(r.description)+'</div>':"")+'<div class="timer-host" id="recipeTimer" aria-live="polite"></div><div class="recipe-layout"><section class="recipe-ingredients"><h3>'+esc(tr("ingredients"))+'</h3><div class="scale-panel" id="scaleControls"></div><ul class="ingredients" id="ingredientList"></ul><button class="btn btn-primary" id="addShopping" style="width:100%;margin-top:12px">'+esc(tr("addShop"))+'</button><p class="scale-hint" id="shopStatus" role="status"></p></section><section><h3>'+esc(tr("method"))+'</h3><div style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:14px"><button class="btn btn-primary" id="cookToggle"></button><button class="btn" id="manualTimer">'+esc(tr("manualTimer"))+'</button></div><div id="stepContent"></div>'+(r.note?'<div class="note"><strong>'+esc(tr("secret"))+'</strong><p style="margin:8px 0 0">'+esc(r.note)+'</p></div>':"")+'</section></div><div class="modal-actions"><button class="btn" id="printRecipe">'+esc(tr("print"))+'</button><button class="btn" id="editCurrent">'+esc(tr("edit"))+'</button><button class="btn danger" id="deleteCurrent">'+esc(tr("remove"))+'</button></div>';
 localizePhotoBadges($("recipeDialogBody"));scaleControls();renderIngredients();renderSteps();$("recipeFav").onclick=()=>toggleFavorite(id);$("cookToggle").onclick=()=>{cookMode=!cookMode;renderSteps()};$("manualTimer").onclick=()=>{let n=Number(prompt(tr("manualPrompt"),"10"));if(Number.isFinite(n)&&n>=1&&n<=1440)startTimer(n)};$("printRecipe").onclick=()=>{if(cookMode){cookMode=false;renderSteps()}window.print()};$("editCurrent").onclick=()=>editRecipe(id);$("deleteCurrent").onclick=()=>deleteRecipe(id);$("addShopping").onclick=()=>addShopping(src);if(!recipeDialog.open)recipeDialog.showModal();recipeDialog.scrollTop=0;drawTimer();
};
function addShopping(src){
 const item={id:src.id,factor,title:src.title,titleEn:src.en?.title,lines:(src.ingredients||[]).map((s,i)=>({ru:scaleLine(s,factor),en:src.en?.ingredients?.[i]?scaleLine(src.en.ingredients[i],factor):null,checked:false}))};
 // Format numbers in both languages independently.
 const old=currentLanguage;for(const lang of ["ru","en"]){currentLanguage=lang;item.lines.forEach((line,i)=>{const s=lang==="ru"?src.ingredients[i]:src.en?.ingredients?.[i];if(s)line[lang]=scaleLine(s,factor)})}currentLanguage=old;
 shopping=[...shopping.filter(x=>x.id!==src.id),item];persistShop();updateFilters();$("shopStatus").textContent=tr("added");
}
function shopTitle(item){return currentLanguage==="en"&&item.titleEn?item.titleEn:item.title}
function shopLine(line){return currentLanguage==="en"&&line.en?line.en:line.ru}
function renderShop(){
 const body=$("shopBody");if(!shopping.length){body.innerHTML='<p>'+esc(tr("shopEmpty"))+'</p>';return}
 body.innerHTML='<p class="scale-hint">'+esc(tr("shopNote"))+'</p>'+shopping.map((group,i)=>'<section class="shop-group"><div class="shop-group-head"><h3>'+esc(shopTitle(group))+' <small>× '+fmt(group.factor)+'</small></h3><button class="btn" data-remove="'+i+'">'+esc(tr("removeGroup"))+'</button></div>'+group.lines.map((line,j)=>'<label class="shop-check"><input type="checkbox" data-group="'+i+'" data-line="'+j+'" '+(line.checked?"checked":"")+'><span>'+esc(shopLine(line))+'</span></label>').join("")+'</section>').join("")+'<div class="shop-actions"><button class="btn btn-primary" id="copyShop">'+esc(tr("copy"))+'</button><button class="btn danger" id="clearShop">'+esc(tr("clear"))+'</button></div><p role="status" id="shopMessage"></p>';
 body.querySelectorAll("input[data-group]").forEach(el=>el.onchange=()=>{shopping[Number(el.dataset.group)].lines[Number(el.dataset.line)].checked=el.checked;persistShop()});
 body.querySelectorAll("[data-remove]").forEach(el=>el.onclick=()=>{shopping.splice(Number(el.dataset.remove),1);persistShop();updateFilters();renderShop()});
 $("clearShop").onclick=()=>{if(confirm(tr("clearConfirm"))){shopping=[];persistShop();updateFilters();renderShop()}};
 $("copyShop").onclick=async()=>{const text=shopping.map(group=>shopTitle(group)+"\n"+group.lines.filter(l=>!l.checked).map(l=>"• "+shopLine(l)).join("\n")).join("\n\n");try{await navigator.clipboard.writeText(text);$("shopMessage").textContent=tr("copied")}catch{$("shopMessage").textContent=tr("copyFail")}};
}
$("shopTop").onclick=()=>{renderShop();shopDialog.showModal()};
applyLanguage();
