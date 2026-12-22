// Two-way chat used by /a and /nayan. Messages live in the database; this only displays them.
window.mountChat=function(o){
  var node=document.createElement('div');node.className='card chat';
  node.innerHTML='<div class="log" role="log" aria-live="polite"><p class="mu none">Loading…</p></div><p class="err" role="alert"></p>'+
    '<div class="row send"><textarea class="grow" maxlength="2000" rows="2" aria-label="Message" placeholder="Message '+esc(o.other)+'"></textarea><button class="btn p">Send</button></div>';
  var log=node.querySelector('.log'),E=node.querySelector('.err'),box=node.querySelector('textarea'),btn=node.querySelector('button');
  var last=0,busy=false,again=false,dead=false,sending=false;
  function stop(){dead=true;clearInterval(timer)}
  function fail(e){if(e.status==401){stop();o.onAuth()}else E.textContent=e.message}
  function bottom(){log.scrollTop=log.scrollHeight}
  async function poll(){
    if(dead||!node.isConnected||document.hidden)return;
    if(busy){again=true;return}
    busy=true;
    try{
      var ms=await api(o.url+'?after='+last),atEnd=log.scrollHeight-log.scrollTop-log.clientHeight<60,first=!last;
      var none=log.querySelector('.none');
      if(none&&ms.length)none.remove();else if(none)none.textContent='No messages yet. Say hello.';
      ms.forEach(function(m){last=m.id;var d=document.createElement('div');d.className='bub'+(m.sender==o.me?' me':'');
        d.innerHTML='<p>'+esc(m.body)+'</p><span>'+(m.sender==o.me?'You':esc(o.other))+', '+new Date(m.created_at).toLocaleString([], {dateStyle:'medium',timeStyle:'short'})+'</span>';
        log.appendChild(d)});
      if(ms.length&&(first||atEnd))bottom();
      E.textContent='';
    }catch(e){fail(e)}
    busy=false;
    if(again){again=false;poll()}
  }
  async function send(){
    var t=box.value.trim();if(!t||sending)return;
    sending=true;btn.disabled=true;E.textContent='';
    try{await api(o.url,{method:'POST',body:{body:t}});box.value='';await poll();bottom()}catch(e){fail(e)}
    sending=false;btn.disabled=false;box.focus();
  }
  btn.onclick=send;
  box.onkeydown=function(e){if(e.key=='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();send()}};
  var timer=setInterval(poll,3000);
  return{node:node,stop:stop,show:function(){bottom();poll()}};
};
