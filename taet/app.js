const $ = s => document.querySelector(s)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const menu = $('#menu'), burger = $('#burger')
function toggleMenu(open) {
  menu.classList.toggle('open',open)
  burger.setAttribute('aria-expanded',open)
}
burger.onclick = () => toggleMenu(!menu.classList.contains('open'))
document.addEventListener('click',e=>{if(!burger.contains(e.target)) toggleMenu(false)})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && menu.classList.contains('open')) {toggleMenu(false);burger.focus()}
})

const historyData = [
  [1990,'Казань',236,244,'Первая фабрика в Казани','Всё началось с ванильного пломбира в вафельном стаканчике. Первые порции продавали из красного фургончика на набережной.'],
  [2000,'Екатеринбург',307,275,'Встречаем лето на Урале','В Екатеринбурге открылась вторая фабрика. Здесь мы впервые окунули пломбир в шоколадную глазурь с кусочками миндаля.'],
  [2010,'Новосибирск',439,343,'Ягодное лето в Сибири','На новой фабрике в Новосибирске придумали два ягодных вкуса. Клубнику добавили в сливочный рожок, а малину превратили во фруктовый лёд.'],
  [2020,'Иркутск',595,384,'Добрались до Байкала','В Иркутске заработала четвёртая фабрика. К знакомым с детства стаканчикам и эскимо добавился рожок с фисташкой.']
]
const section=$('#history'), stage=$('.stage'), route=$('#route'), plane=$('#plane')
const clamp=x=>Math.min(1,Math.max(0,x))
$('.years').innerHTML=historyData.map(([y,c])=>'<button aria-label="'+y+', '+c+'">'+y+'</button>').join('')
const years=[...document.querySelectorAll('.years button')]
$('#towns').innerHTML=historyData.map(([,city,x,y],i)=>`<g transform="translate(${x} ${y})">
  <image href="assets/factory.webp" x="-54" y="-89" width="108" height="96"/>
  <circle r="8" fill="#c90910" stroke="#fff8e9" stroke-width="4"/>
  <text x="0" y="${i===0?-104:34}" text-anchor="middle">${city}</text>
</g>`).join('')
const towns=[...$('#towns').children]
let chapter=-1
function showYear(n){
  if(chapter===n)return
  chapter=n
  const [year,city,,,title,copy]=historyData[n]
  $('#chapter').innerHTML='<div class="year">'+year+'</div><h3>'+title+'</h3><p>'+copy+'</p>'
  years.forEach((b,i)=>{
    b.setAttribute('aria-pressed',i===n)
    b.classList.toggle('past',i<=n)
    towns[i].style.display=i<=n?'':'none'
    const size=i===n?1:.59
    towns[i].querySelector('image').setAttribute('transform','scale('+size+')')
    towns[i].querySelector('text').style.display=i===n?'':'none'
  })
  const cities=historyData.slice(0,n+1).map(d=>d[1]).join(' · ')
  $('#townList').textContent=cities
  $('#mapTitle').textContent='Фабрики к '+year+' году. '+cities
  if(!reduced.matches) $('#chapter').animate([{opacity:.55,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:220})
}
// A looping flight over the map links each new factory to the next chapter.
const flight=document.createElementNS('http://www.w3.org/2000/svg','path')
flight.setAttribute('d','M255 212 C330 115 412 266 513 169 C589 94 451 91 498 177 S694 228 756 155 Q830 83 930 83')
const length=flight.getTotalLength()
function draw(progress){
  showYear(Math.round(progress*3))
  const end=length*(.64+.36*progress)
  const point=flight.getPointAtLength(end), prev=flight.getPointAtLength(end-1)
  const angle=Math.atan2(point.y-prev.y,point.x-prev.x)*180/Math.PI
  plane.setAttribute('transform','translate('+point.x+' '+point.y+') rotate('+angle+')')
  let d=''
  for(let i=0;i<end;i+=5){const p=flight.getPointAtLength(i);d+=(i?'L':'M')+p.x.toFixed(1)+' '+p.y.toFixed(1)}
  route.setAttribute('d',d)
}
let last=-1,queued=false
function layout(){
  stage.style.setProperty('--pin',Math.max($('header').offsetHeight,(innerHeight-stage.offsetHeight+$('header').offsetHeight)/2)+'px')
  update()
}
function range(){
  if(getComputedStyle(stage).position!=='sticky')return null
  const pin=parseFloat(getComputedStyle(stage).top),header=$('header').offsetHeight
  const inset=Math.min(pin-header,(section.offsetHeight-stage.offsetHeight)*.3)
  return {start:scrollY+section.getBoundingClientRect().top-pin+inset,span:section.offsetHeight-stage.offsetHeight-inset}
}
function update(){
  queued=false
  const r=range()
  if(!r){if(chapter===-1)draw(0);last=-1;return}
  const p=clamp((scrollY-r.start)/r.span)
  if(p!==last){last=p;draw(p)}
}
years.forEach((b,n)=>b.onclick=()=>{
  const r=range()
  if(r)window.scrollTo({top:r.start+r.span*n/3,behavior:reduced.matches?'instant':'smooth'})
  else draw(n/3)
})
addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(update)}},{passive:true})
addEventListener('resize',layout)
reduced.addEventListener('change',layout)
draw(0);layout()
new ResizeObserver(layout).observe(stage)
document.fonts.ready.then(layout)

