// Play Wars · Lifetap — lógica original. Cambios: el fondo es el tablero (style.css) y se valida el ejército guardado.
// Guarda la partida en localStorage con la clave "reinos.v1" (no cambiarla: se perderían las partidas guardadas).
const $=q=>document.querySelector(q),logo=$('#logo'),ask=$('#ask')
let letters={P:'UHHUGGG',L:'GGGGGGV',A:'EHHVHHH',Y:'HHAA444',W:'HHHLLLA',R:'UHHUKIH',S:'FGGE11U'}
logo.width=53;logo.height=9
let ctx=logo.getContext('2d')
;[...'PLAY WARS'].forEach((a,i)=>[...letters[a]||''].forEach((n,y)=>{for(let x=0;x<5;x++)if(parseInt(n,32)&16>>x){ctx.fillStyle='#100f19';ctx.fillRect(i*6+x,y+1,1,2);ctx.fillStyle=i===8?['#ff5850','#569dff','#42d37c'][Math.floor(y*3/7)]:y<4?'#fff9e6':'#d6d5ca';ctx.fillRect(i*6+x,y,1,1)}}))
const teams=['Rojo','Azul','Verde'],colors=['#fa535e','#58aaff','#54d993'],dark=['#a82c43','#2757aa','#167050'],names=['Guerrero 1','Guerrero 2','Guerrero 3','Arquero','Mago','Dragón'],max=[[5,5,5,3,3,7],[5,5,5,3,3,7],[5,5,5,5]]
const sprites=[
'......rrrrr/.....rr..dd/....ssssss/...swwwwsss/..swwsssbbb/..ssbbbbbbb/..bs.kk.kkb/..bssbbbsbb/...bbssbbb..w/..rrrgggrr..w/.rddssssdd.sw/.dbbssssbb.ggg/..bbggggbb..g/...ss..ss/...bb..bb',
'....rrrr/...rrwwrr/..rrrrrrrd/.rrddddddrd/.rdkkppkkdd/.rdppppppdd..g/..ddppppdd....g/...rggggr...w.g/..drssrrdd..w..g/.ddrrrrrddgggggg/.ddbbggbbd.....g/..drrrrrrd....g/...bb..bb....g/...bb..bb',
'......gg/.....rrr/....rrrdr/...rrrdddr..g/..rgggggggrgwg/.rrrrrrrrrr.g/...bkyykyb..g/...bkkkkkb..g/..rrswwsrr..g/.rrdrssrdrggg/.ddrrggrrdd.g/..rrrrrrdd..g/.rrrrrrrddd.g/rrggggggggdrg',
'.g......g/.gg....gg/.rgggrrg...r/.drrrrrrrrrr/..rrrkykrrr/.drrrkkrrrrrrr/.drrrrrrrrrkr/.ddrrrbbbbbbb/.rddrrggwwww/rdrdrrgggg/.ddrrrggggrr/..rrrrrgggr/...ddrrrrdd/..ggg..ggg']
function pixel(s,t=0,empty=false){
let rows=s.split('/'),el=document.createElement('canvas'),p={r:colors[t],d:dark[t],s:'#acbfdf',b:'#566080',w:'#fff8e1',k:'#100f23',p:'#ffc594',y:'#ffed60',g:'#ffbd53',h:'#fa405b',l:'#ff9c99',v:'#ac244b'}
el.width=Math.max(...rows.map(a=>a.length));el.height=rows.length
let c=el.getContext('2d');rows.forEach((row,y)=>[...row].forEach((a,x)=>{if(p[a]){c.fillStyle=empty?'#55536f':p[a];c.fillRect(x,y,1,1)}}));return el}
const heart='.hhh.hhh./hlhhhhhhh/hlhhhhhhh/hhhhhhhhv/.hhhhhhv./..hhhhv../...hhv.../....v....'
let hp=max.map(a=>a.slice()),team=0,key='reinos.v1'
try{let data=JSON.parse(localStorage.getItem(key));if(data&&[0,1,2].includes(data.team)&&max.every((a,t)=>a.every((m,i)=>Number.isInteger(data.hp[t][i])&&data.hp[t][i]>=0&&data.hp[t][i]<=m))){hp=data.hp;team=data.team}}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify({hp,team}))}catch{$('#warning').textContent='La partida solo se mantiene mientras esta página siga abierta.'}}
teams.forEach((name,t)=>{let b=document.createElement('button');b.style.setProperty('--bg',dark[t]);b.append(pixel('ggggggggg/gwwwwwwwg/gwwwgwwwg/gwwgggwwg/gwwwgwwwg/gwwwgwwwg/.gwwwwwg./..gwwwg../...gwg.../....g....',t),name);b.onclick=()=>{team=t;render();save()};$('nav').append(b)})
function render(){
$("#list").style.setProperty("--glow",dark[team]+"cc")
document.querySelectorAll('nav button').forEach((b,t)=>b.setAttribute('aria-pressed',team===t))
$('#list').replaceChildren()
max[team].forEach((m,i)=>{
let n=team===2&&i===3?4:i,a=document.createElement('article')
a.innerHTML='<div>'+names[n]+'<section aria-hidden="true"></section></div><button>−</button><output></output><button>+</button>'
a.prepend(pixel(sprites[Math.max(0,n-2)],team))
let [minus,plus]=a.querySelectorAll('button')
function update(){
let v=hp[team][i];a.classList.toggle('dead',!v);minus.disabled=!v;plus.disabled=v===m
a.querySelector('output').textContent=v+'/'+m
a.querySelector('section').replaceChildren(...Array.from({length:m},(_,j)=>pixel(heart,0,j>=v)))}
;[minus,plus].forEach((b,j)=>{b.setAttribute('aria-label',(j?'Sumar':'Restar')+' una vida a '+names[n]);b.onclick=()=>{hp[team][i]=Math.max(0,Math.min(m,hp[team][i]+(j?1:-1)));update();save()}})
update();$('#list').append(a)})}
$('#reset').onclick=()=>ask.showModal()
$('#yes').onclick=()=>{hp=max.map(a=>a.slice());render();save();ask.close()}
render()
