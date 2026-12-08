const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const S={tpl:'panitia',warna:'biru',font:'Trebuchet MS',ori:'portrait',qr:true,foto:null,logo:null,d:{}};
const AV='<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 4-6 8-6s8 2 8 6z"/></svg>';
const LOGO='<span class="mlogo"><i></i><i></i><i></i><i></i></span>';
const esc=s=>(s||'').replace(/[<>&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]));
let rows=[],cols=[],zipBlob=null;

function cardHTML(d){
  const ct=[['telp','#34A853'],['email','#EA4335'],['web','#4285F4']].filter(([k])=>d[k]).map(([k,c])=>`<p><i style="background:${c}"></i>${esc(d[k])}</p>`).join('');
  const lbl={panitia:'PANITIA',member:'MEMBER',nama:''}[S.tpl];
  return `<div class="card ${S.tpl} ${S.warna} ${S.ori} ${S.logo?'haslogo':''}" style="font-family:'${S.font}'">${S.logo?`<span class="c-logo"><img src="${S.logo}" alt="Logo acara"></span>`:''}
  <div class="c-hd"><span>${lbl}</span>${LOGO}</div>${S.tpl==='panitia'?'<div class="c-strip"></div>':''}
  <div class="c-mid"><div class="c-ph">${S.foto?`<img src="${S.foto}">`:AV}</div>
  <div class="c-bd"><div class="c-nm">${esc(d.nama)}</div><div class="c-jb">${esc(d.jabatan)}</div>
  ${d.id?`<span class="c-id">ID · ${esc(d.id)}</span>`:''}<div class="c-ct">${ct}</div></div></div>
  <div class="c-ft"><span>${LOGO}${esc(d.org)}</span><span class="c-qr"></span></div></div>`;
}
function render(el,d){
  el.innerHTML=cardHTML(d);
  if(S.qr&&d.qr)new QRCode(el.querySelector('.c-qr'),{text:d.qr,width:68,height:68,correctLevel:QRCode.CorrectLevel.M});
}
function read(){$$('[data-k]').forEach(i=>S.d[i.dataset.k]=i.value);}
function update(){read();render($('#card'),S.d);
  $('#exp').textContent=`ⓘ Ekspor: ${S.ori==='portrait'?'638 × 1011':'1011 × 638'} px · 300 DPI · PNG`;
  if(rows[0])render($('#mini'),mapRow(rows[0]));
  $('#t1').textContent={panitia:'Panitia',member:'Member',nama:'Kartu nama'}[S.tpl];
  $('#t2').textContent='Warna '+S.warna;$('#t3').textContent=S.ori[0].toUpperCase()+S.ori.slice(1);
  try{localStorage.setItem('gc',JSON.stringify({tpl:S.tpl,warna:S.warna,font:S.font,ori:S.ori}))}catch(e){}
}
function pick(sel,attr,key){$$(sel).forEach(b=>b.onclick=()=>{$$(sel).forEach(x=>x.classList.remove('on'));b.classList.add('on');S[key]=b.dataset[attr];
  if(sel==='.seg button')$$(sel).forEach(x=>x.textContent=(x.classList.contains('on')?'✓ ':'')+x.dataset.o[0].toUpperCase()+x.dataset.o.slice(1));update();});}
pick('.tpl','v','tpl');pick('.dot','c','warna');pick('.seg button','o','ori');
$$('[data-k]').forEach(i=>i.oninput=update);$('#font').onchange=e=>{S.font=e.target.value;update()};$('#qrOn').onchange=e=>{S.qr=e.target.checked;update()};
$$('.tab').forEach(t=>t.onclick=()=>{$$('.tab,.pane').forEach(x=>x.classList.remove('on'));t.classList.add('on');$('#'+t.dataset.t).classList.add('on')});

function setFoto(f){if(!f)return;if(!/image\/(jpeg|png|webp)/.test(f.type))return toast('Format foto harus JPG, PNG, atau WebP');
  if(f.size>5e6)return toast('Ukuran foto melebihi 5 MB');const r=new FileReader();r.onload=()=>{S.foto=r.result;update()};r.readAsDataURL(f);}
function setLogo(f){if(!f)return;if(!/image\/(png|jpeg|webp|svg\+xml)/.test(f.type))return toast('Logo harus PNG, JPG, WebP, atau SVG');
  if(f.size>2e6)return toast('Ukuran logo melebihi 2 MB');const r=new FileReader();r.onload=()=>{S.logo=r.result;$('#logoTxt').textContent='✓ '+f.name;$('#logoDel').style.display='block';update()};r.readAsDataURL(f);}
function clearLogo(){S.logo=null;$('#logo').value='';$('#logoTxt').textContent='☁ Pilih logo acara';$('#logoDel').style.display='none';update();}
$('#logo').onchange=e=>setLogo(e.target.files[0]);$('#logoDel').onclick=clearLogo;
$('#dropLogo').ondragover=e=>e.preventDefault();$('#dropLogo').ondrop=e=>{e.preventDefault();setLogo(e.dataTransfer.files[0])};
$('#foto').onchange=e=>setFoto(e.target.files[0]);
$('#drop').ondragover=e=>e.preventDefault();$('#drop').ondrop=e=>{e.preventDefault();setFoto(e.dataTransfer.files[0])};