const products=[
 ['Ванильный пломбир','Стаканчики','Ваниль',85,'#ffe2a4','Сливочный пломбир с ванилью в тонком вафельном стаканчике. Тот самый вкус, с которого началась наша история.'],
 ['Эскимо с миндалём','Эскимо','Шоколад',80,'#f1caa8','Под хрустящей шоколадной глазурью с дроблёным миндалём прячется нежный ванильный пломбир.'],
 ['Клубника со сливками','Рожки','Ягоды',100,'#ffc7c6','Кусочки клубники, сливочное мороженое и хрустящий сахарный рожок.'],
 ['Шоколадный пломбир','Стаканчики','Шоколад',85,'#c7e4f0','Густой вкус какао с лёгкой горчинкой и сладкая вафля, которую хочется оставить напоследок.'],
 ['Малиновый лёд','Фруктовый лёд','Ягоды',70,'#ffd3dd','Яркий малиновый лёд с ягодной кислинкой. Особенно хорош после долгой прогулки в жару.'],
 ['Фисташковый рожок','Рожки','Орехи',100,'#d7e8b3','Фисташковое мороженое с ореховой крошкой в золотистой вафле.']
]
const formats=['Все',...new Set(products.map(p=>p[1]))]
$('.filters').innerHTML=formats.map(f=>'<button>'+f+'</button>').join('')
function filter(n){
  Array.from($('.filters').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===n))
  $('.products').innerHTML=products.map(([name,type,,weight,color],i)=>n&&formats[n]!==type?'':`<button class="product" style="--tint:${color}" data-product="${i}"><img loading="lazy" src="assets/ice${i}.webp" alt=""><strong>${name}</strong><span>Подробнее · ${weight} г</span></button>`).join('')
}
Array.from($('.filters').children).forEach((b,i)=>b.onclick=()=>filter(i))
filter(0)
const dialog=$('dialog'), detail=$('#detail')
function present(html){
  detail.innerHTML=html
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
  $('.close').focus({preventScroll:true})
}
function product(i,quiz=false){
  const [name,,,weight,color,copy]=products[i]
  present(`<img src="assets/ice${i}.webp" alt=""><h2 id="dialogTitle">${name}</h2><p>${copy}</p><p>${weight} г</p><a class="cta" href="#shops" data-buy>Где купить</a>${quiz?'<button class="back" data-quiz>Подобрать ещё</button>':''}`)
}
function quiz(taste){
  const matches=products.map((p,i)=>p[2]===taste?i:-1).filter(i=>i>=0)
  if(matches.length===1)return product(matches[0],true)
  const choices=taste?matches.map(i=>'<button data-match="'+i+'">'+products[i][1]+'</button>'):[...new Set(products.map(p=>p[2]))].map(t=>'<button data-taste="'+t+'">'+t+'</button>')
  present('<h2 id="dialogTitle">'+(taste?'В каком виде?':'Какой вкус любите?')+'</h2><div class="options">'+choices.join('')+'</div>'+(taste?'<button class="back" data-quiz>Выбрать другой вкус</button>':''))
}
$('.close').onclick=()=>dialog.close()
dialog.onclick=e=>{
  const r=dialog.getBoundingClientRect()
  if(e.target===dialog && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()
}
document.addEventListener('click',e=>{
  const el=e.target.closest('button,a')
  if(!el)return
  const d=el.dataset
  if('quiz' in d)quiz()
  if('taste' in d)quiz(d.taste)
  if('match' in d)product(+d.match,true)
  if('product' in d)product(+d.product)
  if('buy' in d)dialog.close()
})
const city=$('#city')
city.innerHTML=[...historyData.map(d=>d[1]),'Москва','Нижний Новгород','Санкт-Петербург'].map(c=>'<option>'+c+'</option>').join('')
city.onchange=()=>$('#maps').href='https://yandex.ru/maps/?text='+encodeURIComponent(city.value+', магазины мороженого')
city.onchange()
