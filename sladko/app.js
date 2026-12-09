const $ = selector => document.querySelector(selector)
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const names = ['Мишка','Персик','Кислые ленты','Трюфель','Карамель','Фундук','Зефир','Леденец','Маршмеллоу']
const titles = ['Мармеладный<br>цех','Шоколадный<br>цех','Зефир и<br>леденцы']
const sets = [
  {name:'Всё понемногу', items:[0,1,3,4,6,7], cover:[0,6,4], description:'Мишка, персик, трюфель, карамель, зефир и леденец.'},
  {name:'Шоколадный', items:[3,4,5,3,4,5], cover:[3,4,5], description:'Два трюфеля, две конфеты с карамелью и две с фундуком.'},
  {name:'Мармеладный', items:[0,1,2,0,1,2], cover:[1,0,2], description:'Два мишки, два персиковых кольца и две кислые ленты.'}
]
const capacity = 6
const storageKey = 'sladko.box.v1'
const factory = $('#factory')
const station = $('.station')
const dialog = $('dialog')
const panel = $('#panel')
let items = []
let room = -1
let timer
try {
  const saved = JSON.parse(localStorage.getItem(storageKey))
  if (Array.isArray(saved)) items = saved.filter(id => Number.isInteger(id) && names[id]).slice(0,capacity)
} catch {}

