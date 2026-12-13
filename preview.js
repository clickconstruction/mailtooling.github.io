'use strict';
const sample = [
  ['Maya Chen','Cabin sketches for Friday','9:42 AM','I’ve updated the floor plans with the larger windows facing the lake. Can you review the new layout before Friday’s meeting?','The main change is in the reading nook. With the bench along the north wall, there’s room for two chairs by the window.','Review the cabin sketches','Tasks'],
  ['Noah Lewis','Wood samples are on the way','9:15 AM','The oak and ash samples shipped this morning. I’ll send the tracking number when the courier confirms pickup.','We included a second finish for the oak so you can compare them in daylight.','Tracking number from Noah','Waiting'],
  ['Sofia Ruiz','Photos from the site visit','Yesterday','Here are my notes from the site visit. The morning light falls across the deck until about ten.','I’ll have the photos ready for you on Wednesday.','Site photos from Sofia','Waiting'],
  ['Leo Patel','Updated project timeline','Monday','The revised schedule gives us an extra day for the kitchen. Could you share it with the team?','We’re still on track for the walkthrough next month.','Share the new timeline','Tasks'],
  ['Grace Kim','Saturday at the lake','Monday','We’re meeting near the boathouse at nine for the lakeside walk. Want to join us?','I can bring coffee for everyone. Let me know how many are coming.','Reply to Grace about Saturday','Tasks']
];
const paths = {
  Mail:'M3 5h18v14H3z M3 6l9 7 9-7',
  Tasks:'M9 4H4v16h16v-8 M9 11l4 4 8-10',
  Waiting:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 7v5l3 2'
};
const get = id => document.getElementById(id);
const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[name]+'"/></svg>';
const query = get('query');
let category, items, current;
function reset(){
  category='Mail'; current=0; items=['','Waiting','','Tasks','']; query.value=''; render();
}
function render(){
  const term = query.value.trim().toLowerCase();
  const ids = sample.map((_,i)=>i).filter(i=>(category==='Mail'||items[i]===category) &&
    sample[i].join(' ').toLowerCase().includes(term));
  if(!ids.includes(current)) current=ids[0];
  get('views').innerHTML=Object.keys(paths).map(name=>
    '<button data-view="'+name+'" aria-pressed="'+(category===name)+'">'+icon(name)+name+'</button>').join('');
  get('listname').textContent=term?'Results':category;
  get('count').textContent=ids.length;
  get('messages').innerHTML=ids.map(i=>{
    const [from,subject,date,body]=sample[i];
    return '<button data-id="'+i+'" aria-pressed="'+(i===current)+'"><span class="from">'+from+'</span><small>'+date+
      '</small><b>'+(category==='Mail'||items[i]!==sample[i][6]?subject:sample[i][5])+'</b><span class="snippet">'+body+'</span></button>';
  }).join('');
  const pane = get('reading');
  if(current===undefined){
    pane.innerHTML='<p>'+(term?'No matching messages. Try “lake” or clear the search.':'Nothing here yet. Open Mail to add a follow-up.')+'</p>';
    return;
  }
  const [from,subject,date,body,extra,action,kind]=sample[current];
  const status=items[current];
  const title=status==='Tasks'?'Task':status;
  pane.innerHTML='<h3>'+subject+'</h3><div class="sender"><span class="avatar tone'+current+'">'+from.split(' ').map(w=>w[0]).join('')+
    '</span><div><b>'+from+'</b><small>To me</small></div><small>'+date+'</small></div>'+
    '<p>Hi Alex,</p><p>'+body+'</p><p>'+extra+'</p><p>'+from.split(' ')[0]+'</p>'+
    (status?'<div class="tracked"><b>'+title+'</b> · '+(status===kind?action:subject)+'</div>':'')+
    '<div class="actions">'+(status?'<button data-set="">Mark done</button>':
    '<button data-set="Tasks">'+icon('Tasks')+'Add task</button><button data-set="Waiting">'+icon('Waiting')+'Track reply</button>')+'</div>';
}
get('preview').addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(!button)return;
  const {view,id,set}=button.dataset;
  if(button.id==='reset')return reset();
  if(view){category=view; query.value='';current=undefined;}
  if(id!==undefined)current=Number(id);
  if(set!==undefined)items[current]=set;
  render();
  if(view) get('views').querySelector('[aria-pressed=true]').focus({preventScroll:true});
  if(id!==undefined) get('messages').querySelector('[aria-pressed=true]').focus({preventScroll:true});
});
query.addEventListener('input',()=>{category='Mail';render()});
reset();
