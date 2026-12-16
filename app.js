const db=supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY,{auth:{flowType:'pkce'}}),$=s=>document.querySelector(s),main=$('main');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),date=d=>new Date(d).toLocaleString('id-ID');
let me,chan;
const FIX=[[/already (been )?registered/i,'Gmail sudah terdaftar'],[/duplicate key/i,'Username atau Gmail sudah dipakai'],[/Invalid login/i,'Gmail atau password salah'],[/provider is not enabled/i,'Login Google belum diaktifkan di Supabase'],[/rate limit/i,'Terlalu banyak percobaan, coba lagi nanti']];
const IP={'':'<path d="M3 11l9-8 9 8M5 10v10h14V10"/>',notifications:'<path d="M6 17v-6a6 6 0 0112 0v6l2 2H4zM10 21h4"/>',youtube:'<rect x="3" y="6" width="18" height="12"/><path d="M10 9.5v5l4.5-2.5z"/>',ideas:'<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3 11c.7.7 1 1.5 1 2h4c0-.5.3-1.3 1-2a6 6 0 00-3-11z"/>',chat:'<path d="M4 5h16v11H9l-5 4z"/>',private:'<rect x="5" y="11" width="14" height="10"/><path d="M8 11V7a4 4 0 018 0v4"/>',polling:'<path d="M5 20V10M12 20V4M19 20v-7"/>',announcements:'<path d="M3 10v4h4l8 5V5l-8 5zM19 9v6"/>',workspace:'<rect x="4" y="4" width="16" height="16"/><path d="M4 10h16M10 10v10"/>',profile:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',owner:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',pin:'<path d="M9 3h6l-1 6 3 4H7l3-4zM12 13v8"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'};
const ic=(n,z=22)=>`<svg viewBox="0 0 24 24" width="${z}" height="${z}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square" aria-hidden="true" style="vertical-align:-3px">${IP[n]||''}</svg>`;
const SK='<article class="sk"><i class="c"></i><i class="t"></i><i class="l"></i><i class="s"></i></article>'.repeat(2);
const say=(t,bad)=>{$('#msg').className=bad?'bad':'';t=FIX.find(([r])=>r.test(t))?.[1]||t;$('#msg').textContent=t;setTimeout(()=>$('#msg').textContent='',4000)};
const ok=({data,error})=>{if(error){say(error.message,1);throw error}return data};
const can=p=>me&&(me.role=='owner'||me.role=='admin'&&me.perms.includes(p));
const input=(n,l,t='text',v='',x='required')=>`<label>${l}<input name="${n}" type="${t}" value="${esc(v)}" ${x}></label>`;
const select=(n,o,v)=>`<select name="${n}">${o.map(([k,l])=>`<option value="${esc(k)}" ${k==v?'selected':''}>${esc(l)}</option>`).join('')}</select>`;
function form(el,html,btn,fn){const f=document.createElement('form');f.innerHTML=html+(html.includes('type="password"')?'<label><input type="checkbox" style="width:auto"> Tampilkan password</label><br>':'')+`<button>${btn}</button>`;el.append(f);
 f.querySelector('input[type=checkbox]')?.addEventListener('change',e=>f.querySelectorAll('input[name*=pass],input[name=again]').forEach(i=>i.type=e.target.checked?'text':'password'));
 f.onsubmit=async e=>{e.preventDefault();const b=f.querySelector('button:last-child');b.disabled=true;b.classList.add('busy');try{await fn(Object.fromEntries(new FormData(f)),f)}catch(x){say(x.message,1)}b.disabled=false;b.classList.remove('busy')};return f}
function card(html,el=main){const a=document.createElement('article');a.innerHTML=html;el.append(a);return a}
function button(el,label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=async()=>{b.classList.add('busy');try{await fn()}catch(e){say(e.message,1)}b.classList.remove('busy')};el.append(b)}
const users=async()=>ok(await db.from('profiles').select('id,username,display_name,avatar_url,role,active'));

