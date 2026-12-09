const $=s=>document.querySelector(s), dialog=$('dialog')
function show(title,body){
 $('#detail').innerHTML='<h3>'+title+'</h3>'+body+'<p><a class="btn" href="#contact">Обсудить задачу ↗</a></p>'
 dialog.showModal()
}
$('.close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target.closest('a')||e.target===dialog&& !dialog.querySelector(':hover'))dialog.close()}
function menu(open){$('nav').classList.toggle('open',open);$('#menu').setAttribute('aria-expanded',open)}
$('#menu').onclick=()=>menu(!$('nav').classList.contains('open'))
$('nav').onclick=()=>menu(false)
const projects=[
 ['Ванная в панельном доме','Октябрьский','4 м² · 18 дней','Обновили трубы, уложили плитку и установили сантехнику.',[['Демонтаж',18000],['Сантехника',55000],['Подготовка и гидроизоляция',32000],['Облицовка',80000]],71,62],
 ['Полки в кабинете','Свердловский','2 полки · 1 день','Подобрали крепёж под материал стены, установили и выровняли полки.',[['Разметка и монтаж',2400]],28,70],
 ['Отделка фасада','Правобережный','95 м² · 12 дней','Подготовили основание, выполнили штукатурные работы и отделку фасада.',[['Подготовка',45000],['Оштукатуривание',110000],['Отделка',65000]],54,24]]
const money=n=>n.toLocaleString('ru-RU')+' ₽',total=p=>money(p[4].reduce((s,v)=>s+v[1],0))
let current=0
function estimate(){let p=projects[current];show('Пример сметы','<p>'+p[0]+'</p>'+p[4].map(([n,v])=>'<p class="row">'+n+'<b>'+money(v)+'</b></p>').join('')+'<hr><b>Работы · '+total(p)+'</b><p>Материалы рассчитываются отдельно. Суммы условные.</p>')}
$('.estimate').onclick=estimate
$('#contract').onclick=()=>show('Структура договора','<p>Иллюстративный образец условий</p><ol><li>Стороны, адрес объекта и перечень работ.</li><li>Смета и согласование дополнительных расходов в письменном виде.</li><li>График этапов, приёмка и оплата каждого этапа.</li><li>Порядок закупки материалов и передачи чеков.</li><li>Срок гарантии, устранение замечаний и контакты ответственных лиц.</li></ol>')
function button(parent,label,fn,cls=''){let b=document.createElement('button');b.type='button';b.innerHTML=label;b.className=cls;b.onclick=fn;$(parent).append(b);return b}
function tiles(id,key,items,fn){items.forEach((v,i)=>button(id,'<img loading="lazy" src="'+key+i+'.webp" alt=""><strong>'+v+' ↗</strong>',()=>fn(i,v),'tile'))}
tiles('#jobs','job',['Мелкий ремонт','Ремонт квартир','Строительство'],(i,v)=>{
 let j=[1,0,2][i]
 show(v,'<p>'+['Навесим полки, соберём мебель, заменим смеситель. Для оценки пришлите фото места установки.','Обновим одну комнату или всю квартиру. Согласуем отделку, сантехнику и электрику.','Строим дома и пристройки, отделываем фасады. Для расчёта пригодятся размеры и план.'][i]+'</p><p>Пример стоимости работ · '+total(projects[j])+'</p><a id="example" href="#works">'+projects[j][0]+' →</a>')
 $('#example').onclick=()=>select(j)
})
tiles('#checks','check',['Проверяем геометрию','Фотографируем скрытые работы','Согласовываем закупки'],(i,v)=>show(v,'<p>'+['Проверяем плоскость стен и углы до облицовки. Особенно важны стыки у ванны и кухонной мебели.','До закрытия стен фиксируем расположение труб и кабелей. По снимкам проще найти коммуникации при следующем ремонте.','Сверяем расход, совместимость материалов и стоимость доставки. Замены обсуждаем заранее, чеки передаём заказчику.'][i]+'</p>'))
tiles('#people','person',['Алексей · Прораб','Игорь · Электрик','Сергей · Плиточник'],(i,v)=>show(v,'<p>'+['Ведёт объект от замера до приёмки. Согласует смету, координирует мастеров и показывает промежуточный результат.','Планирует расположение розеток и освещения, проверяет линии и передаёт схему проводки.','Проверяет основание, согласует раскладку плитки и контролирует примыкания в мокрых зонах.'][i]+'</p><small>Демонстрационная команда</small>'))
const layers=[['Основание','Проверяем прочность и ровность стены. Подбираем грунт под впитываемость основания.',14.4,31],['Гидроизоляция','Для мокрых зон выбираем совместимую с клеем гидроизоляцию. Особое внимание уделяем углам и проходам труб.',30.5,40],['Плиточный клей','Учитываем формат и вес плитки, тип основания и условия эксплуатации. Сверяем требования производителя.',48.94,53.18],['Керамогранит','Согласуем образец, оттенок и раскладку. Перед укладкой проверяем партию и калибр.',68.94,63.18]]
function mark(sel,i){document.querySelectorAll(sel).forEach((b,j)=>{b.classList.toggle('active',i===j);b.setAttribute('aria-pressed',i===j)})}
function layer(i){mark('#options button',i);mark('.wall button',i);$('#explain').textContent=layers[i][1]}
layers.forEach(([n,t,x,y],i)=>{button('#options','0'+(i+1)+'　'+n,()=>layer(i),'line');let b=button('.wall',i+1,()=>layer(i),'dot');b.style.cssText='left:'+x+'%;top:'+y+'%';b.ariaLabel=n})
layer(0)
const range=$('#compare input')
range.oninput=()=>$('#compare').style.setProperty('--x',range.value+'%')
function select(i){current=i;mark('#tabs button',i);let p=projects[i];$('#before').src='p'+i+'0.webp';$('#after').src='p'+i+'1.webp';range.value=50;range.oninput();$('#project').innerHTML='<h3>'+p[0]+'</h3><p>'+p[3]+'</p><b>'+p[2]+'</b><h3>'+total(p)+'</h3>';button('#project','Смотреть смету ↗',estimate)}
function place(i){let p=projects[i];mark('#map button',i);$('#place').innerHTML='<img src="p'+i+'1.webp" alt=""><p>'+p[1]+' район</p><h3>'+p[0]+'</h3><a href="#works">Посмотреть работу ↑</a>';$('#place a').onclick=()=>select(i)}
projects.forEach((p,i)=>{button('#tabs',['Квартиры','Мелкий ремонт','Дома'][i],()=>select(i));let b=button('#map',i+1,()=>place(i),'dot');b.style.cssText='left:'+p[5]+'%;top:'+p[6]+'%';b.ariaLabel=p[1]+' район'})
select(0);place(0)
settings.reviews.forEach(r=>{let a=document.createElement('article');a.innerHTML='<h3></h3><p></p>';a.firstChild.textContent=r.name;a.lastChild.textContent=r.quote||(!r.url?'Отзывы появятся после подключения карточки компании.':'Читайте отзывы на площадке.');if(r.url){let link=document.createElement('a');link.href=r.url;link.textContent='Открыть отзывы ↗';a.append(link)}$('#quotes').append(a)})
const form=$('form'),out=$('output')
$('#hint').textContent=settings.endpoint?'Данные будут переданы компании.':'Демо. Можно сохранить заявку или поделиться ею самостоятельно. Автоматическая отправка отключена.'
if(settings.endpoint)$('form button').textContent='Отправить заявку'
form.onsubmit=async e=>{
 e.preventDefault();let phone=form.elements[0].value,message=form.elements[1].value,files=Array.from(form.elements[2].files),text=phone+'\n'+message
 out.replaceChildren()
 if(settings.endpoint){
 let data=new FormData();data.append('phone',phone);data.append('message',message);files.forEach(f=>data.append('photos',f))
 form.querySelector('button').disabled=true
 try{let res=await fetch(settings.endpoint,{method:'POST',body:data});if(!res.ok)throw Error();out.textContent='Заявка отправлена.';form.reset()}catch{out.textContent='Отправить не удалось. Попробуйте ещё раз.'}finally{form.querySelector('button').disabled=false}return
 }
 let a=document.createElement('a');a.download='Заявка.txt';a.href='data:text/plain;charset=utf-8,'+encodeURIComponent(text);a.textContent='Сохранить текст заявки';out.append(a,document.createElement('br'),'Фото к текстовому файлу приложите отдельно. ')
 let payload={text,...(files.length?{files}:{})}
 if(navigator.canShare?.(payload))button('output','Поделиться заявкой ↗',async()=>{try{await navigator.share(payload)}catch{}})
}


const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
 if(entry.isIntersecting){entry.target.classList.add('appear');observer.unobserve(entry.target)}
}))
document.querySelectorAll('section:not(#services)').forEach(section=>observer.observe(section))
