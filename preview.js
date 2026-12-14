'use strict';
(()=>{
  const root=document.getElementById('lm-walk');
  const one=s=>root.querySelector(s);
  const all=s=>Array.from(root.querySelectorAll(s));
  const rows=all('.row');
  const samples=[
    {id:'meeting',step:'find a time',task:'Confirm Friday’s cabin walkthrough with Maya',due:'Before Friday',initials:'MC',request:'Can you find 30 minutes for all four of us to walk through the cabin on Friday? Grace and Leo emailed you their times separately.',body:'I’m free from 9 to 11 AM. Let me know what works.',quote:'9 to 11 AM',ask:'Ask AI to find a time',again:'Find a time again',context:'3 emails across 3 inboxes',action:'Hold time',done:'Held on demo calendar'},
    {id:'file',step:'file the PDF',task:'Bring revision B to the cabin walkthrough',due:'Friday',initials:'GK',request:'I’ve attached the updated finish schedule. Please keep revision B with the other Lake Cabin plans so we can find it at the walkthrough.',body:'Friday works for me from 10 AM to noon. I’ll bring the keys.',quote:'revision B',ask:'Ask AI where to file this',again:'Suggest a folder again',context:'This message and its PDF',action:'Save a copy',done:'Saved to demo files'},
    {id:'task',step:'check the deadline',task:'Pick up white oak samples at Mill Street Lumber',due:'Thursday',initials:'LP',request:'Could you pick up the white oak samples from Mill Street Lumber by Thursday? We’ll compare them with the cabinets on Friday.',body:'I can meet you, Maya and Grace at the cabin from 9:30 to 11 AM.',quote:'pick up the white oak samples from Mill Street Lumber by Thursday',ask:'Ask AI for the deadline',again:'Check the deadline again',context:'This Outlook message'}
  ];
  function initial(){
    return {selected:0,calendar:true,drive:0,threads:samples.map(()=>({mode:'local',runs:0,open:false,saved:false,taskOpen:false,taskSaved:false}))};
  }
  let state=initial();
  let reviewingTime=false;
  const thread=()=>state.threads[state.selected];
  const current=()=>samples[state.selected];
  const drive=()=>one('#drive').options[state.drive].textContent;
  const folder=()=>drive()+' / Projects / Lake Cabin / Finishes';
  function fill(selector,content,highlight){
    const target=one(selector);
    target.textContent=content;
    if(!highlight || !content.includes(highlight))return;
    const mark=document.createElement('mark');
    const pos=content.indexOf(highlight);
    mark.textContent=highlight;
    target.replaceChildren(content.slice(0,pos),mark,content.slice(pos+highlight.length));
  }
  function showLetter(){
    const i=state.selected, msg=current(),row=rows[i];
    const name=row.querySelector('b').textContent;
    one('.try-action').textContent=msg.step;
    one('.rightpane').dataset.selected=i;
    one('#lm-subject').textContent=row.querySelector('strong').textContent;
    one('#lm-from').textContent=name;
    one('#lm-account').textContent=row.querySelector('.account').textContent;
    one('#lm-time').textContent=row.querySelector('time').textContent;
    one('#lm-avatar').textContent=msg.initials;
    one('#lm-sign').textContent=name.split(' ')[0];
    const quote=reviewingTime?['9 to 11 AM','10 AM to noon','9:30 to 11 AM'][i]:thread().open?msg.quote:null;
    fill('#lm-request',msg.request,quote);
    fill('#lm-body',msg.body,quote);
    one('.attachment').hidden=i!==1;
    all('[data-mail]').forEach(button=>button.setAttribute('aria-pressed',Number(button.dataset.mail)===i));
    rows.forEach((row,j)=>row.classList.toggle('done',state.threads[j].saved || state.threads[j].taskSaved));
  }
  function search(){
    const text=one('.library input').value.trim().toLowerCase();
    const index=[one('.paper').textContent,folder(),'Finishes-RevB.pdf','Grace Kim',one('.openfile b').textContent,'iCloud Mail'].join(' ').toLowerCase();
    const found=state.threads[1].saved && text.split(/\s+/).every(word=>index.includes(word));
    one('.openfile').hidden=!found;
    one('.result p').hidden=found;
    one('.openfile small').textContent=folder()+' · From Grace Kim';
  }
  const edits=new Map();
  function suggestedReply(){
    if(current().id==='meeting'){
      return state.calendar
        ? 'Hi Maya, would Friday from 10:30 to 11 AM work for the cabin walkthrough? That works for Grace, Leo and me.'
        : 'Hi Maya, it looks like you, Grace and Leo are free from 10 to 11 AM on Friday. Let me check my calendar before we pick a time.';
    }
    if(current().id==='file')return 'Hi Grace, thanks for sending revision B. Is this the version we should bring to the cabin walkthrough on Friday?';
    return 'Hi Leo, what size white oak samples should I ask for at Mill Street Lumber?';
  }
  function renderReply(){
    const visible=thread().open && Boolean(thread().replyOpen);
    one('.draft-action').setAttribute('aria-expanded',String(visible));
    one('.reply-bar button').textContent=visible?'Hide draft':edits.has(state.selected)?'Review draft':'Draft a reply';
    one('.reply-bar label').hidden=!visible;
    one('.reply-bar label').textContent='Draft to '+one('#lm-from').textContent+' · Unsent';
    const field=one('#lm-reply');
    field.hidden=!visible;
    field.value=visible?(edits.get(state.selected)??suggestedReply()):'';
  }
  function renderTask(){
    const t=thread(), m=current();
    one('.task-action').setAttribute('aria-expanded',String(t.open && t.taskOpen));
    one('.prepare-task').hidden=t.taskOpen;
    one('#lm-follow-up').hidden=!t.taskOpen;
    one('.follow-title').textContent=m.task;
    one('.follow-detail').textContent=m.due+' · Linked to '+one('#lm-sign').textContent+'’s email';
    one('.save-task').hidden=t.taskSaved;
    one('.task-saved').hidden=!t.taskSaved;
  }
  function render(){
    const t=thread(), m=current();
    const meeting=m.id==='meeting',file=m.id==='file';
    showLetter();
    renderReply();
    renderTask();
    one('#agent').value=t.mode;
    one('.calendar').hidden=!meeting;
    one('.calendar input').checked=state.calendar;
    one('.calendar input').disabled=state.threads[0].saved;
    one('#lm-mode').textContent=m.context+(t.mode==='online'?' · Online demo':'');
    one('.assistant').classList.toggle('answered',t.open);
    one('.ask span').textContent=t.open?m.again:m.ask;
    one('#lm-response').hidden=!t.open;
    one('#lm-agent').textContent=(t.mode==='local'?'Local':'Online')+' agent'+(t.runs>1?' · Checked again':'');
    one('.evidence').hidden=!meeting;
    one('.agenda').hidden=!state.calendar;
    one('.destination').hidden=!file;
    one('#drive').selectedIndex=state.drive;
    one('#drive').disabled=state.threads[1].saved;
    let title,why,action;
    if(meeting){
      title=state.calendar?'Friday, 10:30–11 AM':'Friday, 10–11 AM';
      why=state.calendar?'All three guests are free from 10 to 11. Your team call takes the first half hour.':'The emails agree on this hour. Include your calendar to check your own availability.';
      action='Cabin walkthrough · Private hold, no invitations';
    }else if(file){
      title='File with the Lake Cabin finishes';
      why='Grace identifies revision B in her email. The PDF lists the project and the materials, including white oak.';
      action='Lake Cabin – Finish schedule – Rev B.pdf';
    }else{
      title='Pickup by Thursday';
      why='Leo needs the white oak samples from Mill Street Lumber for Friday’s walkthrough.';
      action='';
    }
    one('#answer').textContent=title;
    one('.why').textContent=why;
    one('.tasktext span').textContent=action;
    one('.todo').hidden=m.id==='task'||(meeting&&!state.calendar);
    one('.add').textContent=m.action||'';
    one('.add').hidden=t.saved;
    one('.saved').hidden=!t.saved;
    one('.saved span').textContent=m.done||'';
    one('.library').hidden=!state.threads[1].saved;
    search();
  }
  function openMail(i,preview=false,source=false){
    reviewingTime=source;
    state.selected=i;
    one('.attachment').open=preview;
    render();
  }
  function show(node){
    const r=node.getBoundingClientRect();
    if((r.top<0||r.bottom>window.innerHeight)&&node.scrollIntoView)node.scrollIntoView({block:'nearest',behavior:'instant'});
  }
  all('[data-mail]').forEach(b=>b.onclick=()=>{
    const source=Boolean(b.closest('.sources'));
    openMail(Number(b.dataset.mail),false,source);
    if(source){
      rows[state.selected].focus({preventScroll:true});
      show(one('article'));
    }
  });
  const originals=document.querySelector('#mcp .originals');
  if(originals){
    originals.querySelectorAll('[data-source]').forEach(link=>{
      link.onclick=event=>{
        event.preventDefault();
        const index=Number(link.dataset.source);
        openMail(index,false,true);
        rows[index].focus({preventScroll:true});
        one('#preview').scrollIntoView({block:'start'});
      };
    });
    originals.hidden=false;
  }
  function prepareTask(){
    reviewingTime=false;
    const t=thread();
    if(!t.open)t.runs+=1;
    t.open=true;
    t.taskOpen=true;
    render();
    one(t.taskSaved?'.undo-task':'.save-task').focus({preventScroll:true});
    show(one('#lm-follow-up'));
  }
  one('.task-action').onclick=prepareTask;
  one('.prepare-task').onclick=prepareTask;
  one('.save-task').onclick=()=>{
    thread().taskSaved=true;
    render();
    one('.undo-task').focus({preventScroll:true});
  };
  one('.undo-task').onclick=()=>{
    thread().taskSaved=false;
    render();
    one('.save-task').focus({preventScroll:true});
  };
  function askAgent(){
    reviewingTime=false;
    const t=thread();
    t.runs+=1;t.open=true;
    render();
    one('#answer').scrollIntoView({block:'center',behavior:'instant'});
  }
  one('#lm-reply').oninput=e=>edits.set(state.selected,e.target.value);
  function draftResponse(){
    reviewingTime=false;
    const t=thread();
    if(!t.open)t.runs+=1;
    t.open=true;
    t.replyOpen=true;
    render();
    one('#lm-reply').focus({preventScroll:true});
    show(one('.reply-area'));
  }
  one('.draft-action').onclick=draftResponse;
  one('.reply-bar button').onclick=()=>{
    if(!thread().replyOpen)return draftResponse();
    thread().replyOpen=false;
    render();
  };
  one('.try-action').onclick=askAgent;
  one('.ask').onclick=askAgent;
  one('.closeai').onclick=()=>{
    thread().open=false;
    render();one('.ask').focus({preventScroll:true});
  };
  one('#agent').onchange=e=>{
    const t=thread();
    t.mode=e.target.value;t.open=false;t.runs=t.saved||t.taskSaved?1:0;
    render();
  };
  one('.calendar input').onchange=e=>{state.calendar=e.target.checked;render()};
  one('#drive').onchange=e=>{state.drive=e.target.selectedIndex;render()};
  one('.add').onclick=()=>{
    if(!thread().open || (state.selected===0&&!state.calendar))return;
    thread().saved=true;
    render();
    one('.undo').focus({preventScroll:true});
    if(state.selected===1)show(one('.library'));
  };
  one('.undo').onclick=()=>{
    thread().saved=false;
    if(state.selected===1)one('.library input').value='';
    render();one('.add').focus({preventScroll:true});
  };
  one('.library input').oninput=search;
  one('.openfile').onclick=()=>{
    openMail(1,true);
    one('summary').focus({preventScroll:true});show(one('.attachment'));
  };
  one('.reset').onclick=()=>{
    edits.clear();
    reviewingTime=false;state=initial();one('.attachment').open=false;one('.library input').value='';render();
  };
  render();
  one('#preview').hidden=false;
  one('.intro').hidden=false;
})();