async function posts(kind){
 const list=ok(await db.from('posts').select('*,comments(id,body,profiles(username))').eq('kind',kind).order('id',{ascending:false}));
 const U=kind=='project'?await users():[];
 const edit=(p={})=>form(main,input('title','Judul','text',p.title)+`<textarea name="body" rows="5" placeholder="Deskripsi / naskah / catatan / referensi">${esc(p.body)}</textarea>`+
  (kind=='idea'?input('category','Kategori','text',p.category,'')+input('image','URL gambar referensi','url',p.image,''):'')+
  (kind=='project'?select('status',['IDEA','WRITING SCRIPT','EDITING','READY UPLOAD','PUBLISHED'].map(s=>[s,s]),p.status)+input('due','Jadwal','date',p.due,'')+select('assignee',[['','Belum ditugaskan'],...U.map(u=>[u.id,u.username])],p.assignee):''),
  p.id?'Simpan perubahan':'Tambah',async v=>{if('due'in v)v.due||=null;if('assignee'in v)v.assignee||=null;
  ok(await(p.id?db.from('posts').update(v).eq('id',p.id):db.from('posts').insert({...v,kind})));say('Tersimpan');route()});
 if(can(kind))edit();
 if(!list.length)card('Belum ada data.');
 for(const p of list){const a=card(`<h3>${esc(p.title)}</h3><small>${date(p.created_at)} ${esc(p.category)} ${kind=='project'?esc(p.status)+' '+esc(p.due):''}</small><p style="white-space:pre-wrap">${esc(p.body)}</p>${p.image?`<img src="${esc(p.image)}" alt="">`:''}${p.comments.map(c=>`<p><b>${esc(c.profiles?.username)}</b> ${esc(c.body)}</p>`).join('')}`);
  form(a,input('body','Komentar'),'Kirim',async v=>{ok(await db.from('comments').insert({...v,post_id:p.id}));route()});
  if(can(kind)){button(a,'Edit',async()=>{a.replaceChildren();a.append(edit(p))});button(a,'Hapus',async()=>{if(confirm('Hapus?')){ok(await db.from('posts').delete().eq('id',p.id));route()}})}}
}
let pres,online=new Set();
function members(U){
 const w=document.createElement('div'),LBL={owner:'Owner',admin:'Admin',member:'Member'},ORD={owner:0,admin:1,member:2};w.className='cb';
 w.innerHTML=`<button type="button" class="cbb" aria-expanded="false"><span class="cbv">Lihat anggota</span><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg></button><div class="cbl" hidden><input type="search" placeholder="Cari nama atau username…" aria-label="Cari"><div class="cbo"></div></div>`;
 const btn=w.querySelector('.cbb'),pan=w.querySelector('.cbl'),inp=pan.querySelector('input'),o=pan.querySelector('.cbo');
 const draw=()=>{const t=inp.value.trim().toLowerCase(),L=U.filter(u=>u.active&&(u.username.toLowerCase().includes(t)||(u.display_name||'').toLowerCase().includes(t))).sort((a,b)=>ORD[a.role]-ORD[b.role]||a.username.localeCompare(b.username));o.replaceChildren();let cur;
  for(const u of L){if(u.role!=cur){cur=u.role;o.insertAdjacentHTML('beforeend',`<h4 class="gh">${LBL[cur]}</h4>`)}
   const r=document.createElement('div');r.className='row';r.innerHTML=AV(u)+`<span style="flex:1;min-width:0"><b>${esc(u.display_name||u.username)}</b><br><small>@${esc(u.username)}</small></span>`+(online.has(u.id)?'<i class="dot" title="Aktif"></i>':'');o.append(r)}
  if(!L.length)o.innerHTML='<p><small>Tidak ditemukan.</small></p>'};
 btn.onclick=()=>{pan.hidden=!pan.hidden;btn.setAttribute('aria-expanded',String(!pan.hidden));if(!pan.hidden){inp.value='';draw()}};inp.oninput=draw;
 document.addEventListener('presence',function f(){if(!w.isConnected)return document.removeEventListener('presence',f);if(!pan.hidden)draw()});return w}