function candy(id, alt='') {
  return '<img src="art/'+id+'.webp" alt="'+alt+'">'
}
function announce(message) {
  clearTimeout(timer)
  $('#status').textContent = message
  timer = setTimeout(()=>$('#status').textContent='',1700)
}
function animate(element,frames,duration=420) {
  if (!reduced.matches) return element.animate(frames,{duration,easing:'ease-in-out'})
}
function updateButtons() {
  const full = items.length===capacity
  $('#next').textContent = full ? 'Упаковать подарок' : ['В шоколадный цех','К зефиру','Моя коробка'][room]
  document.querySelectorAll('.choice').forEach(button=>{
    button.setAttribute('aria-label',full?'Изменить полный набор':'Добавить сладость «'+names[button.dataset.add]+'»')
    button.querySelector('.plus').textContent=full?'✓':'+'
  })
}
function showRoom(index) {
  if (index===room) return
  const switching = room>=0
  const direction = index>room ? 1 : -1
  const choices=$('#choices')
  if(switching && !reduced.matches){
    $('.departing')?.remove()
    const previous=choices.cloneNode(true)
    previous.removeAttribute('id')
    previous.className='departing'
    previous.inert=true
    previous.setAttribute('aria-hidden','true')
    choices.before(previous)
    animate(previous,[{opacity:1,transform:'none'},{opacity:0,transform:'translateX('+(-direction*38)+'%)'}],520).onfinish=()=>previous.remove()
  }
  room=index
  station.dataset.room=index
  document.querySelectorAll('.rooms button').forEach((button,i)=>button.setAttribute('aria-pressed',i===index))
  $('#choices').innerHTML=[0,1,2].map(offset=>{
    const id=index*3+offset
    return `<button class="choice" data-add="${id}">${candy(id)}<span class="name">${names[id]}</span><span class="plus">+</span></button>`
  }).join('')
  updateButtons()
  if(switching) animate(choices,[{opacity:0,transform:'translateX('+direction*38+'%)'},{opacity:1,transform:'none'}],640)
}
function goRoom(index) {
  dialog.close()
  showRoom(index)
  factory.scrollIntoView()
}
function renderBox() {
  try {localStorage.setItem(storageKey,JSON.stringify(items))} catch {}
  const full=items.length===capacity
  $('#count').hidden=!items.length
  $('#count').textContent=items.length
  $('#meter').textContent=items.length+' из 6'
  $('#filling').innerHTML=items.map((id,i)=>{
    const x=[34,5,63,18,50,34][i]
    const y=[18,18,18,8,7,-1][i]
    return `<img src="art/${id}.webp" alt="" style="left:${x}%;top:${y}%;transform:rotate(${(i%3-1)*12}deg)">`
  }).join('')
  $('#slots').innerHTML=Array.from({length:capacity},(_,i)=>i<items.length
    ? `<button class="slot" data-action="cart" aria-label="Изменить набор, ${names[items[i]]}">${candy(items[i])}</button>`
    : '<button class="slot" data-action="more" aria-label="Добавить сладость">+</button>').join('')
  $('#finish').hidden=!full
  $('#finishTitle').textContent='Подарок готов!'
  $('#summary').textContent='6 сладостей в подарочной коробке · 690 ₽'
  $('#finishAction').textContent='Проверить заказ'
  $('#edit').hidden=!items.length
  $('.present .wrapping')?.remove()

  updateButtons()
}
let transfer
const rail=$('.rail')
const carriage=$('.carriage')
const piston=$('.piston')
const claw=$('.claw')
function stopTransfer() {
  if (!transfer) return
  cancelAnimationFrame(transfer.frame)
  transfer.copy.remove()
  transfer.source.style.opacity=''
  transfer.source.style.transform=''
  transfer.target.style.visibility=''
  carriage.style.transform=''
  piston.style.height=''
  claw.style.transform=''
  transfer=null
}
function pick(source,previous) {
  if (reduced.matches) return
  const target=$('#filling img:last-child')
  const base=rail.getBoundingClientRect()
  const origin=carriage.getBoundingClientRect()
  const head=claw.getBoundingClientRect()
  const start=source.getBoundingClientRect()
  const end=target.getBoundingClientRect()
  const center=rect=>rect.left+rect.width/2
  const home=center(origin)
  const pickup=center(start)-home
  const destination=center(end)-home
  const rest=piston.getBoundingClientRect().height
  const jaw=head.top+head.height*.9-origin.top-rest
  const grab=start.top+start.height*.48-origin.top-jaw
  const landing=end.top+end.height/2-origin.top-jaw
  const release=Math.max(rest,landing-head.height*.64)
  const size=head.width*.84
  const copy=source.cloneNode()
  copy.className='flying'
  copy.alt=''
  copy.style.width=copy.style.height=size+'px'
  rail.append(copy)
  target.style.visibility='hidden'
  const started=performance.now()
  const mix=(a,b,t)=>a+(b-a)*t
  const clamp=value=>Math.min(1,Math.max(0,value))
  transfer={copy,target,source,x:0,length:rest}
  function move(now) {
    const t=clamp((now-started)/1700)
    const ease=(a,b)=>.5-.5*Math.cos(Math.PI*clamp((t-a)/(b-a)))
    // The trolley only moves sideways. The piston stays bolted to its centre.
    const x=mix(previous?.x??0,pickup,ease(0,.19))+(destination-pickup)*ease(.46,.69)-destination*ease(.91,1)
    const length=rest+(grab-rest)*(ease(.18,.32)-ease(.33,.48))
      +(release-rest)*(ease(.68,.77)-ease(.86,1))
      +((previous?.length??rest)-rest)*(1-ease(0,.15))
    transfer.x=x
    transfer.length=length
    carriage.style.transform='translateX('+x+'px)'
    piston.style.height=length+'px'
    const grip=ease(.26,.33)-ease(.77,.82)
    claw.style.transform='translateX(-50%) scaleX('+(1-.2*grip)+')'
    const fall=clamp((t-.79)/.13)**2
    const y=mix(length+jaw,landing,fall)
    const refill=ease(.53,.73)
    source.style.opacity=t<.32?'1':String(refill)
    source.style.transform=t<.32?'scale('+mix(1,size/start.height,ease(.22,.32))+')':
      'translateX('+(-30*(1-refill))+'%)'
    copy.style.visibility=t>=.32 && t<.92?'visible':'hidden'
    copy.style.transform='translate('+(home-base.left+x-size/2)+'px,'+
      (origin.top-base.top+y-size/2)+'px) scale('+mix(1,Math.min(end.width,end.height)/size,fall)+')'
    if(t>=.92) target.style.visibility=''
    if(t===1) stopTransfer()
    else transfer.frame=requestAnimationFrame(move)
  }
  transfer.frame=requestAnimationFrame(move)
}
function change(id,amount,source) {
  const previous=transfer
  stopTransfer()
  if(amount>0 && items.length===capacity) return cart()
  if(amount>0) items.push(id)
  else if(items.includes(id)) items.splice(items.lastIndexOf(id),1)
  renderBox()
  if(source) {
    pick(source,previous)
    announce(items.length===capacity?'Коробка заполнена!':names[id]+' · '+items.length+' из 6')
  }
}
function openPanel(title,content) {
  stopTransfer()
  panel.innerHTML='<h2 id="dialogTitle">'+title+'</h2>'+content
  if(!dialog.open) dialog.showModal()
  dialog.scrollTop=0
  $('.close').focus({preventScroll:true})
}
const action=(key,label,style='primary')=>`<button class="${style}" data-action="${key}">${label}</button>`
function quantities() {
  return [...new Set(items)].map(id=>({id,count:items.filter(value=>value===id).length}))
}
function cart() {
  const full=items.length===capacity
  const rows=quantities().map(({id,count})=>`<div class="row">${candy(id)}<strong>${names[id]}</strong>
    <div class="qty"><button data-minus="${id}" aria-label="Убрать одну, ${names[id]}">−</button>${count}
    <button data-plus="${id}" aria-label="Добавить ещё, ${names[id]}" ${full?'disabled':''}>+</button></div></div>`).join('')
  openPanel('Моя коробка',rows+`<p>${items.length} из 6 сладостей. Полный набор стоит 690 ₽.</p>
    <div class="actions">${full?action('pack','Упаковать подарок'):action('more','Выбрать сладости')}
    ${action('sets','Готовые наборы','under')}</div>`)
}
function displayCollection() {
  $('#collection').innerHTML=sets.map((set,index)=>`
    <article class="bundle">
      <div class="assortment" aria-hidden="true">${set.cover.map(id=>candy(id)).join('')}</div>
      <h3>${set.name}</h3>
      <p>${set.description}</p>
      <div class="buy"><strong>690 ₽</strong><button class="primary" data-set="${index}" aria-label="Выбрать набор «${set.name}»">Выбрать</button></div>
    </article>`).join('')
}
function useSet(index) {
  items=[...sets[index].items]
  renderBox()
  cart()
}
function chooseSet(index) {
  if(!items.length || items.join()===sets[index].items.join())return useSet(index)
  openPanel('Заменить набор?',`<p>Вместо текущих сладостей в коробке будет набор «${sets[index].name}».</p>
    <div class="actions"><button class="primary" data-replace="${index}">Заменить</button>${action('cart','Оставить свой','under')}</div>`)
}
function showSets() {
  openPanel('Готовые наборы','<p>В каждом наборе 6 сладостей за 690 ₽. Состав можно изменить.</p>'+
    sets.map((set,i)=>`<button class="row" data-set="${i}"><span class="setImages">${set.items.map(id=>candy(id)).join('')}</span>
    <span>${set.name}<br><small>${[...new Set(set.items)].map(id=>names[id]).join(', ')}</small></span></button>`).join('')+
    (items.length?'<p>Выбранный набор заменит содержимое коробки.</p>':''))
}
function showOpenBox() {
  const present=$('.present')
  present.querySelector('.wrapping')?.remove()
  const openBox=$('.boxArt').cloneNode(true)
  openBox.classList.add('wrapping')
  openBox.querySelector('#filling').removeAttribute('id')
  openBox.querySelector('span').className='wrappedCandy'
  openBox.querySelectorAll('img').forEach(image=>image.style.visibility='')
  present.append(openBox)
  return openBox
}
function celebrate() {
  if(items.length!==capacity || reduced.matches)return
  const openBox=showOpenBox()
  animate(openBox,[{opacity:1},{opacity:1,offset:.55},{opacity:0}],650).onfinish=()=>openBox.remove()
  animate($('#gift'),[
    {opacity:0,transform:'translateY(-28%) scale(.94)'},
    {opacity:0,offset:.33},
    {opacity:1,transform:'translateY(0) scale(1.04)',offset:.7},
    {opacity:1,transform:'none'}
  ],950)
  for(let i=0;i<32;i++){
    const piece=document.createElement('i')
    piece.className='confetti'
    piece.style.background=['#cc1018','#ffcb25','#208166','#fff5dc'][i%4]
    $('.present').append(piece)
    const x=(Math.random()-.5)*420
    const burst=animate(piece,[{transform:'none'},{transform:'translate('+x+'px,-110px) rotate(165deg)',offset:.4},
      {transform:'translate('+x*1.35+'px,180px) rotate(510deg)',opacity:0}],1100+Math.random()*400)
    burst.effect.updateTiming({delay:620,fill:'backwards'})
    burst.onfinish=()=>piece.remove()
  }
}
new IntersectionObserver(entries=>{
  if(entries[0].isIntersecting) celebrate()
},{threshold:.45}).observe($('.present'))
function pack() {
  if(items.length!==capacity)return cart()
  dialog.close()
  $('#finish').scrollIntoView()
}
function checkout() {
  const lines=quantities().map(({id,count})=>names[id]+' × '+count)
  openPanel('Оформление',`<p>${lines.join('<br>')}</p><strong>Подарочный набор · 690 ₽</strong>
    <p>Это демонстрация магазина. Можно сохранить состав подарка на устройстве. Оплата и отправка заказа отключены.</p>
    <div class="actions">${action('save','Скачать состав')}${action('cart','Изменить набор','under')}</div>`)
}
function save() {
  const lines=quantities().map(({id,count})=>names[id]+' × '+count)
  const text=['СЛАДКО — мой подарок',...lines,'Демонстрационная стоимость набора — 690 ₽'].join('\r\n')
  const url=URL.createObjectURL(new Blob(['\ufeff',text],{type:'text/plain;charset=utf-8'}))
  const link=document.createElement('a')
  link.href=url
  link.download='СЛАДКО — мой набор.txt'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
}
const actions={
  cart,sets:showSets,pack,save,more:()=>goRoom(room),
  delivery:()=>openPanel('Доставка','<p>«СЛАДКО» — демонстрационная фабрика. Доставка и оплата пока недоступны.</p><p>Собери шесть сладостей и скачай состав подарка на экране оформления.</p>'+action('more','К сладостям'))
}
function menu(open) {
  $('#nav').classList.toggle('open',open)
  $('.menu').setAttribute('aria-expanded',open)
}
document.addEventListener('click',event=>{
  const button=event.target.closest('button,a')
  if(!button)return
  if(button.matches('.menu'))return menu(!$('#nav').classList.contains('open'))
  menu(false)
  const data=button.dataset
  if('start' in data){event.preventDefault();goRoom(0)}
  if('room' in data)showRoom(+data.room)
  if('add' in data)change(+data.add,1,button.querySelector('img'))
  if('action' in data)actions[data.action]()
  if('set' in data)chooseSet(+data.set)
  if('replace' in data)useSet(+data.replace)
  if('plus' in data || 'minus' in data){
    const previous=dialog.scrollTop
    change(+(data.plus??data.minus),'plus' in data?1:-1)
    cart()
    dialog.scrollTop=previous
    panel.querySelector('[data-minus="'+(data.plus??data.minus)+'"]')?.focus({preventScroll:true})
  }
})
$('#next').onclick=()=>items.length===capacity?pack():room<2?showRoom(room+1):cart()
$('#finishAction').onclick=()=>items.length===capacity?checkout():goRoom(room)
$('.close').onclick=()=>dialog.close()
dialog.onclick=event=>{
  const r=dialog.getBoundingClientRect()
  if(event.target===dialog && (event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom))dialog.close()
}
addEventListener('keydown',event=>{if(event.key==='Escape')menu(false)})
addEventListener('resize',stopTransfer)
displayCollection()
showRoom(0)
renderBox()

