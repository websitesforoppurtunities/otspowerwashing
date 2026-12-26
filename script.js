const $=s=>document.querySelector(s), all=s=>document.querySelectorAll(s);
const menu=$('#menu'), nav=$('#nav'), form=$('#form');

// Mobile menu
const setMenu=o=>{nav.classList.toggle('open',o);menu.setAttribute('aria-expanded',o);document.body.style.overflow=o?'hidden':''};
menu.onclick=()=>setMenu(!nav.classList.contains('open'));
nav.onclick=e=>{if(e.target.closest('a'))setMenu(false)};
addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});
matchMedia('(min-width:1051px)').addEventListener('change',()=>setMenu(false));

// Image fallback
const blank='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500"><rect width="800" height="500" fill="#0b2448"/><text x="400" y="260" fill="#8fbfff" font-family="sans-serif" font-size="34" text-anchor="middle">On The Spot Power Washing</text></svg>');
const fallback=i=>{if(i.closest('.hero'))i.hidden=true;else if(i.src!==blank)i.src=blank};
addEventListener('error',e=>{if(e.target.tagName==='IMG')fallback(e.target)},true);
all('img[src]').forEach(i=>{if(i.complete&&!i.naturalWidth)fallback(i)});

// Gallery viewer
const box=$('#box');
all('.shot').forEach(b=>b.onclick=()=>{const i=box.querySelector('img');i.src=b.dataset.full;i.alt=b.dataset.cap;box.querySelector('p').textContent=b.dataset.cap;box.showModal()});
box.querySelector('button').onclick=()=>box.close();
box.onclick=e=>{if(e.target===box)box.close()};

all('[data-service]').forEach(a=>a.onclick=()=>form.elements.service.value=a.dataset.service);
$('#year').textContent=new Date().getFullYear();
new IntersectionObserver(([e])=>$('.sticky').classList.toggle('away',e.isIntersecting)).observe($('#contact'));

// Estimate form.
// With no data-endpoint on the <form>, visitors get a prefilled text message.
// To collect requests online, set data-endpoint to a form service or Vercel function URL.
const endpoint=form.dataset.endpoint, status=$('#status'), sms=$('#sms'), send=$('#send');
if(endpoint){send.textContent='Request my estimate';$('#note').hidden=true}
function check(f){
  const v=f.value.trim(), digits=v.replace(/\D/g,'').length;
  const ok=f.name==='phone'?/^[\d\s()+.\-]+$/.test(v)&&(digits===10||digits===11):v!==''&&f.validity.valid;
  f.setAttribute('aria-invalid',!ok);
  $('#e-'+f.name).textContent=ok?'':f.name==='email'?'Enter a valid email address.':f.name==='phone'?'Enter a 10-digit phone number.':'Please complete this field.';
  return ok;
}
form.oninput=e=>{sms.hidden=true;status.textContent='';if(e.target.getAttribute('aria-invalid')==='true')check(e.target)};
form.onsubmit=async e=>{
  e.preventDefault();
  const bad=[...form.querySelectorAll('input,select,textarea')].filter(f=>!check(f));
  if(bad.length){bad[0].focus();return}
  const d=Object.fromEntries(new FormData(form));
  if(!endpoint){
    const text=`Hi, I'd like a free estimate.\nName: ${d.name}\nPhone: ${d.phone}\nEmail: ${d.email}\nProperty: ${d.property}\nService: ${d.service}\nLocation: ${d.location}\nDetails: ${d.description}`;
    sms.querySelector('pre').textContent=text;
    $('#open').href='sms:+19724288664?&body='+encodeURIComponent(text);
    sms.hidden=false;
    status.textContent='Not sent yet. Open the text message and press send. On a computer, copy it or call.';
    sms.scrollIntoView({block:'nearest'});
    return;
  }
  send.disabled=true;status.textContent='Sending…';
  try{
    const r=await fetch(endpoint,{method:'POST',body:new FormData(form),headers:{Accept:'application/json'}});
    if(!r.ok)throw new Error();
    form.reset();status.textContent='Request sent. Thank you.';
  }catch{status.textContent='Your request did not send. Please try again or call (972) 428-8664.'}
  send.disabled=false;
};
$('#copy').onclick=async e=>{
  try{await navigator.clipboard.writeText(sms.querySelector('pre').textContent);e.target.textContent='Copied'}
  catch{e.target.textContent='Select the text above to copy'}
};