async function chat(priv){
 let info;const U=await users(),others=U.filter(u=>u.id!=me.id),to=priv?(location.hash.split('/')[1]||others[0]?.id):null;
 if(priv){if(!to)return card('Belum ada anggota lain.');main.insertAdjacentHTML('beforeend',select('who',others.map(u=>[u.id,u.username]),to));main.querySelector('select').onchange=e=>location.hash='private/'+e.target.value}
 else{info=card('<small class="cnt"></small><div class="set"></div>');
  const cnt=()=>{const a=U.filter(u=>u.active);info.querySelector('.cnt').innerHTML=`<b>Member aktif:</b> ${a.filter(u=>online.has(u.id)).length} dari ${a.length}`};cnt();
  document.addEventListener('presence',function f(){if(!info.isConnected)return document.removeEventListener('presence',f);cnt()});main.append(members(U))}
 const box=card(''),name=Object.fromEntries(U.map(u=>[u.id,u.username]));box.style.cssText='height:50vh;overflow:auto';box.onclick=async e=>{const id=e.target.dataset?.del;if(id){e.preventDefault();ok(await db.from('messages').delete().eq('id',id));load()}};
 const load=async()=>{let q=db.from('messages').select().order('id',{ascending:false}).limit(100);
  q=priv?q.or(`and(from_id.eq.${me.id},to_id.eq.${to}),and(from_id.eq.${to},to_id.eq.${me.id})`):q.is('to_id',null);
  const M=ok(await q).reverse(),paths=M.filter(m=>m.image).map(m=>m.image);
  const url=paths.length?Object.fromEntries(ok(await db.storage.from('chat').createSignedUrls(paths,3600)).map(x=>[x.path,x.signedUrl])):{};
  box.innerHTML=M.map(m=>`<p class="m${m.from_id==me.id?' me':''}"><b>${esc(name[m.from_id])}</b> <small>${date(m.created_at)}</small><br>${esc(m.body)}${url[m.image]?`<br><a href="${esc(url[m.image])}" target="_blank" rel="noopener"><img src="${esc(url[m.image])}" alt="Gambar" style="max-height:240px"></a>`:''}${!priv&&can('delete_msg')?` <a href="#" data-del="${m.id}">hapus</a>`:''}</p>`).join('')||'Belum ada pesan.';
  if(info){const c=ok(await db.from('chat_settings').select().single()),pin=c.pinned_id?(await db.from('messages').select('body').eq('id',c.pinned_id).maybeSingle()).data:null;
   info.querySelector('.set').innerHTML=`${c.topic?`<p><b>Topik:</b> ${esc(c.topic)}</p>`:''}${pin?`<p>${ic('pin',16)} ${esc(pin.body||'[Gambar]')}</p>`:''}${c.locked?`<p>${ic('private',16)} Grup dikunci</p>`:''}${c.slow?`<p>${ic('clock',16)} Jeda ${c.slow} detik</p>`:''}`}
  box.scrollTop=1e9;box.querySelectorAll('img').forEach(i=>i.onload=()=>box.scrollTop=1e9)};
 await load();chan=db.channel('chat').on('postgres_changes',{event:'INSERT',schema:'public',table:'messages'},load).subscribe();
 form(main,input('body','Pesan','text','','autocomplete="off"')+input('foto','Gambar (maks. 5 MB)','file','','accept="image/jpeg,image/png,image/webp,image/gif"'),'Kirim',async({body,foto},f)=>{
  body=body.trim();let image=null;
  const cm=!priv&&body.match(/^\/(\w+)\s*(@\w+)?\s*([\s\S]*)$/);
  if(cm){const res=ok(await db.rpc('chat_cmd',{c:cm[1],who:cm[2]||null,txt:cm[3]}));f.reset();if(res.length>60||res.includes('\n'))card(esc(res).replace(/\n/g,'<br>'));else say(res);load();return}
  if(foto.size){if(foto.size>5242880)throw Error('Gambar maksimal 5 MB');image=me.id+'/'+crypto.randomUUID();ok(await db.storage.from('chat').upload(image,foto,{contentType:foto.type}))}
  if(!body&&!image)throw Error('Tulis pesan atau pilih gambar');
  ok(await db.from('messages').insert({body,image,to_id:to}));f.reset();load()});
}
async function polls(){
 if(can('poll'))form(main,input('question','Pertanyaan')+'<textarea name="options" required placeholder="Satu pilihan per baris"></textarea>'+input('closes_at','Batas waktu','datetime-local'),'Buat polling',async v=>{
  ok(await db.from('polls').insert({question:v.question,options:v.options.split('\n').map(s=>s.trim()).filter(Boolean),closes_at:new Date(v.closes_at).toISOString()}));route()});
 const list=ok(await db.from('polls').select('*,votes(choice)').order('id',{ascending:false}));if(!list.length)card('Belum ada polling.');
 for(const p of list){const open=new Date(p.closes_at)>new Date(),mine=p.votes[0],r=ok(await db.rpc('poll_results',{p:p.id})),total=r.reduce((s,x)=>s+x.n,0);
  const a=card(`<h3>${esc(p.question)}</h3><small>${open?'Ditutup '+date(p.closes_at):'Sudah ditutup'} · ${total} suara</small>`);
  p.options.forEach((o,i)=>{const n=r.find(x=>x.choice==i)?.n||0;a.insertAdjacentHTML('beforeend',`<p>${esc(o)} — ${n} (${total?Math.round(n/total*100):0}%)<progress max="${total||1}" value="${n}"></progress></p>`);
   if(open&&!mine)button(a,'Pilih '+o,async()=>{ok(await db.from('votes').insert({poll_id:p.id,choice:i}));route()})});
  if(open&&can('poll'))button(a,'Tutup polling',async()=>{ok(await db.from('polls').update({closes_at:new Date()}).eq('id',p.id));route()})}
}
async function youtube(){
 let y=(await db.functions.invoke('youtube',{body:{}})).data||(await db.from('youtube_settings').select().single()).data;
 if(me?.role=='owner')form(main,input('url','Pengaturan YouTube Channel','url',y?.url),'SIMPAN CHANNEL',async v=>{const {error}=await db.functions.invoke('youtube',{body:v});if(error)throw Error((await error.context?.json?.())?.error||error.message);say('Channel diganti');route()});
 const d=y?.data;if(!d)return card('Data channel belum tersedia.');
 const c=d.channel,s=c.statistics,n=x=>x==null?'—':Number(x).toLocaleString('id-ID'),banner=c.brandingSettings?.image?.bannerExternalUrl;
 card(`${banner?`<img src="${esc(banner)}" alt="">`:''}<img src="${esc(c.snippet.thumbnails.default.url)}" alt=""><h2>${esc(c.snippet.title)}</h2><small>${esc(c.snippet.customUrl)}</small><p>${s.hiddenSubscriberCount?'—':n(s.subscriberCount)} subscriber · ${n(s.viewCount)} views · ${n(s.videoCount)} video</p><small>Diperbarui ${date(y.updated_at)}</small>`);
 d.videos.forEach(v=>card(`<img src="${esc(v.snippet.thumbnails.medium.url)}" alt=""><h3>${esc(v.snippet.title)}</h3><small>${date(v.snippet.publishedAt)} · ${n(v.statistics.viewCount)} views</small>`));
}
const PERMS=[['chat','Mengelola Group Chat (perintah moderasi)'],['delete_msg','Menghapus pesan grup'],['poll','Mengelola Voting'],['idea','Mengelola Ide Video'],['announcement','Mengelola Pengumuman'],['project','Mengelola Workspace'],['members','Mengelola Member (blokir)'],['activity','Melihat aktivitas dan statistik']];
const AV=u=>u.avatar_url?`<img class="av s" src="${esc(u.avatar_url)}" alt="">`:`<span class="ini">${esc(u.username[0].toUpperCase())}</span>`;
const CHIP=u=>AV(u)+`<small><b>@${esc(u.username)}</b></small>`;
function picker(items,label,onPick){
 const w=document.createElement('div');w.className='cb';
 w.innerHTML=`<button type="button" class="cbb" aria-haspopup="listbox" aria-expanded="false"><span class="cbv">${label}</span><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg></button><div class="cbl" hidden><input type="search" placeholder="Cari nama atau username…" aria-label="Cari"><div class="cbo" role="listbox"></div></div>`;
 const btn=w.querySelector('.cbb'),pan=w.querySelector('.cbl'),inp=pan.querySelector('input'),o=pan.querySelector('.cbo');
 const draw=()=>{const t=inp.value.trim().toLowerCase(),L=items.filter(u=>u.username.toLowerCase().includes(t)||(u.display_name||'').toLowerCase().includes(t));o.replaceChildren();
  for(const u of L.slice(0,50)){const b=document.createElement('button');b.type='button';b.className='row';b.setAttribute('role','option');b.innerHTML=CHIP(u);b.onclick=()=>{btn.querySelector('.cbv').innerHTML=CHIP(u);pan.hidden=true;btn.setAttribute('aria-expanded','false');onPick(u)};o.append(b)}
  if(!L.length)o.innerHTML='<p><small>Tidak ditemukan.</small></p>';else if(L.length>50)o.insertAdjacentHTML('beforeend','<p><small>Ketik untuk mempersempit hasil.</small></p>')};
 btn.onclick=()=>{pan.hidden=!pan.hidden;btn.setAttribute('aria-expanded',String(!pan.hidden));if(!pan.hidden){inp.value='';draw();inp.focus()}};
 inp.oninput=draw;document.addEventListener('pointerdown',e=>{if(w.isConnected&&!w.contains(e.target)&&!pan.hidden){pan.hidden=true;btn.setAttribute('aria-expanded','false')}});return w}