function toast(m){const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(t.h);t.h=setTimeout(()=>t.style.display='none',3000);}
async function toPNG(el){const c=el.querySelector('.card');const w=S.ori==='portrait'?638:1011;
  const cv=await html2canvas(c,{scale:w/c.offsetWidth,backgroundColor:null,useCORS:true});return new Promise(r=>cv.toBlob(r,'image/png'));}
function save(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();}
const slug=s=>(s||'kartu').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
$('#dl').onclick=async()=>{const name=`kartu-${slug(S.d.nama)}.png`;save(await toPNG($('#card')),name);toast(`✓ ${name} berhasil diunduh`);};
$('#reset').onclick=()=>{$$('[data-k]').forEach(i=>i.value=i.defaultValue);S.foto=null;clearLogo();};

/* ===== MODE MASSAL ===== */
const FIELDS=[['nama','Nama','full_name'],['jabatan','Jabatan','position'],['id','ID / nomor','member_id'],['email','Email','email'],['telp','Telepon','phone'],['web','Website',''],['qr','Isi QR','member_id']];
$('#sample').onclick=()=>save(new Blob([`full_name,position,member_id,email,phone
Lingga Sasi Ramadhan,Koordinator Acara,PNT-014,lingga24@gunadarma.ac.id,+62 812 3456 7890
Bima Pratama,Sie Acara,PNT-015,bima@kampus.ac.id,+62 812 1111 2222
Eka Wulandari,Bendahara,PNT-018,,+62 812 3333 4444
`],{type:'text/csv'}),'contoh-generator-card.csv');
$('#csv').onchange=e=>{const f=e.target.files[0];if(!f)return;Papa.parse(f,{header:true,skipEmptyLines:true,complete:res=>{
  if(res.data.length>300)return toast('Maksimal 300 baris per berkas');rows=res.data;cols=res.meta.fields;
  $('#fname').innerHTML=`<b>${esc(f.name)}</b><small>${rows.length} baris · ${cols.length} kolom · ${Math.ceil(f.size/1024)} KB</small>`;
  $('#map').innerHTML=FIELDS.map(([k,l,g])=>`<label class="mp">${l}<select data-m="${k}"><option value="">— Tidak dipakai —</option>${cols.map(c=>`<option ${c===g?'selected':''}>${esc(c)}</option>`).join('')}</select></label>`).join('');
  $$('[data-m]').forEach(s=>s.onchange=table);table();}});};
function mapRow(r){const d={org:S.d.org};$$('[data-m]').forEach(s=>d[s.dataset.m]=s.value?(r[s.value]||'').trim():'');return d;}
const valid=d=>d.nama&&d.id&&/^\S+@\S+\.\S+$/.test(d.email||'');
function table(){const ds=rows.map(mapRow),bad=ds.filter(d=>!valid(d)).length;
  $('#sum').textContent=`${rows.length} baris terbaca · ${cols.length} kolom terdeteksi · ${bad} baris perlu dicek`;
  $('#pv').textContent=`Pratinjau baris 1 dari ${rows.length}`;
  $('#tb').innerHTML=ds.slice(0,6).map((d,i)=>`<tr><td>${i+1}</td><td><b>${esc(d.nama)}</b></td><td>${esc(d.jabatan)}</td><td>${esc(d.id)}</td><td>${esc(d.email)||'—'}</td><td class="r"><span class="st ${valid(d)?'':'w'}">${valid(d)?'✓ Valid':'⚠ Perlu dicek'}</span></td></tr>`).join('');
  $('#more').textContent=rows.length>6?`… dan ${rows.length-6} baris lainnya`:'';update();}
$('#gen').onclick=async()=>{if(!rows.length)return toast('Unggah berkas CSV terlebih dahulu');
  const zip=new JSZip(),tmp=document.createElement('div');tmp.style.cssText='position:fixed;left:-9999px';document.body.appendChild(tmp);
  for(let i=0;i<rows.length;i++){const d=mapRow(rows[i]);render(tmp,d);await new Promise(r=>setTimeout(r,30));
    zip.file(`${String(i+1).padStart(3,'0')}-${slug(d.nama)}.png`,await toPNG(tmp));
    $('#bar').style.width=((i+1)/rows.length*100)+'%';$('#dc').textContent=`${i+1} dari ${rows.length} kartu berhasil dibuat`;}
  tmp.remove();zipBlob=await zip.generateAsync({type:'blob'});
  $('#zn').textContent=`kartu-massal.zip · ${(zipBlob.size/1048576).toFixed(1).replace('.',',')} MB`;$('#dz').disabled=false;toast('✓ ZIP siap diunduh');};
$('#dz').onclick=()=>zipBlob&&save(zipBlob,'kartu-massal.zip');

try{const p=JSON.parse(localStorage.getItem('gc'));if(p){Object.assign(S,p);['tpl:.tpl:v','warna:.dot:c','ori:.seg button:o'].forEach(x=>{const[k,s,a]=x.split(':');$$(s).forEach(b=>b.classList.toggle('on',b.dataset[a]===S[k]))});$('#font').value=S.font;}}catch(e){}
update();