const permBox=()=>{const d=document.createElement('details');d.innerHTML='<summary><b>Pilih akses</b></summary>'+PERMS.map(([k,l])=>`<label><input type="checkbox" name="${k}" style="width:auto"> ${l}</label>`).join('');return d};
const picked=d=>[...d.querySelectorAll('input:checked')].map(i=>i.name);
async function admin(){
 if(!can('members')&&!can('activity'))return card('Kamu tidak punya akses ke halaman ini.');
 const isOwner=me.role=='owner';
 if(can('activity')){const x=ok(await db.rpc('stats'));card(`<h3>Statistik</h3><p>Total pengguna <b>${x.total}</b> · Admin <b>${x.admin}</b> · Member <b>${x.member}</b> · Diblokir <b>${x.blocked}</b><br>Pengguna baru 7 hari: ${x.baru7}<br>Pesan grup 24 jam: ${x.pesan24} · 7 hari: ${x.pesan7}<br>Suara polling: ${x.suara} · Postingan: ${x.post}</p>`)}
 const U=ok(await db.rpc('list_users')),by=Object.fromEntries(U.map(u=>[u.id,u]));
 if(isOwner){
  const A=card('<h3>Jadikan Admin</h3><small>Ketuk panah, pilih member, lalu pilih akses.</small>');let pa=null;const pb=permBox(),ra=document.createElement('div');ra.hidden=true;ra.append(pb);
  A.append(picker(U.filter(u=>u.role=='member'&&u.active),'Pilih member…',u=>{pa=u;pb.querySelectorAll('input').forEach(i=>i.checked=false);pb.open=true;ra.hidden=false}),ra);
  button(ra,'JADIKAN ADMIN SEKARANG',async()=>{const p=picked(pb);if(!p.length)throw Error('Centang minimal satu akses');ok(await db.rpc('set_user',{u:pa.id,r:'admin',a:true,p}));say(pa.username+' sekarang Admin');route()});
  const B=card('<h3>Daftar Admin</h3><small>Ketuk panah untuk melihat admin, lalu ubah aksesnya.</small>');let pc=null;const pd=permBox(),rb=document.createElement('div');rb.hidden=true;rb.append(pd);
  B.append(picker(U.filter(u=>u.role=='admin'),'Lihat admin…',u=>{pc=u;pd.querySelectorAll('input').forEach(i=>i.checked=u.perms.includes(i.name));pd.open=true;rb.hidden=false}),rb);
  button(rb,'Simpan akses',async()=>{ok(await db.rpc('set_user',{u:pc.id,r:'admin',a:pc.active,p:picked(pd)}));say('Akses diperbarui');route()});
  button(rb,'Turunkan jadi Member',async()=>{ok(await db.rpc('set_user',{u:pc.id,r:'member',a:pc.active,p:[]}));say(pc.username+' kembali jadi Member');route()})}
 if(can('members')){
  const C=card('<h3>Kelola akun</h3><small>Ketuk panah, cari pengguna, lalu pilih tindakan.</small>'),rc=document.createElement('div');rc.hidden=true;
  C.append(picker(U.filter(u=>u.role!='owner'),'Pilih pengguna…',u=>{rc.hidden=false;rc.replaceChildren();rc.insertAdjacentHTML('beforeend',`<p><small>${u.role}${u.active?'':' · DIBLOKIR'} · ${isOwner?esc(u.email)+' · ':''}bergabung ${date(u.created_at)}</small></p>`);
   button(rc,'Aktivitas',async()=>{const x=ok(await db.rpc('user_activity',{u:u.id}));rc.querySelector('.act')?.remove();rc.insertAdjacentHTML('beforeend',`<p class="act"><small>Pesan ${x.pesan} · terakhir ${x.terakhir?date(x.terakhir):'—'} · suara ${x.suara} · peringatan ${x.peringatan}</small></p>`)});
   if(isOwner||u.role=='member')button(rc,u.active?'Blokir':'Buka blokir',async()=>{ok(await db.rpc('block_user',{u:u.id,b:u.active}));say('Tersimpan');route()});
   if(isOwner)button(rc,'Hapus akun',async()=>{if(confirm('Hapus akun '+u.username+' secara permanen?')){ok(await db.rpc('delete_user',{u:u.id}));route()}})}),rc)}
 if(can('activity')){const L=ok(await db.from('audit_logs').select().order('id',{ascending:false}).limit(150));
  for(const [t,r] of [['Riwayat tindakan Owner','owner'],['Riwayat tindakan Admin','admin']])card(`<h3>${t}</h3>`+(L.filter(l=>by[l.actor]?.role==r).slice(0,30).map(l=>`<p><small>${date(l.at)}</small> <b>${esc(by[l.actor].username)}</b> ${esc(l.action)}</p>`).join('')||'<small>Belum ada.</small>'))}
}
const FITUR=[
['Next Video Voting','Kalian bisa melakukan voting untuk menentukan ide atau topik video yang ingin dibuat berikutnya.'],
['Grup Chat','Kalian bisa bergabung dalam grup chat untuk berkomunikasi, berdiskusi, dan berbagi pesan dengan banyak pengguna sekaligus.'],
['Private Chat','Kalian bisa mengirim pesan secara pribadi kepada pengguna lain tanpa menampilkan percakapan tersebut kepada anggota lain.'],
['Community Feed','Kalian bisa membuat postingan, membagikan gambar, menyampaikan pendapat, serta memberikan like dan komentar pada postingan pengguna lain.',1],
['Kirim Ide','Kalian bisa mengirimkan ide atau saran kepada Owner. Ide yang dikirim dapat ditinjau dan dipertimbangkan untuk dikembangkan.',1],
['Diskusi','Kalian bisa membuat atau mengikuti diskusi bersama pengguna lain untuk bertukar pendapat dan membahas berbagai topik.',1],
['Polling','Kalian bisa mengikuti polling yang dibuat oleh Owner untuk memberikan suara pada pilihan yang tersedia.'],
['Profil Pengguna','Kalian bisa mengatur profil sendiri, seperti foto profil, nama pengguna, nama tampilan, dan bio.'],
['Notifikasi','Kalian akan mendapatkan pemberitahuan mengenai aktivitas penting, seperti pesan baru, komentar, balasan, dan pengumuman.'],
['Daftar Anggota','Kalian bisa melihat daftar pengguna yang sudah terdaftar, mencari anggota, dan mengunjungi profil mereka.',1],
['Bookmark','Kalian bisa menyimpan postingan atau diskusi agar lebih mudah ditemukan dan dibaca kembali.',1],
['Pengumuman','Kalian bisa melihat informasi dan pengumuman resmi yang dibagikan oleh Owner.'],
['Video Terbaru','Kalian bisa melihat video terbaru dari channel YouTube yang terhubung dengan website.'],
['Pencarian','Kalian bisa mencari anggota, postingan, diskusi, dan berbagai konten yang tersedia di website.',1],
['Report dan Block','Kalian bisa melaporkan konten atau akun yang bermasalah serta memblokir pengguna yang tidak ingin kalian ajak berinteraksi.',1]];
function about(){card(`<h2>MY CONTENT ROOM</h2><p>MY CONTENT ROOM adalah platform komunitas digital yang menyediakan tempat bagi pengguna untuk berkomunikasi, berbagi ide, berdiskusi, dan berinteraksi dengan pengguna lainnya dalam satu website.</p><p>Di sini, setiap pengguna dapat membuat akun dan menikmati berbagai fitur komunitas yang tersedia. Website ini dikelola oleh Owner yang bertanggung jawab mengatur dan mengelola seluruh aktivitas di dalam platform.</p>
<details open><summary><b>Fungsi dan Kegunaan Fitur</b></summary><ol>${FITUR.map(([t,d,soon])=>`<li><b>${t}</b> ${soon?'<mark style="background:var(--yel);padding:0 6px;border:2px solid var(--ink);font-size:.75rem">Segera hadir</mark>':''}<br>${d}</li>`).join('')}</ol></details>
<h3>Pengelolaan Website</h3><ul><li><b>Owner:</b> Memiliki akses untuk mengelola website, anggota, postingan, komentar, voting, ide, pengumuman, dan aktivitas komunitas.</li><li><b>Member:</b> Bisa menggunakan fitur komunitas, membuat postingan, mengirim ide, mengikuti voting, serta berkomunikasi dengan pengguna lain.</li><li><b>Visitor:</b> Bisa melihat halaman dan konten publik yang tersedia tanpa harus membuat akun.</li></ul><h3>MY CONTENT ROOM — Satu Tempat untuk Berbagi, Berdiskusi, dan Terhubung.</h3>`)}
async function home(){
 if(!me){card('<h1>Satu ruang untuk seluruh produksi channel kamu.</h1><p>Kelola ide, naskah, jadwal, chat tim, polling, dan pengumuman channel HAIKAL ANIMASI.</p><a class="btn" href="#login">LOGIN</a> <a class="btn" href="#daftar">DAFTAR</a>');about();return youtube()}
 card(`<h1>Selamat datang, ${esc(me.display_name||me.username)}</h1>`);about();
 const P=ok(await db.from('posts').select('kind,title,status').order('id',{ascending:false}).limit(30)),Q=ok(await db.from('polls').select('question').gt('closes_at',new Date().toISOString())),M=ok(await db.from('messages').select('body').is('to_id',null).order('id',{ascending:false}).limit(3));
 const sec=(t,h,l)=>card(`<a class="btn" href="#${h}">${t}</a>`+(l.map(x=>`<p>${esc(x)}</p>`).join('')||'<p><small>Belum ada.</small></p>'));
 const f=k=>P.filter(p=>p.kind==k).slice(0,3);
 sec('Ide terbaru','ideas',f('idea').map(p=>p.title));sec('Pengumuman','announcements',f('announcement').map(p=>p.title));sec('Status produksi','workspace',f('project').map(p=>p.title+' — '+p.status));sec('Polling aktif','polling',Q.map(q=>q.question));sec('Grup chat','chat',M.map(m=>m.body||'[Gambar]'));
}
const GLOGO='<svg width="20" height="20" viewBox="0 0 48 48" style="vertical-align:middle;margin-right:8px" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
function googleBtn(){const b=document.createElement('button');b.type='button';b.className='g';b.innerHTML=GLOGO+'Lanjutkan dengan Google';
 b.onclick=async()=>{const {error}=await db.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname,queryParams:{prompt:'select_account'}}});if(error)say(error.message)};main.append(b)}
function login(){
 form(main,input('id','Username atau Gmail','text','','autocomplete="username"')+input('password','Password','password','','autocomplete="current-password"'),'LOGIN',async v=>{
  v.id=v.id.trim();
  if(v.id.includes('@'))ok(await db.auth.signInWithPassword({email:v.id.toLowerCase(),password:v.password}));
  else{const {data,error}=await db.functions.invoke('login',{body:v});if(error||data?.error)throw Error(data?.error||(await error.context?.json?.())?.error||'Login gagal');ok(await db.auth.setSession(data))}
  location.hash=''});
 googleBtn();
 form(main,input('email','Lupa password? Masukkan Gmail','email'),'Kirim tautan reset',async v=>{ok(await db.auth.resetPasswordForEmail(v.email.trim().toLowerCase(),{redirectTo:location.origin+location.pathname}));say('Jika Gmail terdaftar, tautan reset dikirim')})}
function daftar(){form(main,input('username','Username (3–24 huruf/angka/_)','text','','required pattern="[A-Za-z0-9_]{3,24}"')+input('email','Gmail','email','','required pattern=".+@gmail\\.com"')+input('password','Password','password','','required minlength="6" autocomplete="new-password"')+input('again','Konfirmasi password','password','','required autocomplete="new-password"'),'DAFTAR SEKARANG',async v=>{
 v.email=v.email.trim().toLowerCase();if(v.password!==v.again)throw Error('Konfirmasi password tidak sama');if(!ok(await db.rpc('username_free',{u:v.username})))throw Error('Username sudah dipakai');
 const d=ok(await db.auth.signUp({email:v.email,password:v.password,options:{data:{username:v.username},emailRedirectTo:location.origin+location.pathname}}));if(!d.user?.identities?.length)throw Error('Gmail sudah terdaftar');say(d.session?'Pendaftaran berhasil':'Cek Gmail untuk verifikasi');location.hash=d.session?'':'login'});
 googleBtn()}
function profile(){
 const av=me.avatar_url?`<img class="av" src="${esc(me.avatar_url)}" alt="Foto profil">`:`<div class="av" style="background:var(--blue);color:#fff;display:grid;place-items:center;font:2rem 'Dela Gothic One',sans-serif">${esc(me.username[0].toUpperCase())}</div>`;
 const via=me.providers.map(p=>p=='email'?'Manual (Gmail + password)':p=='google'?'Google':p).join(' + ');
 card(`${av}<h2>${esc(me.display_name||me.username)}</h2><p>@${esc(me.username)}<br>${esc(me.email)} <small>(tidak dapat diubah)</small><br>Masuk via: ${esc(via)}<br>${me.role.toUpperCase()} · bergabung ${date(me.created_at)}</p>`);
 form(main,input('foto','Ganti foto profil (JPG/PNG/WebP, maks. 2 MB)','file','','required accept="image/jpeg,image/png,image/webp"'),'Unggah foto',async({foto})=>{
  if(foto.size>2097152)throw Error('Foto maksimal 2 MB');
  const path=me.id+'/'+Date.now();ok(await db.storage.from('avatars').upload(path,foto,{contentType:foto.type}));
  const url=db.storage.from('avatars').getPublicUrl(path).data.publicUrl;
  ok(await db.from('profiles').update({avatar_url:url}).eq('id',me.id));me.avatar_url=url;say('Foto diganti');route()});
 form(main,input('display_name','Nama tampilan','text',me.display_name||'','maxlength="40"')+input('username','Username','text',me.username,'required pattern="[A-Za-z0-9_]{3,24}"'),'Simpan profil',async v=>{
  v.display_name=v.display_name.trim()||null;ok(await db.from('profiles').update(v).eq('id',me.id));Object.assign(me,v);say('Profil tersimpan');route()});
 if(me.providers.includes('email'))form(main,input('password','Password baru','password','','required minlength="6" autocomplete="new-password"'),'Ubah password',async(v,f)=>{ok(await db.auth.updateUser(v));f.reset();say('Password diubah')});
 else card('<small>Akunmu masuk lewat Google, jadi tidak memakai password MY CONTENT ROOM.</small>');
 button(main,'Logout',async()=>{await pushOff().catch(()=>{});ok(await db.auth.signOut());location.hash=''})}
let notif;
async function badge(){const a=$('nav a[href="#notifications"]');if(!a)return;const {count}=await db.from('notifications').select('*',{count:'exact',head:true}).eq('read',false);a.querySelector('span').textContent='Notifikasi'+(count?' ('+count+')':'')}
async function pushOn(){
 if(!('PushManager'in window))throw Error('Browser ini belum mendukung notifikasi HP');
 if(await Notification.requestPermission()!=='granted')throw Error('Izin notifikasi ditolak');
 const reg=await navigator.serviceWorker.ready,{data,error}=await db.functions.invoke('push',{body:{}});if(error)throw error;
 const sub=await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:data.publicKey});
 ok(await db.rpc('save_push',{s:sub.toJSON()}));say('Notifikasi HP aktif');
}
async function pushOff(){const sub=await (await navigator.serviceWorker?.getRegistration())?.pushManager?.getSubscription();await sub?.unsubscribe()}
async function notifications(){
 button(main,'Aktifkan notifikasi HP',pushOn);button(main,'Matikan di HP ini',async()=>{await pushOff();say('Notifikasi HP dimatikan')});
 const list=ok(await db.from('notifications').select().order('id',{ascending:false}).limit(50));
 if(!list.length)card('Belum ada notifikasi.');
 for(const n of list)card(`${n.read?'':'<b>BARU · </b>'}<a href="#${esc(n.link)}">${esc(n.text)}</a><br><small>${date(n.created_at)}</small>`);
 ok(await db.from('notifications').update({read:true}).eq('read',false));badge();
}
const pages={'':['Dashboard',home],notifications:['Notifikasi',notifications],youtube:['YouTube',youtube],ideas:['Ideas',()=>posts('idea')],chat:['Group Chat',()=>chat()],private:['Private Chat',()=>chat(true)],polling:['Polling',polls],announcements:['Announcements',()=>posts('announcement')],workspace:['Workspace',()=>posts('project')],profile:['Profile',profile],owner:['Admin Panel',admin]};
async function route(){
 if(me){const {data}=await db.from('profiles').select('role,perms,active').eq('id',me.id).single();if(data&&!data.active){await db.auth.signOut();say('Akun diblokir');return}Object.assign(me,data)}
 const k=location.hash.slice(1).split('/')[0];if(chan){db.removeChannel(chan);chan=null}
 $('nav').innerHTML=me?Object.entries(pages).filter(([p])=>p!='owner'||can('members')||can('activity')).map(([p,[l]])=>`<a href="#${p}" class="${p==k?'on':''}"${p==k?' aria-current="page"':''}>${ic(p)}<span>${l}</span></a>`).join(''):'';
 badge();main.replaceChildren();main.insertAdjacentHTML('afterbegin',SK);try{await(me?(pages[k]||pages[''])[1]:k=='login'?login:k=='daftar'?daftar:home)()}catch(e){say(e.message,1)}
 main.querySelectorAll('.sk').forEach(n=>n.remove())
}
async function boot(session){me=null;if(notif){db.removeChannel(notif);notif=null}if(session){const u=session.user,{data}=await db.from('profiles').select('id,username,display_name,avatar_url,role,perms,active,created_at').eq('id',u.id).single();
 if(data?.active)me={...data,email:u.email,providers:u.app_metadata?.providers||['email']};else{await db.auth.signOut();say('Akun nonaktif')}}
 if(me)notif=db.channel('notif').on('postgres_changes',{event:'INSERT',schema:'public',table:'notifications',filter:'user_id=eq.'+me.id},e=>{say(e.new.text);badge()}).subscribe();
 if(pres){db.removeChannel(pres);pres=null;online=new Set()}
 if(me){pres=db.channel('online',{config:{presence:{key:me.id}}});pres.on('presence',{event:'sync'},()=>{online=new Set(Object.keys(pres.presenceState()));document.dispatchEvent(new Event('presence'))}).subscribe(st=>{if(st=='SUBSCRIBED')pres.track({at:Date.now()})})}
 route()}
let last;db.auth.onAuthStateChange((e,s)=>setTimeout(async()=>{if(e=='PASSWORD_RECOVERY'){location.hash='profile'}if(last===(s?.user.id||0))return;last=s?.user.id||0;await boot(s)}));
onhashchange=route;navigator.serviceWorker?.register('sw.js');
document.addEventListener('pointerdown',e=>{const b=e.target.closest('button,.btn,nav a');if(!b)return;const r=b.getBoundingClientRect(),d=Math.max(r.width,r.height),p=document.createElement('span');p.className='rip';p.style.cssText=`width:${d}px;height:${d}px;left:${e.clientX-r.left-d/2}px;top:${e.clientY-r.top-d/2}px`;b.append(p);setTimeout(()=>p.remove(),500)});
