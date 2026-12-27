import * as PKClient from './passkey-client.mjs';
import {poKey,uniqueColors,cleanColor,duplicateCodes,colorReview,draftLines,workshopSearch} from './po-preferences.mjs';
import {leaveEstimate,eosEstimate,SA_LABOR_LAW,QIWA_EOS_GUIDE} from './settlement.mjs';
const root=document.querySelector('#web'),screen=document.querySelector('#web-screen'),pageBody=screen.querySelector('[data-screen-content]');
// These were previously dialog forms. Keep their handlers and authorization paths;
// mount them on a normal full-width main page rather than placing them over the workspace.
const dlg=pageBody;
let screenOrigin=null,screenSerial=0,preservedParent=null;
Object.defineProperty(dlg,'open',{get:()=>!screen.hidden});
function titleScreen(moveFocus=true){
 let h=dlg.querySelector('h1,h2');
 if(h?.tagName==='H2'){const heading=document.createElement('h1');heading.append(...h.childNodes);h.replaceWith(heading);h=heading;}
 if(h){h.id='workspace-screen-title';h.tabIndex=-1;if(moveFocus)h.focus({preventScroll:true});}
}
function showWorkspaceScreen(){
 if(screen.hidden){const el=document.activeElement;screenOrigin={el,attrs:['data-a','data-id','data-open-menu'].filter(k=>el?.hasAttribute(k)).map(k=>[k,el.getAttribute(k)]),scroll:window.scrollY};}
 screenSerial++;screen.querySelector('[data-screen-brand]').innerHTML=brand();
 root.hidden=true;screen.hidden=false;window.scrollTo(0,0);titleScreen();
}
function focusWorkspace(origin){
 const search=origin?.attrs?.length?[...root.querySelectorAll('button')].find(b=>origin.attrs.every(([k,v])=>b.getAttribute(k)===v)):null;
 const el=origin?.el?.isConnected?origin.el:search||root.querySelector('main h1');el?.focus({preventScroll:true});
}
function endWorkspaceScreen(restore=true){
 if(screen.hidden)return;
 const origin=screenOrigin;screenOrigin=null;preservedParent=null;screenSerial++;
 screen.hidden=true;root.hidden=false;dlg.replaceChildren();dlg.dispatchEvent(new Event('close'));
 if(restore){window.scrollTo(0,origin?.scroll||0);focusWorkspace(origin);}
}
function closeWorkspaceScreen(){
 if(preservedParent){const {nodes,source,scroll}=preservedParent;preservedParent=null;screenSerial++;dlg.replaceChildren(...nodes);titleScreen(false);window.scrollTo(0,scroll);(source?.isConnected?source:dlg.querySelector('h1'))?.focus({preventScroll:true});return;}
 endWorkspaceScreen();
}
function openChildScreen(open){
 preservedParent={nodes:[...dlg.childNodes],source:document.activeElement,scroll:window.scrollY};
 const serial=screenSerial;open();if(serial===screenSerial)preservedParent=null;
}
screen.querySelector('[data-screen-back]').onclick=()=>{if(!busy)closeWorkspaceScreen();};
document.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&dlg.open&&!busy&&ev.target.tagName!=='SELECT'){ev.preventDefault();closeWorkspaceScreen();}});
const closeForCommit=()=>endWorkspaceScreen();
let purchaseFromRequest=null;
let purchaseSearch='',openPurchase=new Set(),openCustomerGroups=new Set(),customerOrderView='all';
let search='',filter='',customerSearch='',orderPage=0,finishedView=false,staff=null,integrations=null;
let state,section='',tab='dashboard',notice='',loading=false,busy=false,generation=0,focusedOrder='',subpage='';
const types={aluminum:'الألمنيوم',wpc:'أبواب WPC',glass:'الزجاج',accessory:'الإكسسوارات'},labels={pending:'طلب داخلي قيد المراجعة',prepared:'أمر شراء جاهز للإرسال',ordered:'طُلب من المورد',partial:'استلام جزئي',full:'استلام كامل',none:'لا طلب مسجّل',submitted:'قيد المراجعة',returned:'أُعيد إلى الفني',converted:'أُنشئ أمر الشراء داخليًا'};
const e=s=>String(s??'').replace(/[&<>"']/g,v=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[v]));
const button=(t,a,id='')=>`<button class="btn" type="button" data-a="${e(a)}" data-id="${e(id)}">${e(t)}</button>`;
const field=(t,n,type='text',value='')=>`<label>${e(t)}<input name="${n}" type="${type}" value="${e(value)}" required></label>`;
const choice=(t,n,items)=>`<label>${e(t)}<select name="${n}" required>${items.map(([k,v])=>`<option value="${e(k)}">${e(v)}</option>`).join('')}</select></label>`;
const panel=(t,body)=>`<section class="panel"><header><h2>${e(t)}</h2></header>${body||'<div class="empty">لا توجد سجلات في هذا القسم.</div>'}</section>`;
const item=(t,d,b='')=>`<div class="record"><div><strong>${e(t)}</strong><div class="sub">${d}</div></div><div class="actions">${b}</div></div>`;
const logoSizes={small:'صغير',medium:'وسط',large:'كبير'};
const currentLogoSize=()=>Object.hasOwn(logoSizes,state?.branding?.logoSize)?state.branding.logoSize:'medium';
function editLogoSize(){
 if(!state.actor.owner)return;
 const original=currentLogoSize(),revision=state.revision;
 dlg.innerHTML=`<form class="fields nz-logo-size-form"><h1>حجم الشعار</h1><p>اختار الحجم اللي يناسبك. الوسط هو الافتراضي.</p><fieldset class="nz-logo-size-options"><legend>حجم الشعار في الهيدر</legend>${Object.entries(logoSizes).map(([size,label])=>`<label><input type="radio" name="size" value="${size}" ${size===original?'checked':''}><span>${label}</span></label>`).join('')}</fieldset><section class="nz-logo-size-preview"><h2>معاينة الهيدر</h2><div class="nz-logo-size-stage">${brand(original)}</div></section><p class="error" role="alert" hidden></p><div class="actions"><button type="submit" class="btn primary" disabled>حفظ الحجم</button><button type="button" class="btn" data-close>إلغاء</button></div></form>`;
 const f=dlg.querySelector('form'),save=f.querySelector('[type=submit]'),err=f.querySelector('[role=alert]'),stage=f.querySelector('.nz-logo-size-stage');
 f.querySelector('[data-close]').onclick=()=>{if(!busy)closeWorkspaceScreen();};
 f.addEventListener('change',()=>{const pick=f.elements.size.value;stage.querySelector('.nozom-header-brand').dataset.logoSize=pick;save.disabled=pick===original;err.hidden=true;});
 f.onsubmit=async ev=>{ev.preventDefault();const size=f.elements.size.value;if(busy||size===original||!Object.hasOwn(logoSizes,size))return;busy=true;save.disabled=true;f.querySelector('fieldset').disabled=true;err.hidden=true;try{state=await api('/api/action',{type:'setEstablishmentLogoSize',size,division:section,revision});notice='تم حفظ حجم الشعار.';closeForCommit();render();}catch(ex){err.textContent=ex.message;err.hidden=false;save.disabled=false;}finally{busy=false;f.querySelector('fieldset').disabled=false;}};
 showWorkspaceScreen();
}

const logoModes=Object.freeze({logo:'الشعار فقط',named:'اسم المنشأة والشعار'});
const currentLogoMode=()=>Object.hasOwn(logoModes,state?.branding?.logoMode)?state.branding.logoMode:'logo';
const brand=(size=currentLogoSize(),mode=currentLogoMode(),logo=state?.branding?.logo)=>{
 const name=state?.branding?.name?.trim();
 return `<div class="logo nozom-header-brand" data-logo-size="${size}">${logo?`<img class="nozom-logo-art" alt="شعار المنشأة" src="${e(logo)}">`:'<div class="nozom-brand-fallback" aria-hidden="true">▥</div>'}<span class="logotext"><span class="nozom-app-title">إدارة المصنع</span>${mode==='named'&&name?`<small><bdi>${e(name)}</bdi></small>`:''}</span></div>`;
};
const previewMark=()=>['localhost','127.0.0.1'].includes(location.hostname)?'<span class="workspace-preview-mark">معاينة تجريبية</span>':'';
const badge=t=>`<span class="pill good">${e(t)}</span>`;
// Imported order status lives in the snapshot notes, never in the work-order column.
const aluminumSourceStatus=o=>{
 if(section!=='aluminum'||state.actor.role!=='management'||o.product!=='aluminum')return '';
 const value=String(o.source?.notes??'').normalize('NFC').replace(/[\u061c\u0640\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,'').replace(/^[\s\p{P}]+|[\s\p{P}]+$/gu,'');
 return value==='الخامات'?'needs':value==='تم'?'bought':value==='جاهز'?'ready':'';
};
const orderFinished=o=>!!(o?.finished||o?.installation?.done||o?.delivered);
const orderFinishBadge=o=>'<span class="order-finished-badge" data-order-finished>'+icon('check')+(o.installation?.done?'تم التركيب':'منتهي')+'</span>';
const finishButton=o=>o.delivered||o.installation?.done?'':button(o.finished?'إعادة إلى الطلبات النشطة':'إنهاء الطلبية','order-finish',o.id);
const manualAccess=o=>section==='aluminum'&&state.actor.role==='management'&&o?.product==='aluminum'&&!orderFinished(o);
const manualMaterialText={needs:'لم تُطلب',ordered:'طُلبت خارج التطبيق',purchased:'تم الشراء',available:'متوفرة / مستلمة',fabricated:'تم التصنيع',fitted:'تم تركيب الإكسسوارات'};
const manualOptionsFor=k=>Object.entries(manualMaterialText).filter(([v])=>v==='fabricated'?k!=='accessory':v==='fitted'?k==='accessory':true);
const executionStage=v=>v==='fabricated'||v==='fitted';
const materialView=(o,k,status)=>{
 const automatic=(status??['none']).filter(v=>v!=='none');
 const manual=manualAccess(o)?o.manualSupply?.[k]:'';
 const automaticText=automatic.map(x=>labels[x]).join(' / ');
 const manualText=manualMaterialText[manual]??'';
 return {automaticText,manual,manualText,text:automaticText?(executionStage(manual)?manualText+' · '+automaticText:automaticText):(manualText||labels.none)};
};
const manualMaterialKinds={aluminum:'manualAluminum',glass:'manualGlass',accessory:'manualAccessory'};
const aluminumWorkflowStatus=o=>{
 if(!manualAccess(o))return '';
 const legacy=aluminumSourceStatus(o),manual=o.manualSupply??{};
 if(manual.ready==='ready'||(legacy==='ready'&&manual.ready!=='notReady'))return 'ready';
 if(o.progress?.some(p=>p.type==='aluminum'&&p.status.some(v=>v!=='none')))return '';
 if(manual.aluminum)return manual.aluminum==='needs'?'needs':'';
 return legacy==='ready'?'':legacy;
};
const aluminumNeedRows=()=>{
 if(section!=='aluminum'||state.actor.role!=='management')return [];
 const eligible=new Set((state.requestOrders??[]).map(v=>v.id));
 return state.orders.filter(o=>eligible.has(o.id)&&aluminumWorkflowStatus(o)==='needs'&&(!focusedOrder||o.id===focusedOrder)).sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999')||a.code.localeCompare(b.code,undefined,{numeric:true}));
};
const orderStageIcon=status=>status==='bought'||status==='ready'?`<svg class="order-stage-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" data-order-stage-icon="${status}"><path d="${status==='bought'?'M5 12l4 4L19 6':'M14.7 6.3a4 4 0 0 0-5.2 5.2l-5.7 5.7a2 2 0 0 0 2.8 2.8l5.7-5.7a4 4 0 0 0 5.2-5.2l-2.2 2.2-2.8-2.8z'}"/></svg>`:'';
const aluminumStatusChip=status=>{
 const labels={needs:['الخامات','لم يُطلب الألمنيوم'],bought:['تم','تم شراء الخامات'],ready:['جاهز','جاهز للتركيب']};
 const label=labels[status];
 return label?'<span class="progress-chip aluminum-source-status" data-al-status="'+status+'">'+orderStageIcon(status)+'<span><b>'+label[0]+'</b> · '+label[1]+'</span></span>':'';
};
const progress=o=>{
 const stage=aluminumWorkflowStatus(o);
 if(stage==='ready')return `<div class="progress-line">${aluminumStatusChip(stage)}</div>`;
 return `<div class="progress-line">${o.progress.map(p=>{
  const data=materialView(o,p.type,p.status);
  if(p.type==='aluminum'&&!data.automaticText&&stage)return aluminumStatusChip(stage);
  const shownManual=data.manual&&(!data.automaticText||executionStage(data.manual));
  return `<span class="progress-chip" data-order-material="${e(p.type)}"${shownManual?` data-manual-material="${e(data.manual)}"`:''}><b>${e(types[p.type])}</b>: ${e(data.text)}</span>`;
 }).join('')}</div>`;
};
const allowedTabs=()=>state.actor.role==='management'?['dashboard','orders','customers','requests','purchase','install','finance',...(state.actor.owner?['documents','settings','catalog']:[])]:state.actor.role==='sales'?['dashboard','orders','customers']:['dashboard','orders','requests','receipts'];
const tabLabels={dashboard:'لوحة المتابعة',orders:'العملاء',requests:'طلبات الخامات',receipts:'الاستلام والنواقص',purchase:'أوامر الشراء',customers:'دليل العملاء',install:'جدول التركيب',finance:'الدفعات والحسابات',documents:'مستندات المنشأة',settings:'الإعدادات',catalog:'كتالوج نظم أمان'};
const glyphs={navMaterials:"M3 8l9-5 9 5-9 5z M3 12l9 5 9-5 M3 16l9 5 9-5",navRequests:"M8 5H5v16h14V5h-3 M9 3h6v5H9z M8 12h8 M8 16h5",navAluminum:"M4 4h16v4h-6v8h6v4H4v-4h6V8H4z",navGlass:"M4 4h16v16H4z M7 12l5-5 M8 17l9-9",navAccessory:"M8 5l8-2 5 6-2 8-8 4-7-5-1-7z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",navWpc:"M4 4h16v16H4z M9 4v16 M15 4v16 M6.6 9v3 M12 12v4 M17.4 8v4",navPurchase:"M3 4h2l2.4 12h11L21 7H6 M10 20h.01 M17 20h.01 M11 11h5",navReceipts:"M4 5h16v6 M4 5v15h8 M4 10h16 M9 5v5 M13 16l3 3 5-6",navSuppliers:"M3 6h11v11H3z M14 10h4l3 3v4h-7 M7 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z M18 20a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",navSupplierPayments:"M7 3h10v5H7z M4 8h16v11H4z M4 13h16 M10 11v4h4v-4",navInstall:"M4 6h16v15H4z M8 3v6 M16 3v6 M4 11h16 M8 16l2.5 2.5L16 14",navStaff:"M9 7V4h6v3 M4 7h16v13H4z M10 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0z M6 17c0-2.7 4-2.7 4 0 M13 12h4 M13 16h4",navDocuments:"M7 3h9l4 4v14H7z M16 3v5h4 M10 12h7 M10 16h7 M4 7v13",navSettings:"M10 3h4l.7 2.7 2.2 1.3 2.7-.7 2 3.4-2 2 .1 2.5 2 1.9-2 3.4-2.8-.7-2.2 1.2-.7 2.7h-4l-.7-2.7-2.2-1.2-2.8.7-2-3.4 2-1.9.1-2.5-2-2 2-3.4 2.7.7 2.2-1.3z M15 13a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",navCatalog:"M12 6C9 3 5 3 3 4v14c3-1 6-1 9 2 3-3 6-3 9-2V4c-2-1-6-1-9 2z M12 6v14 M6 8l3 1 M15 9l3-1 M6 12l3 1 M15 13l3-1",navMore:"M3 6h12 M3 12h12 M3 18h12 M20 6h.01 M20 12h.01 M20 18h.01",navDashboard:'M4 18a8 8 0 1 1 16 0H4z M12 11v1 M8 14l.5.5 M16 14l-.5.5 M12 16l3-4',navCustomers:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M22 21v-2a4 4 0 0 0-3-3.9 M16 3.1a4 4 0 0 1 0 7.8',navClientAccounts:'M5 3h14v18l-3-2-4 2-4-2-3 2V3z M9 8h6 M9 12h6 M9 16h3',check:'M5 12l4 4L19 6',catalog:'M4 4h16v16H4z M8 4v16 M11 8h6 M11 12h6',dashboard:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',orders:'M7 7h14 M7 12h14 M7 17h14 M3 7h.01 M3 12h.01 M3 17h.01',requests:'M12 3v4 M8 5h8 M6 5H4v16h16V5h-2 M8 12h8 M8 16h6',purchase:'M3 5h4l3 10h8l3-7H8 M10 20h.01 M18 20h.01',receipts:'M4 8l8-4 8 4v9l-8 4-8-4z M4 8l8 4 8-4 M12 12v9',install:'M4 6h16v15H4z M8 3v6 M16 3v6 M4 11h16 M8 16h.01 M12 16h.01 M16 16h.01',finance:'M3 5h18v14H3z M3 10h18 M7 15h4',documents:'M6 3h8l4 4v14H6z M14 3v5h4 M9 12h6 M9 16h6',settings:'M4 7h16 M4 12h16 M4 17h16 M8 5v4 M16 10v4 M10 15v4',customers:'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2',late:'M12 8v5 M12 17h.01 M10 4h4l8 15H2z',logout:'M12 4H4v16h8 M10 12h11 M17 8l4 4-4 4'};
const icon=k=>`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${glyphs[k]||glyphs.dashboard}"/></svg>`;
const navBadges={
 dashboard:['ocean','M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z M6 16l4-5 3 2 4-5m-3 0h3v3'],
 homeCustomers:['sage','M4 4h15a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4z M2 8h4m-4 8h4 M11 11a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm-3 6v-1a3 3 0 0 1 6 0v1m2-7h3m-3 4h3'],
 clientPayments:['sand','M4 6a2 2 0 0 1 2-2h12v4m-14-2v12a2 2 0 0 0 2 2h14V8H6a2 2 0 0 1 0-4m14 8h-5v4h5m-3-2h.01'],
 materials:['sage','M3 8l5-3 5 3v6l-5 3-5-3zm5 9v-6m-5-3 5 3 5-3m0-1 4-2 4 3v6l-4 3-4-3m4 3v-6m-4-3 4 3 4-3 M8 17l4 3 5-3'],
 requests:['ocean','M5 3h10l4 4v13H5z M15 3v5h4M8 9h4m-4 4h8m-8 4h5'],
 aluminum:['ocean','M4 7l4-3h13v13l-4 4H4zm4-3v13h13m-4 4V7H4m4 10 9-10'],
 glass:['ocean','M7 4h13v14H7z M4 7v14h13m-7-8 5-5m-3 8 4-4'],
 accessory:['sand','M6 7l2-3 3 2 3-2 2 3 4 1v4l-3 2v3l-3 3-3-2-3 2-3-3v-4l-2-2V8z M14 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z'],
 wpc:['sage','M4 6h5v14H4zm5-2h5v14H9zm5 3h6v14h-6zm3 3v8M6.5 9v7m5-9v7'],
 purchase:['sand','M5 8h14l2 12H3zm3 0V6a4 4 0 0 1 8 0v2m-6 6 2 2 4-4'],
 receipts:['sage','M3 8h18v12H3z M3 8l3-4h12l3 4m-9 2v5m-3-2 3 3 3-3'],
 suppliers:['sage','M3 10l9-6 9 6v10H3zm4 10v-7h10v7m-10-4h10m-10 2h10'],
 supplierPayments:['sand','M3 6h18v12H3zm0 4a4 4 0 0 0 4-4m10 0a4 4 0 0 0 4 4m0 4a4 4 0 0 0-4 4m-10 0a4 4 0 0 0-4-4m11.5-2a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z'],
 install:['ocean','M4 5h16v15H4zm0 4h16M8 3v4m8-4v4m-4 5v3l2 1'],
 staff:['berry','M4 8h16v12H4z M8 8V5h8v3m-12 5h16m-10-1h4v3h-4z'],
 documents:['berry','M5 7h5l2 2h8v11H5z M7 7V4h12v5m-10 4h7m-7 3h5'],
 settings:['berry','M5 6h14M5 12h14M5 18h14M8 4v4m8 2v4m-5 2v4'],
 catalog:['sage','M3 7h18v13H3z M5 4h14v3M7 2h10v2M7 11h4v5H7zm7 1h3m-3 3h3'],
 more:['berry','M5 5h5v5H5zm9 0h5v5h-5zM5 14h5v5H5zm9 0h5v5h-5z']
};
const navMark=k=>{const [tone,path]=navBadges[k];return `<span class="nz-nav-badge" data-nav-mark="${k}" data-nav-tone="${tone}" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="${path}"/></svg></span>`;};

const navEntries={dashboard:['dashboard','','لوحة المتابعة','navDashboard'],homeCustomers:['orders','','العملاء','navCustomers'],clientPayments:['finance','client','حسابات العملاء','navClientAccounts'],materials:['requests','materials','الخامات','navMaterials'],requests:['requests','','طلبات الخامات','navRequests'],aluminum:['requests','aluminum','ألمنيوم','navAluminum'],glass:['requests','glass','زجاج','navGlass'],accessory:['requests','accessory','إكسسوارات','navAccessory'],wpc:['requests','wpc','خامات WPC','navWpc'],purchase:['purchase','','أوامر الشراء','navPurchase'],receipts:['receipts','','الاستلام والنواقص','navReceipts'],suppliers:['settings','suppliers','الموردين','navSuppliers'],supplierPayments:['finance','supplier','دفعات وحسابات الموردين','navSupplierPayments'],install:['install','','جدول التركيب','navInstall'],staff:['documents','hr','الموظفون','navStaff'],documents:['documents','establishment','مستندات المنشأة','navDocuments'],settings:['settings','','الإعدادات','navSettings'],catalog:['catalog','','كتالوج نظم أمان','navCatalog']};
const materialKeys=()=>section==='wpc'?['wpc']:['aluminum','glass','accessory'];
const visibleKey=k=>allowedTabs().includes(navEntries[k][0]);
const navCurrent=(k)=>{const [target,anchor]=navEntries[k];return tab===target&&(subpage===anchor||k==='catalog'||(k==='documents'&&!subpage));};
const navContains=(k)=>k==='homeCustomers'&&tab==='finance'&&subpage==='client'||k==='materials'&&(['requests','purchase','receipts'].includes(tab)||tab==='settings'&&subpage==='suppliers'||tab==='finance'&&subpage==='supplier');
function navButton(k,{nested=false,primary=false}={}){const [target,anchor,label,glyph]=navEntries[k];const current=navCurrent(k)||(primary&&navContains(k));return `<button type="button" class="btn workspace-nav-action${nested?' nozom-nav-child':''}" aria-label="${e(label)}" ${current?'aria-current="page"':''} aria-pressed="${current}" data-tab="${target}"${anchor?` data-subpage="${anchor}"`:''}>${navMark(k)}<span>${e(label)}</span></button>`;}
const navList=(keys,options)=>keys.filter(visibleKey).map(k=>navButton(k,options)).join('');
const materialChildren=()=>[...materialKeys(),'suppliers','requests','purchase','receipts',...(!visibleKey('suppliers')?['supplierPayments']:[])];
function navGroupsMarkup(){return `<div class="workspace-nav-group nozom-dashboard-nav">${navList(['dashboard'])}</div><div class="workspace-nav-group nozom-main-nav">${navList(['homeCustomers'],{primary:true})}${navList(['clientPayments'],{nested:true})}${navList(['materials'],{primary:true})}${navContains('materials')?navList(materialChildren(),{nested:true}):''}${navList(['install','staff','documents','catalog','settings'])}</div>`;}
const mobilePrimary=()=>['homeCustomers','materials','install'].filter(visibleKey);
function mobileNav(){const keys=mobilePrimary(),onMore=['catalog','staff','documents','settings'].some(navCurrent);return `<nav class="workspace-mobile-bar" aria-label="القائمة السريعة" data-columns="${keys.length+1}">${navList(keys,{primary:true})}<button type="button" class="btn workspace-nav-action" data-open-menu aria-controls="web-screen" ${onMore?'aria-current="page"':''}>${navMark('more')}<span>المزيد</span></button></nav>`;}
const materialAnchor=()=>materialKeys().includes(subpage);
const linkBlock=keys=>'<div class="nozom-landing-nav">'+navList(keys)+'</div>';
const redesignSummary=items=>'<dl class="redesign-summary" aria-label="ملخص سريع">'+items.map(([label,n])=>'<div><dt>'+e(label)+'</dt><dd>'+n+'</dd></div>').join('')+'</dl>';
const redesignInstallSummary=()=>{
 const active=state.orders.filter(o=>!orderFinished(o)&&(!focusedOrder||o.id===focusedOrder));
 return redesignSummary([['طلبيات نشطة',active.length],['جاهز للتركيب',active.filter(o=>aluminumWorkflowStatus(o)==='ready'||(o.manualSupply?.ready==='ready')||(o.installation&&!o.installation.done&&opsReady(o.ops?.visit))).length]]);
};
const redesignMaterialSummary=()=>{
 const eligible=new Set((state.requestOrders??[]).map(o=>o.id));
 const needs=new Set(aluminumNeedRows().map(o=>o.id));
 for(const o of state.orders){if(!eligible.has(o.id)||orderFinished(o))continue;for(const k of materialKeys()){if(o.manualSupply?.[k]==='needs'&&!o.progress?.some(p=>p.type===k&&p.status.some(v=>v!=='none')))needs.add(o.id);}}
 const entries=[['طلبيات تحتاج خامات',needs.size]];
 if(allowedTabs().includes('purchase'))entries.push(['أوامر شراء مفتوحة',state.groups.filter(g=>g.lines.some(l=>l.remaining>0)).length]);
 else entries.push(['بنود بانتظار الاستلام',state.receivable.length]);
 return redesignSummary(entries);
};
const materialHub=()=>redesignMaterialSummary()+panel('أنواع الخامات',linkBlock([...materialKeys(),'suppliers']))+panel('شاشات العمل',linkBlock(['requests','purchase','receipts',...(!visibleKey('suppliers')?['supplierPayments']:[])]));
const customerAccountsLink=()=>visibleKey('clientPayments')?'<div class="nozom-mobile-customer-finance">'+navList(['clientPayments'])+'</div>':'';
const customerAccountsBack=()=>'<div class="nozom-mobile-customer-finance"><button type="button" class="btn" data-tab="orders">العودة إلى العملاء</button></div>';
const supplierTabs=()=>`<nav class="nozom-internal-nav" aria-label="الموردين">${navList(['suppliers','supplierPayments'])}</nav>`;
const selectedOrder=()=>focusedOrder?state.orders.find(o=>o.id===focusedOrder):undefined;
const filteredOrderRows=rows=>!focusedOrder?rows:rows.filter(x=>x.order===focusedOrder);
const orderScope=()=>{const o=selectedOrder();return o?`<div class="workspace-order-scope"><div class="workspace-order-id"><span>الطلبية: <bdi>${e(o.code)}</bdi></span>${o.delivered?`<strong class="workspace-complete">تم التسليم <bdi>${e(o.delivered)}</bdi></strong>`:''}</div><div class="workspace-order-links">${['requests','purchase','install'].filter(k=>k!==tab&&allowedTabs().includes(k)).map(k=>`<button type="button" class="btn" data-follow-order="${k}">${e(tabLabels[k])}</button>`).join('')}${state.actor.role==='management'?button('تفاصيل الطلبية والدفعات','order-details',o.id):''}<button type="button" class="btn" data-unfilter-order>عرض الكل</button></div></div>`:'';};
function goToTab(target,{anchor='',order='',focus=false,linkedRequest=null}={}){if(!allowedTabs().includes(target))return;purchaseFromRequest=target==='purchase'?linkedRequest:null;orderDetail=null;tab=target==='customers'?'orders':target;subpage=anchor;focusedOrder=order;if(target==='purchase'&&order)purchaseSearch='';notice='';if(target==='catalog'){catalogGallery=null;if(anchor){void loadCatalogGallery();}else render();}else render();if(target==='settings'&&!anchor&&state.userAdmin){void loadStaff();void loadIntegrations();}if(focus)root.querySelector('main h1')?.focus({preventScroll:true});}
function openMobileMenu(){
 const groups=[['',['dashboard']],['إدارة المنشأة',['staff','documents','catalog','settings']]].filter(([,keys])=>keys.some(visibleKey));
 dlg.innerHTML=`<div class="fields workspace-menu-page"><h1>المزيد</h1><nav aria-label="المزيد">${groups.map(([label,keys])=>`<div class="workspace-nav-group">${label?`<p>${e(label)}</p>`:''}${navList(keys)}</div>`).join('')}<div class="pk-menu-action">${myAccountButton}</div></nav></div>`;
 dlg.querySelector('nav').onclick=ev=>{if(ev.target.closest('[data-a="account:profile"]')){openProfilePage();return;}const item=ev.target.closest('[data-tab]');if(item){endWorkspaceScreen(false);goToTab(item.dataset.tab,{anchor:item.dataset.subpage,focus:true});}};
 showWorkspaceScreen();
}
const roleLabel={management:'حساب الإدارة',sales:'حساب المبيعات',technician:'حساب الفني'};
const BUILD=document.querySelector('meta[name=nozom-build]')?.content;
let pendingBuild='',reloading=false,requestPage=false,orderDetail=null;
function attemptRefresh(){if(!pendingBuild||reloading||busy||dlg.open||requestPage||document.visibilityState==='hidden')return false;reloading=true;location.reload();return true;}
const today=()=>new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Asia/Riyadh'}).format(new Date());
async function api(path,body){const opts=body?{method:'POST',headers:{'Content-Type':'application/json','X-CSRF-Token':state?.csrf||''},body:JSON.stringify(body)}:{};const r=await fetch(path,{...opts,cache:'no-store'});const newest=r.headers.get('x-nozom-version');if(/^[a-f0-9]{16}$/.test(BUILD||'')&&/^[a-f0-9]{16}$/.test(newest||'')&&newest!==BUILD)pendingBuild=newest;const data=await r.json();if(data.actor?.id===state?.actor?.id&&state&&data.accountPhoto===undefined)data.accountPhoto=state.accountPhoto;if(!r.ok){const err=Error(data.error||'تعذّر الاتصال');err.code=r.status;throw err;}return data;}
async function load(auto=false){if(loading||busy||reloading||requestPage||document.visibilityState==='hidden')return;if(attemptRefresh())return;loading=true;const id=generation;try{const qs=new URLSearchParams(section?{division:section}:{});if(auto&&state){qs.set('revision',state.revision);qs.set('day',state.dashboard.day);}const next=await api('/api/workspace'+(qs.size?'?'+qs:''));if(id!==generation||requestPage||attemptRefresh()||next.unchanged)return;const redraw=!state||next.revision!==state.revision||next.division!==state.division||next.dashboard.day!==state.dashboard.day;if(redraw||!auto){state=next;section=next.division;if(!allowedTabs().includes(tab))tab='dashboard';if(!auto||!dlg.open)render();}}catch(err){if(id!==generation||requestPage)return;if(!auto&&err.code===401){state=null;render();}else if(auto&&err.code===401){state=null;section='';endWorkspaceScreen(false);notice='انتهت الجلسة. سجّل الدخول مرة أخرى.';render();}}finally{loading=false;}}
function entryActions(){
 const canSell=['management','sales'].includes(state.actor.role);
 const canRequest=['management','technician'].includes(state.actor.role);
 if(canSell&&['dashboard','orders','customers'].includes(tab))return button('+ عميل جديد','customer')+(state.customers.length?button('عمل إضافي','order'):`<button type="button" class="btn" data-a="order">عمل إضافي</button>`);
 if(canRequest&&['dashboard','orders','requests'].includes(tab)&&(!focusedOrder||state.requestOrders?.some(o=>o.id===focusedOrder)))return button('+ طلب خامات','request',materialAnchor()?subpage:'');
 return '';
}
const pkSupported=()=>PKClient.browserSupportsWebAuthn()&&!/; wv\)/.test(navigator.userAgent);
const pkHelp='يستخدم هاتفك البصمة أو الوجه أو رمز قفل الجهاز حسب إعداداته. النظام لا يحفظ بصمتك أو وجهك.';
const pkUnavailable='لو لم يظهر اختيار مفتاح المرور، افتح إدارة المصنع في متصفح هاتفك أو استخدم كلمة المرور.';
const pkMenuButton='<button type="button" class="btn" data-a="passkeys">مفاتيح المرور</button>';
function pkLoginFields(){return `<div class="pk-login-options"><label class="pk-remember"><input type="checkbox" name="remember" aria-describedby="pk-remember-note"><span>تذكرني على هذا الجهاز</span></label><p id="pk-remember-note">يبقى دخولك محفوظًا لمدة ٧ أيام كحد أقصى. فعّل هذا الخيار على جهازك الخاص فقط.</p></div>`;}
function pkLoginAlt(){return `<div class="pk-login-alt">${pkSupported()?`<button type="button" class="btn pk-alt-btn" data-passkey-login>الدخول بمفتاح المرور</button><p>إذا سبق أن أضفت مفتاح مرور: ${pkHelp}</p>`:`<p>${pkUnavailable}</p>`}</div>`;}
const pkStateMessage=(box,msg,error=true)=>{box.textContent=msg;box.hidden=false;box.classList.toggle('error',error);};
const pkInterrupted=err=>err.name==='NotAllowedError'||err.name==='AbortError'||['ERROR_CEREMONY_ABORTED','ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY'].includes(err.code);
const pkFriendly=err=>typeof err.code==='number'?err.message:pkInterrupted(err)?'لم يكتمل استخدام مفتاح المرور. جرّب مرة أخرى أو استخدم كلمة المرور.':'تعذّر استخدام مفتاح المرور على هذا الجهاز. جرّب من المتصفح أو استخدم كلمة المرور.';
async function loginWithPasskey(){
 const f=root.querySelector('#login'),alt=root.querySelector('[data-passkey-login]');if(!f||!alt||alt.disabled||f.querySelector('button').disabled)return;
 const submit=f.querySelector('button'),alert=f.querySelector('[role=alert]');
 submit.disabled=alt.disabled=true;alert.hidden=true;
 try{
  const remember=f.elements.remember.checked;
  const {options}=await api('/api/passkeys/authenticate-start',{});
  const response=await PKClient.startAuthentication({optionsJSON:options});
  await api('/api/passkeys/authenticate-finish',{response,remember});
  f.reset();generation++;notice='';await load();
 }catch(err){pkStateMessage(alert,pkFriendly(err));}finally{submit.disabled=alt.disabled=false;}
}
function openPasskeyPage(){
 dlg.innerHTML=`<section class="fields pk-panel"><h1>مفاتيح المرور</h1><p>${pkHelp}</p><p>احتفظ بكلمة المرور لتسجيل الدخول عند تعذّر استخدام مفتاح المرور.</p><p role="status" data-pk-status hidden></p><section class="pk-key-box" aria-label="المفاتيح المسجّلة" data-pk-list></section><section data-pk-manage></section></section>`;
 showWorkspaceScreen();const serial=screenSerial;
 const status=dlg.querySelector('[data-pk-status]'),list=dlg.querySelector('[data-pk-list]'),manage=dlg.querySelector('[data-pk-manage]');
 const current=()=>serial===screenSerial;
 const operation=async(form,run)=>{
  if(busy||!current())return;
  const controls=[...dlg.querySelectorAll('button,input')].filter(x=>!x.disabled);controls.forEach(x=>x.disabled=true);
  busy=true;status.hidden=true;
  const dismiss=screen.querySelector('[data-screen-back]');dismiss.disabled=true;
  try{await run();}catch(err){if(current())pkStateMessage(status,pkFriendly(err));}
  finally{if(form.elements.password)form.elements.password.value='';controls.forEach(x=>x.disabled=false);dismiss.disabled=false;busy=false;}
 };
 function showManage(){
  manage.innerHTML=pkSupported()?`<form class="fields pk-form" data-pk-add><h2>إضافة مفتاح مرور</h2><p>اختر اسمًا يعرّفك بالجهاز، ثم أكّد كلمة مرور الحساب. سيطلب هاتفك التحقق بطريقة قفل الشاشة.</p><label>اسم الجهاز<input name="label" type="text" maxlength="60" placeholder="مثل: جوالي" required></label><label>كلمة المرور الحالية<input name="password" type="password" maxlength="128" autocomplete="current-password" required></label><button type="submit" class="btn primary">إضافة مفتاح مرور</button></form>`:`<p>${pkUnavailable}</p>`;
  const form=manage.querySelector('form');if(!form)return;
  form.onsubmit=ev=>{ev.preventDefault();const password=form.elements.password.value,label=form.elements.label.value.trim();if(!label)return;
   void operation(form,async()=>{
    if(!await PKClient.platformAuthenticatorIsAvailable())throw Error('platform');
    const {options}=await api('/api/passkeys/register-start',{password});
    form.elements.password.value='';
    const response=await PKClient.startRegistration({optionsJSON:options});
    await api('/api/passkeys/register-finish',{response,label});
    if(current()){await refresh();showManage();pkStateMessage(status,'تمت إضافة مفتاح المرور.',false);}
   });
  };
 }
 function showRemove(key){
  manage.innerHTML=`<form class="fields pk-form" data-pk-remove><h2>حذف مفتاح مرور</h2><p>سيُحذف المفتاح «${e(key.label)}» من الحساب، وسيُسجّل خروج الحساب من الجلسات الأخرى. قد تحتاج إلى حذف المفتاح أيضًا من جهازك.</p><label>كلمة المرور الحالية<input name="password" type="password" maxlength="128" autocomplete="current-password" required></label><div class="actions"><button type="submit" class="btn primary">تأكيد الحذف</button><button type="button" class="btn" data-pk-cancel>إلغاء</button></div></form>`;
  const form=manage.querySelector('form');form.elements.password.focus();form.querySelector('[data-pk-cancel]').onclick=showManage;
  form.onsubmit=ev=>{ev.preventDefault();const password=form.elements.password.value;
   void operation(form,async()=>{await api('/api/passkeys/remove',{id:key.id,password});if(current()){await refresh();showManage();pkStateMessage(status,'حُذف المفتاح وسُجّل الخروج من الجلسات الأخرى.',false);}});
  };
 }
 async function refresh(){
  const {keys}=await api('/api/passkeys/list');if(!current())return;
  list.innerHTML=`<h2>المفاتيح المسجّلة</h2>${keys.length?`<ul>${keys.map(k=>`<li><span><b>${e(k.label)}</b><small>أُضيف في ${e(new Date(k.added).toLocaleDateString('ar-SA-u-ca-gregory',{timeZone:'Asia/Riyadh'}))}${k.used?' · سبق استخدامه':''}</small></span><button type="button" class="btn" data-pk-delete="${e(k.id)}" aria-label="حذف مفتاح ${e(k.label)}">حذف</button></li>`).join('')}</ul>`:'<p>لم تضف أي مفتاح مرور بعد.</p>'}`;
  list.querySelectorAll('[data-pk-delete]').forEach(b=>b.onclick=()=>{if(!busy)showRemove(keys.find(k=>k.id===b.dataset.pkDelete));});
 }
 list.textContent='جارٍ تحميل مفاتيح المرور…';
 void refresh().then(()=>{if(current())showManage();}).catch(err=>{if(current()){list.textContent='';pkStateMessage(status,pkFriendly(err));}});
}

function passwordScreen(user=null){
 const self=!user;if(!state||(!self&&(!state.userAdmin||!user.active)))return;
 const who=user?` لحساب ${e(user.name)}`:'';
 dlg.innerHTML=`<form class="fields pk-panel pw-change" data-password-edit><h1>${self?'تغيير كلمة المرور':'إعادة تعيين كلمة المرور'}</h1>${self?'':`<p><strong>${e(user.name)}</strong> <bdi>${e(user.username)}</bdi></p>`}<p>سيُنشئ النظام كلمة مرور قوية${who} ويعرضها مرة واحدة. ستُغلق كل جلسات هذا الحساب وتُلغى مفاتيح مروره المسجّلة.</p>${self?'<p>احفظ الكلمة الجديدة ثم سجّل الدخول بها.</p>':'<p>سلّم كلمة المرور الجديدة للموظف عبر قناة خاصة وآمنة.</p>'}<label>${self?'كلمة المرور الحالية':'كلمة مرور مدير النظام'}<input type="password" name="password" maxlength="128" autocomplete="current-password" required></label><p role="alert" class="error" hidden></p><div class="actions"><button type="submit" class="btn primary">${self?'تغيير كلمة المرور':'إعادة تعيين كلمة المرور'}</button><button type="button" class="btn" data-pw-cancel>إلغاء</button></div></form>`;
 showWorkspaceScreen();const f=dlg.querySelector('[data-password-edit]');f.querySelector('[data-pw-cancel]').onclick=()=>closeWorkspaceScreen();
 f.onsubmit=async ev=>{
  ev.preventDefault();if(busy)return;
  const password=f.elements.password.value,err=f.querySelector('[role=alert]'),controls=[...f.querySelectorAll('input,button'),screen.querySelector('[data-screen-back]')];
  f.elements.password.value='';controls.forEach(x=>x.disabled=true);err.hidden=true;busy=true;
  try{
   const result=await api(self?'/api/password/change':'/api/users/reset-password',self?{password}:{id:user.id,password});
   if(self){preservedParent=null;state=null;staff=null;integrations=null;catalogGallery=null;section='';tab='dashboard';subpage='';focusedOrder='';notice='';generation++;root.replaceChildren();}
   showIssuedPassword(result,self);
  }catch(ex){pkStateMessage(err,ex.message);}
  finally{busy=false;controls.forEach(x=>x.disabled=false);}
 };
}
function showIssuedPassword(result,self){
 dlg.innerHTML=`<section class="fields pk-panel pw-change" data-password-issued><h1>${self?'تم تغيير كلمة المرور':'تمت إعادة تعيين كلمة المرور'}</h1><p>ستختفي كلمة المرور الجديدة عند مغادرة الصفحة. احفظها في مدير كلمات المرور.${self?'':' شاركها مع الموظف عبر قناة خاصة وآمنة.'}</p><p>اسم المستخدم: <bdi>${e(result.username)}</bdi></p><label>كلمة المرور الجديدة<input type="password" data-pw-token dir="ltr" autocomplete="off" readonly></label><div class="actions"><button type="button" class="btn" data-pw-reveal>إظهار كلمة المرور</button><button type="button" class="btn" data-pw-copy>نسخ كلمة المرور</button><button type="button" class="btn primary" data-pw-done>${self?'العودة لتسجيل الدخول':'تم'}</button></div><p role="status" data-pw-notice></p></section>`;
 const token=dlg.querySelector('[data-pw-token]'),status=dlg.querySelector('[data-pw-notice]');token.value=result.password;
 const back=screen.querySelector('[data-screen-back]');back.hidden=true;
 const clear=()=>{token.value='';back.hidden=false;if(self)render();};dlg.addEventListener('close',clear,{once:true});
 dlg.querySelector('[data-pw-reveal]').onclick=ev=>{token.type=token.type==='password'?'text':'password';ev.currentTarget.textContent=token.type==='text'?'إخفاء كلمة المرور':'إظهار كلمة المرور';};
 dlg.querySelector('[data-pw-copy]').onclick=async()=>{try{await navigator.clipboard.writeText(token.value);status.textContent='نُسخت كلمة المرور.';}catch{status.textContent='أظهر كلمة المرور وانسخها يدويًا.';}};
 dlg.querySelector('[data-pw-done]').onclick=()=>endWorkspaceScreen();titleScreen();
}

const myAccountButton='<button type="button" class="btn" data-a="account:profile">حسابي</button>';
function accountPhotoMarkup(id){return id?`<img src="/api/profile/photo?v=${e(id)}" alt="" decoding="async">`:`<span>${e(state.actor.name.slice(0,1))}</span>`;}
async function squareProfilePhoto(file){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||!file.size||file.size>8*1024*1024)throw Error('اختر صورة JPG أو PNG أو WebP لا تتجاوز ٨ ميغابايت.');
 const bmp=await createImageBitmap(file).catch(()=>null);if(!bmp)throw Error('تعذّر فتح الصورة.');
 try{
  if(!bmp.width||!bmp.height||bmp.width*bmp.height>32e6)throw Error('أبعاد الصورة أكبر من الحد. اختر صورة أصغر.');
  const canvas=document.createElement('canvas');canvas.width=canvas.height=384;const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)throw Error('تعذّر تجهيز الصورة.');
  const side=Math.min(bmp.width,bmp.height);ctx.fillStyle='#ffffff';ctx.fillRect(0,0,384,384);ctx.drawImage(bmp,(bmp.width-side)/2,(bmp.height-side)/2,side,side,0,0,384,384);
  for(const q of [.84,.68,.5]){const blob=await new Promise(ok=>canvas.toBlob(ok,'image/jpeg',q));if(blob?.type==='image/jpeg'&&blob.size<=96*1024)return blob;}
  throw Error('الصورة أكبر من الحد. اختر صورة أخرى.');
 }finally{bmp.close();}
}
function openProfilePage(){
 if(!state)return;dlg.innerHTML=`<section class="fields pk-panel profile-page"><h1>حسابي</h1><div class="profile-person"><span data-profile-avatar class="profile-avatar" aria-hidden="true">${accountPhotoMarkup(state.accountPhoto)}</span><div><strong>${e(state.actor.name)}</strong><div>${e(roleLabel[state.actor.role])}</div></div></div><form class="fields pk-form" data-profile-form><h2>الصورة الشخصية</h2><p>الصورة تظهر لك فقط في هذا الحساب. ستُقصّ إلى مربع من المنتصف قبل الحفظ.</p><input type="file" name="photo" accept="image/jpeg,image/png,image/webp" hidden><div class="actions"><button class="btn" type="button" data-photo-choose>اختيار صورة</button><button class="btn primary" type="submit" disabled>حفظ الصورة</button><button class="btn" type="button" data-photo-remove ${state.accountPhoto?'':'hidden'}>حذف الصورة</button></div><p role="status" data-profile-status hidden></p></form><section class="fields pk-form"><h2>أمان الحساب</h2><div class="actions"><button class="btn" type="button" data-profile-password>تغيير كلمة المرور</button><button class="btn" type="button" data-profile-keys>مفاتيح المرور</button></div></section></section>`;
 showWorkspaceScreen();const form=dlg.querySelector('[data-profile-form]'),input=form.elements.photo,status=form.querySelector('[data-profile-status]'),avatar=dlg.querySelector('[data-profile-avatar]'),save=form.querySelector('[type=submit]'),remove=form.querySelector('[data-photo-remove]'),choose=form.querySelector('[data-photo-choose]');choose.onclick=()=>input.click();
 let draft=null,local=null,sequence=0;const open=()=>form.isConnected&&!screen.hidden&&!!state;
 const stopPreview=()=>{if(local){URL.revokeObjectURL(local);local=null;}draft=null;};dlg.addEventListener('close',stopPreview,{once:true});
 const child=action=>{if(busy)return;sequence++;stopPreview();input.value='';save.disabled=true;status.hidden=true;avatar.innerHTML=accountPhotoMarkup(state.accountPhoto);openChildScreen(action);};
 dlg.querySelector('[data-profile-password]').onclick=()=>child(()=>passwordScreen());dlg.querySelector('[data-profile-keys]').onclick=()=>child(openPasskeyPage);
 input.onchange=async()=>{
  const seq=++sequence;stopPreview();save.disabled=true;status.hidden=true;avatar.innerHTML=accountPhotoMarkup(state.accountPhoto);const file=input.files?.[0];if(!file)return;
  try{const blob=await squareProfilePhoto(file);if(!open()||seq!==sequence)return;draft=blob;local=URL.createObjectURL(blob);const img=new Image();img.alt='معاينة الصورة الشخصية';img.src=local;avatar.replaceChildren(img);save.disabled=false;pkStateMessage(status,'معاينة قبل الحفظ.',false);}
  catch(err){if(open()&&seq===sequence)pkStateMessage(status,err.message);}
 };
 const submit=async deleting=>{
  if(busy||!open()||!deleting&&!draft)return;busy=true;save.disabled=remove.disabled=choose.disabled=input.disabled=true;const back=screen.querySelector('[data-screen-back]');back.disabled=true;
  try{
   let next;if(deleting){next=await api('/api/profile/remove-photo',{});}else{
    const r=await fetch('/api/profile/photo',{method:'POST',cache:'no-store',headers:{'Content-Type':'image/jpeg','X-CSRF-Token':state.csrf},body:draft});next=await r.json();if(!r.ok)throw Error(next.error||'لم يتم حفظ الصورة.');
   }
   if(open()){state.accountPhoto=next.accountPhoto;stopPreview();input.value='';avatar.innerHTML=accountPhotoMarkup(state.accountPhoto);remove.hidden=!state.accountPhoto;render();pkStateMessage(status,deleting?'حُذفت الصورة الشخصية.':'حُفظت الصورة الشخصية.',false);}
  }catch(err){if(open())pkStateMessage(status,err.message);}
  finally{busy=false;save.disabled=!draft;remove.disabled=choose.disabled=input.disabled=back.disabled=false;}
 };
 form.onsubmit=ev=>{ev.preventDefault();void submit(false);};remove.onclick=()=>void submit(true);
}

function render(){if(requestPage)return;if(!state){root.innerHTML=`<div class="login">${brand()}<div class="headline"><div><div class="eyebrow">مساحة عمل خاصة</div><h1>تسجيل الدخول</h1><p>استخدم بيانات الدخول التي حصلت عليها من مدير النظام.</p></div></div><form id="login" class="fields"><label>اسم المستخدم<input name="user" type="text" autocomplete="username" autocapitalize="none" required></label><label>كلمة المرور<input name="password" type="password" maxlength="128" autocomplete="current-password" required></label>${pkLoginFields()}<p class="error" role="alert" hidden></p><button class="btn primary">تسجيل الدخول</button></form>${pkLoginAlt()}<p class="staff-recovery-note"><strong>نسيت كلمة المرور؟</strong> اطلب إعادة تعيينها من مدير النظام.</p><p>${e(notice)}</p></div>`;return;}
 const detail=orderDetail&&state.actor.role==='management'&&state.orders.find(o=>o.id===orderDetail.id);
 const sourceExpanded=!!root.querySelector('[data-order-source][open]');
 if(!detail)orderDetail=null;
 const titles={materials:'الخامات',aluminum:'ألمنيوم',glass:'زجاج',accessory:'إكسسوارات',wpc:'خامات WPC',hr:'الموظفون',establishment:'مستندات المنشأة',suppliers:'الموردين',supplier:'الموردين',client:'حسابات العملاء'};const t=detail?'الطلبية '+detail.code:titles[subpage]||(tab==='dashboard'?'متابعة اليوم':tabLabels[tab]);let body='';
 if(detail)body=renderOrderDetail(detail,sourceExpanded);
 else {
 if(tab==='dashboard')body=state.actor.role==='management'?opsDashboard():dashboardPanel();
 if(tab==='catalog')body=catalogPage();
 if(tab==='orders')body=customerAccountsLink()+unifiedCustomers();
 if(tab==='requests'&&subpage==='materials')body=materialHub();
 if(tab==='requests'&&subpage!=='materials')body=orderScope()+(!materialAnchor()||subpage==='aluminum'?aluminumNeedsPanel(false):'')+panel(t,((!materialAnchor()||subpage==='aluminum')&&hasAlCatalog()?item('كتالوج خامات الألمنيوم','تصفح الأصناف وابحث بالاسم أو الكود دون فتح طلب.',button(catalogLabel(),'al-browse')):'')+glassDraftPanel()+materialRequestList());
 if(['install','finance','documents','settings'].includes(tab))body=(tab==='install'?orderScope()+redesignInstallSummary():'')+adminPanels();
 if(tab==='purchase')body=(purchaseFromRequest?'':orderScope())+purchasePanel(t);
 if(tab==='receipts')body=panel(t,state.receivable.map(l=>item(l.name,`${types[l.type]} · <bdi>${e(l.code)}</bdi> · الكمية المتبقية ${l.remaining}`,button('تسجيل الاستلام','receive',l.id))).join(''));
 }
 const oldMain=root.querySelector('.desk-main'),oldNav=root.querySelector('.desk-nav');const scrollKey=detail?`${section}:order-detail:${detail.id}`:`${section}:${tab}:${subpage}`;const oldScrolled=oldMain?.dataset.scrollContext===scrollKey?oldMain.scrollTop:0;const oldSwipe=oldNav?.scrollLeft??0;
 const focused=['order-search','po-list-search'].includes(document.activeElement?.id)?document.activeElement.id:null;const caret=focused?document.activeElement.selectionStart:null;
 root.innerHTML=`<div class="desk-shell redesign-shell" data-redesign-view="${detail?'detail':subpage||tab}"><header class="desk-top">${brand()}${previewMark()}<div class="desk-account"><span class="desk-avatar" aria-hidden="true">${accountPhotoMarkup(state.accountPhoto)}</span><div><b>${e(state.actor.name)}</b><small>${roleLabel[state.actor.role]}</small></div><span class="pk-account-button">${myAccountButton}</span><button class="desk-logout btn" type="button" data-a="logout">${icon('logout')}<span>تسجيل الخروج</span></button></div></header><div class="desk-frame"><aside class="desk-sidebar"><div class="redesign-side-brand">${brand()}</div><nav class="desk-nav" aria-label="التنقل في النظام">${navGroupsMarkup()}</nav></aside><main class="webwrap desk-main" tabindex="0" aria-label="${e(t)}" data-scroll-context="${e(scrollKey)}"><div class="desk-context"><div class="desk-crumb">إدارة المصنع <span>/</span> ${e(types[section])}</div><div class="desk-switch" aria-label="الأقسام">${state.actor.sections.map(d=>`<button class="btn" aria-pressed="${d===section}" data-section="${d}">${e(types[d])}</button>`).join('')}</div></div><div class="headline desk-hero${!detail&&tab==='dashboard'?' is-dashboard':''}"><div><div class="eyebrow"><i></i>${detail?'تفاصيل الطلبية والدفعات':tab==='dashboard'?'نظرة عامة على القسم':'مساحة العمل'}</div><h1 tabindex="-1">${detail?`الطلبية <bdi>${e(detail.code)}</bdi>`:e(t)}</h1>${detail?'':`<p>${tab==='dashboard'?'شوف إيه اللي موقف التسليم وافتح الخطوة المطلوبة من نفس الصف.':tab==='catalog'?'النوافذ والأبواب وأقسام منتجات المنشأة.':'تُحدّث البيانات تلقائيًا حسب صلاحيات الحساب.'}</p>`}</div><div class="actions">${detail?'<button type="button" class="btn" data-detail-back>العودة إلى القائمة</button>':entryActions()}</div></div><div role="status" class="webstatus">${e(notice)}</div>${!detail&&tab==='finance'&&subpage==='client'?customerAccountsBack():''}${body}</main></div>${mobileNav()}</div>`;const main=root.querySelector('.desk-main'),nav=root.querySelector('.desk-nav');if(oldScrolled&&main)main.scrollTop=oldScrolled;if(oldSwipe&&nav)nav.scrollLeft=oldSwipe;const poSearch=root.querySelector('#po-list-search');if(poSearch){poSearch.oninput=ev=>{if(ev.isComposing)return;purchaseSearch=poSearch.value;render();};poSearch.oncompositionend=()=>{purchaseSearch=poSearch.value;render();};for(const item of root.querySelectorAll('[data-po-group]'))item.ontoggle=()=>{if(!item.isConnected)return;item.open?openPurchase.add(item.dataset.poGroup):openPurchase.delete(item.dataset.poGroup);};}if(focused){const input=document.getElementById(focused);if(input){input.focus({preventScroll:true});input.setSelectionRange(caret,caret);}}
}
function dialog(title,fields,convert,label='حفظ',revision=state.revision){
 dlg.innerHTML=`<form class="fields"><h2>${e(title)}</h2>${fields}<p class="error" role="alert" hidden></p><div class="actions"><button class="btn primary">${label}</button><button type="button" class="btn" data-close>إلغاء</button></div></form>`;const f=dlg.querySelector('form');f.querySelector('[data-close]').onclick=()=>closeWorkspaceScreen();
 f.onsubmit=async ev=>{ev.preventDefault();if(busy)return;busy=true;const error=f.querySelector('[role=alert]');const btn=f.querySelector('button.primary');btn.disabled=true;try{const next=await api('/api/action',{...convert(Object.fromEntries(new FormData(f))),division:section,revision});state=next;notice='حُفظت العملية وأصبحت متاحة للحسابات المخوّلة.';closeForCommit();}catch(err){error.textContent=err.message;error.hidden=false;}finally{busy=false;btn.disabled=false;}};showWorkspaceScreen();
}
dlg.addEventListener('close',()=>{if(!attemptRefresh())render();});
root.addEventListener('click',ev=>{const v=ev.target.closest('[data-est-view]');if(v)void showEstablishmentFile(v.dataset.estView,v.dataset.estId);});
root.addEventListener('submit',async ev=>{if(ev.target.id!=='login')return;ev.preventDefault();const f=ev.target,b=f.querySelector('button'),alt=root.querySelector('[data-passkey-login]');if(b.disabled||alt?.disabled)return;b.disabled=true;if(alt)alt.disabled=true;try{const data=new FormData(f);await api('/api/login',{user:data.get('user'),password:data.get('password'),remember:f.elements.remember.checked});f.reset();generation++;notice='';await load();}catch(err){const r=f.querySelector('[role=alert]');r.textContent=err.message;r.hidden=false;}finally{b.disabled=false;if(alt)alt.disabled=false;}});
root.addEventListener('click',async ev=>{if(ev.target.closest('[data-passkey-login]')){void loginWithPasskey();return;}const summary=ev.target.closest('[data-customer-summary]');if(summary){const box=summary.parentElement,id=box.dataset.customerGroup;box.open?openCustomerGroups.delete(id):openCustomerGroups.add(id);return;}const d=ev.target.closest('[data-section]'),t=ev.target.closest('[data-tab]'),b=ev.target.closest('[data-a]');if(ev.target.closest('[data-open-menu]')){openMobileMenu();return;}if(ev.target.closest('[data-unfilter-order]')){focusedOrder='';render();return;}if(orderDetail){const detailId=orderDetail.id;const jump=ev.target.closest('[data-order-jump]');if(ev.target.closest('[data-detail-back]')){closeOrderDetail();return;}if(jump){goToTab(jump.dataset.orderJump,{order:detailId,focus:true});root.querySelector('main')?.scrollIntoView({block:'start'});return;}if(ev.target.closest('[data-request-for-order]')){orderDetail=null;requestForm(undefined,detailId);return;}if(ev.target.closest('[data-manual-detail]'))return manualSupplyForm(detailId);}const follow=ev.target.closest('[data-follow-order]');if(follow&&selectedOrder()){goToTab(follow.dataset.followOrder,{order:focusedOrder,focus:true});return;}if(d){if(!state.actor.sections.includes(d.dataset.section))return;purchaseFromRequest=null;openCustomerGroups.clear();customerOrderView='all';orderDetail=null;section=d.dataset.section;tab='dashboard';focusedOrder='';subpage='';search='';filter='';customerSearch='';orderPage=0;finishedView=false;notice='';generation++;loading=false;return load();}if(t){goToTab(t.dataset.tab,{anchor:t.dataset.subpage,focus:true});return;}if(!state||!b)return;const {a,id}=b.dataset;
 if(a==='account:profile'){openProfilePage();return;}
 if(a==='password:reset'){const user=staff?.users?.find(v=>v.id===id);if(user)passwordScreen(user);return;}
 if(a==='logout'){purchaseFromRequest=null;openCustomerGroups.clear();customerOrderView='all';orderDetail=null;purchaseSearch='';openPurchase.clear();try{await api('/api/logout',{});}catch(err){if(err.code!==401){notice='لم يتم تسجيل الخروج. تأكد من الاتصال وحاول مرة أخرى.';return render();}}state=null;{staff=null;integrations=null;catalogGallery=null;section='';tab='dashboard';subpage='';focusedOrder='';generation++;notice='';return render();}}
 if(a.startsWith('ops-'))return opsRoute(a,id);
 if(a==='org-logo-size')return editLogoSize();
 if(a==='catalog-add')return addCatalogSection();
 if(a==='catalog-category-add')return addCatalogSubcategory();
 if(a==='catalog-photo-add')return addCatalogPhotos();
 if(a==='catalog-backup-download'||a==='catalog-backup-verify')return catalogBackupScreen(a==='catalog-backup-verify');
 if(a==='catalog-reload')return loadCatalogGallery();
 if(a==='refresh-app'){if(!busy&&!requestPage)location.reload();return;}
 if(a==='sheet-import')return customerImportDialog();
 if(a==='customer-order'){const c=state.customers.find(v=>v.id===id);if(c&&['management','sales'].includes(state.actor.role))return orderForm(undefined,c);return;}
 if(a==='customer-request'){const c=state.customers.find(v=>v.id===id);if(c&&state.actor.role==='management')return requestForm(c);return;}
 if(a==='material-edit')return manualSupplyForm(id);
 if(a==='customer-edit'||a==='customer-delete'||a==='order-edit'||a==='order-delete'||a==='order-details')return registerAction(a,id);
 if(a==='orders-category'&&tab==='orders'){customerOrderView=id;orderPage=0;filter='';render();root.querySelector('[data-a=orders-category][aria-pressed=true]')?.focus({preventScroll:true});return;}
 if(a==='order-finish'&&state.actor.role==='management'){const o=state.orders.find(v=>v.id===id);if(o&&!o.delivered&&!o.installation?.done)return finishOrderForm(o);return;}
 if(a==='order-page'){orderPage=Math.max(0,Number(id));render();return;}
 if(a==='import-hr')return hrImportDialog();
 if(a==='org-logo')return orgLogoDialog();
 if(a==='hr-details')return hrDetails(id);
 if(a==='hr-employment')return hrEmployment(id);
 if(a==='hr-settlement')return hrSettlement(id);
 if(a==='hr-correct')return hrCorrection(id);
 if(a==='hr-add')return hrRecordForm();
 if(a==='hr-edit')return hrRecordForm(id);
 if(a==='hr-delete')return hrDeleteForm(id);
 if(a==='hr-renew')return renewExpiryScreen(id,true);
 if(a==='document-renew-year')return renewExpiryScreen(id,false);
 if(a==='integration:add'||a==='integration:revoke')return integrationDialog(a,id);
 if(a==='staff:add'||a==='staff:deactivate')return staffDialog(a,id);
 if(a==='admin:document')return establishmentDocForm();
 if(a==='est-doc-edit')return establishmentDocForm(id);
 if(a.startsWith('admin:'))return adminAction(a.slice(6),id);
 if(a==='customer')return customerForm();
 if(a==='order'&&!state.customers.length){notice='أضف عميلاً أولاً من «+ عميل جديد»، ثم أنشئ طلبية له.';return render();}
 if(a==='order')return orderForm();
 if(a==='measure')return dialog('تسجيل المقاسات',field('العرض (مم)','width','number')+field('الارتفاع (مم)','height','number'),x=>({type:'salesMeasurement',order:id,...x}));
 if(a==='appointment')return dialog('موعد مع العميل',field('تاريخ الموعد','date','date',today())+field('الساعة','time','time','09:00'),x=>({type:'salesAppointment',order:id,...x}));
 if(a==='request')return requestForm(undefined,focusedOrder,id);
 if(a==='al-needs-request'){if(aluminumNeedRows().some(o=>o.id===id))return requestForm(undefined,id);return;}
 if(a==='al-needs-all'){goToTab('requests',{focus:true});return;}
 if(a==='glass-photo-inbox')return openGlassPhotoInbox();
 if(a==='glass-draft-new')return openGlassDraft(focusedOrder||'');
 if(a==='glass-draft-open')return openGlassDraft(id);
 if(a==='edit-request'){const request=state.requests.find(r=>r.id===id&&r.editable);if(request)return requestForm(undefined,request.order,request.category,request);return;}
 if(a==='request-lines')return materialRequestDetails(id);
 if(a==='request-linked-po')return openRequestPurchase(id);
 if(a==='request-close-po')return backFromRequestPurchase();
 if(a==='convert')return convertMaterialRequest(id);
 if(a==='po-return'||a==='po-receive')return movementDialog(a,id);
 if(a==='request-pdf')return downloadMaterialRecord(b,state.requests.find(r=>r.id===id));
 if(a==='glass-work-pdf'){
  const g=state.actor.role==='management'?state.groups.find(v=>v.id===id&&v.category==='glass'):undefined;
  return glassInternalPdf(b,g);
 }
 if(a==='po-pdf')return pdfChoice(id);
 if(a==='po-revise')return purchaseRevisionForm(id);
 if(a==='po-history')return purchaseRevisionHistory(id);
 if(a==='po-revision-sent')return confirmPurchaseRevision(id);
 if(a==='po-revision-pdf')return genericRevisionPdf(b,id);
 if(a==='po-xlsx')return downloadPOExcel(b,id);
 if(a==='po-share')return shareSupplierPO(id);
 if(a==='po-internal')return showInternalPO(id);
 if(a==='al-catalog')return catalogDialog();
 if(a==='al-supplier-routing')return editAlSupplierRouting(id);
 if(a==='supplier-materials')return supplierMaterials(id);
 if(a==='al-browse')return browseAlCatalog(id);
 if(a==='return')return dialog('إعادة الطلب إلى الفني',field('سبب الإعادة','reason'),x=>({type:'returnRequest',request:id,...x}));
 if(a==='mark'){const g=state.groups.find(x=>x.id===id);return dialog('تأكيد إرسال طلب الشراء','<p>إثبات أن أمر الشراء أُرسل خارج النظام. لا ينفّذ هذا الإجراء شراءً أو إرسالًا.</p>',()=>({type:'markOrdered',order:g.order,po:g.lead}));}
 if(a==='receive'){const l=state.receivable.find(x=>x.id===id);return dialog('تسجيل الاستلام والنواقص',`<p>${e(l.name)} · الكمية المتبقية ${l.remaining}</p>`+field('الكمية المستلمة في هذه الدفعة','qty','number')+field('بيان النقص في حال الاستلام الجزئي','note').replace(' required',''),x=>({type:'technicianReceipt',order:l.order,po:l.id,...x}),'حفظ الاستلام');}
});
render();load();setInterval(()=>{if(state&&!dlg.open&&!document.hidden)load(true)},2000);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&state&&!dlg.open)void load(true);});

function orderRegisterTable(rows,showCustomer=true){
 const canFollow=state.actor.role!=='technician',manage=state.actor.role==='management';
 const follow=o=>manage?button('تفاصيل الطلبية والدفعات','order-details',o.id)+(!orderFinished(o)&&!o.installation?button(showCustomer?'تعديل العميل':'تعديل الطلبية','order-edit',o.id):'')+(!orderFinished(o)&&o.deletable?button('حذف الطلبية','order-delete',o.id):''):!orderFinished(o)?(o.finalMeasurement?'':button('تسجيل المقاسات','measure',o.id))+button('موعد مع العميل','appointment',o.id):'';
return `<table class="order-table customer-code-register"><thead><tr><th scope="col">كود العميل</th><th>${showCustomer?'العميل والعمل':'نوع العمل'}</th><th>موعد التسليم</th><th>حالة التوريد</th>${canFollow?'<th>المتابعة</th>':''}</tr></thead><tbody>${rows.map(o=>`<tr><td class="customer-code-cell" data-title="كود العميل"><bdi class="code customer-code-value">${e(o.code)}</bdi></td><td data-title="${showCustomer?'العميل والعمل':'نوع العمل'}">${showCustomer?`<strong>${e(o.customer||'غير معروض')}</strong>`:''}${o.kind?`<div class="sub">${e(o.kind)}</div>`:''}${o.finalMeasurement?'<div class="sub">المقاسات النهائية جاهزة</div>':''}${o.source?.review?.length?'<div class="sub">بيانات من الجدول · تحتاج مراجعة</div>':''}${o.visit?`<div class="sub">موعد مع العميل ${e(o.visit.time)}</div>`:''}</td><td data-title="موعد التسليم"><bdi>${e(o.due||'غير مسجل')}</bdi></td><td data-title="حالة التوريد">${orderFinished(o)?orderFinishBadge(o):progress(o)}${manualAccess(o)?button('تعديل حالة الخامات','material-edit',o.id):''}${manage?finishButton(o):''}</td>${canFollow?`<td data-title="المتابعة"><div class="actions">${follow(o)}</div></td>`:''}</tr>`).join('')}</tbody></table>`;
}
function ordersPanel(showMetrics=true){
 const category=state.orders.filter(o=>orderFinished(o)===finishedView);
 const rows=category.filter(o=>[o.customer,o.code,o.kind,o.source?.number,o.source?.notes].some(x=>String(x??'').toLowerCase().includes(search.trim().toLowerCase()))&&(!filter||o.progress.some(p=>p.status.includes(filter))));
 const recent=category.filter(o=>o.progress?.some(p=>p.status.includes('partial'))).length, pageSize=30, page=Math.min(orderPage,Math.max(0,Math.ceil(rows.length/pageSize)-1));
 return `${showMetrics?`<div class="metrics cloud-metrics"><article class="metric webmetric"><span>${finishedView?'طلبات منتهية':'طلبات نشطة'}</span><strong>${category.length}</strong><small>${e(types[section])}</small></article><article class="metric webmetric"><span>طلبيات باستلام جزئي</span><strong>${recent}</strong><small>تتحدّث عند تسجيل الاستلام</small></article><article class="metric webmetric"><span>العرض الحالي</span><strong>${rows.length}</strong><small>حسب البحث والتصفية</small></article></div>`:''}<section class="panel"><header><div><h2>${finishedView?'طلبات منتهية':'سجل الطلبيات'}</h2><p>${finishedView?'تبقى تفاصيل الطلبية والدفعات محفوظة هنا.':'راجع الطلبية وتواريخها وحالة الخامات على مستوى كل فئة.'}</p><div class="order-categories" role="group" aria-label="تصنيف الطلبيات">${[['active','طلبات نشطة'],['finished','طلبات منتهية']].map(([key,label])=>`<button class="btn" type="button" data-a="orders-category" data-id="${key}" aria-pressed="${(key==='finished')===finishedView}">${label}</button>`).join('')}</div></div><div class="filters"><label><span class="sr">بحث الطلبيات</span><input id="order-search" type="search" value="${e(search)}" placeholder="ابحث باسم العميل أو كود العميل"></label><label><span class="sr">الحالة</span><select id="order-filter"><option value="">جميع الحالات</option>${['pending','prepared','ordered','partial','full','none'].map(k=>`<option value="${k}" ${filter===k?'selected':''}>${labels[k]}</option>`).join('')}</select></label></div></header>${rows.length?`${orderRegisterTable(rows.slice(page*pageSize,(page+1)*pageSize))}${rows.length>pageSize?`<footer class="list-pages">${page?button('السابق','order-page',page-1):''}<span>${page*pageSize+1}–${Math.min(rows.length,(page+1)*pageSize)} من ${rows.length}</span>${(page+1)*pageSize<rows.length?button('التالي','order-page',page+1):''}</footer>`:''}`:'<div class="empty">لا توجد طلبيات مطابقة.</div>'}</section>`;
}
root.addEventListener('input',ev=>{if(ev.target.id==='order-search'){search=ev.target.value;orderPage=0;render();}});
root.addEventListener('change',ev=>{if(ev.target.id==='order-filter'){filter=ev.target.value;orderPage=0;render();}});

const currency=x=>x===null?'غير مسجّل':new Intl.NumberFormat('ar-SA',{style:'currency',currency:'SAR',numberingSystem:'latn'}).format(x/100);
const docsTypes={cr:'السجل التجاري',license:'رخصة المنشأة',civil:'الدفاع المدني',environment:'التصريح البيئي',health:'الشهادة الصحية',rent:'الإيجار',iqama:'الإقامة'};
const action=(t,k,id)=>button(t,'admin:'+k,id);
function adminPanels(){if(state.actor.role!=='management')return '';
 if(tab==='install')return panel('جدول التركيبات',state.installations.filter(v=>!focusedOrder||v.order===selectedOrder()?.code).map(o=>item(o.customer,`${e(o.order)} · ${e(o.date)} · ${e(o.time)} · ${e(o.team)} · ${o.done?'تم التركيب':'تركيب مجدول'}`,button('جاهزية الزيارة','ops-visit',state.orders.find(v=>v.code===o.order)?.id??''))).join('')||item('لا توجد تركيبات مجدولة','تُجدول من سجل تنفيذ الطلبية.'))+panel('متابعة التنفيذ',state.orders.filter(o=>!o.delivered&&(!focusedOrder||o.id===focusedOrder)).map(o=>item(o.customer,e(o.code),action('تأكيد المقاسات','measure',o.id)+(o.product==='aluminum'?action('تأكيد التصنيع','produce',o.id):'')+action('جدولة التركيب','schedule',o.id)+action('تأكيد التركيب','install',o.id)+action('تأكيد التسليم','deliver',o.id)+(o.installation?button('جاهزية الزيارة','ops-visit',o.id):'')+(o.installation?.done?button('محضر الاستلام والصيانة','ops-handover',o.id):''))).join('')); 
 if(tab==='finance'){const line=p=>`<div>${e(currency(p.amount))} · ${e(p.date)} · ${e(p.ref)}</div>`;const clients=panel('دفعات العملاء',state.ledgers.client.map(o=>item(o.name,`${e(o.code)} · العقد ${e(currency(o.total))} · المتبقي ${e(currency(o.balance))}${o.payments.map(line).join('')}`,o.total===null?action('تسجيل قيمة العقد','contract',o.id):o.balance>0?action('تسجيل دفعة مستلمة','customerPay',o.id):'')).join(''));const suppliers=panel('مستحقات الموردين',state.ledgers.supplier.map(v=>item(v.supplier,`${e(v.ref)} · التقدير ${e(currency(v.estimate))} · الفاتورة ${e(currency(v.invoice))} · المتبقي ${e(currency(v.balance))}${v.payments.map(line).join('')}`,!v.payments.length?action('تسجيل الفاتورة','invoice',v.id):'')).join(''))+panel('تسجيل مدفوعات الموردين',state.ledgers.supplier.filter(v=>v.balance>0).map(v=>item(v.supplier,`${e(v.ref)} · متبقٍ ${e(currency(v.balance))}`,action('تسجيل سداد تم بالفعل','supplierPay',v.id))).join(''));const expenses=section==='wpc'?panel('مصروفات التركيب',state.ledgers.installExpenses.map(o=>item(o.name,`${e(o.code)} · ${o.entries.length?o.entries.map(p=>`${e(p.note)}: ${e(currency(p.amount))} · ${e(p.ref)}`).join('، '):'لا توجد مصروفات تركيب مسجّلة'}`,action('تسجيل مصروف تركيب','installationExpense',o.id))).join('')):'';return subpage==='supplier'?supplierTabs()+suppliers:subpage==='client'?clients+expenses:clients+suppliers+expenses;}
 if(tab==='documents')return subpage==='hr'?hrPanel():documentExpiryPanel();
 const supplierDirectory=`<div id="supplier-directory" tabindex="-1">${supplierPanel()}</div>`;if(subpage==='suppliers')return supplierTabs()+supplierDirectory+(section==='aluminum'?catalogPanel():'');
 return (state.userAdmin?staffPanel()+integrationPanel():'')+panel('إعدادات المنشأة',item(state.settings.establishment.name,establishmentSummary(),action('تعديل بيانات المنشأة','establishmentSettings')+button('شعار المنشأة','org-logo'))+item('حجم الشعار',logoSizes[currentLogoSize()],button('تغيير حجم الشعار','org-logo-size'))+item('تنبيه المستندات في لوحة المتابعة',`${state.settings.general.expiryDays} يومًا`,action('تعديل مدة التنبيه','generalSettings')))+panel('النسخ الاحتياطي',item('نسخة احتياطية مشفّرة','تصدير وفحص واستعادة معزولة للتجربة، دون استبدال بيانات الخادم.',action('تنزيل نسخة مشفّرة','backupExport')+action('فحص نسخة مشفّرة','backupInspect')+action('اختبار الاستعادة','backupDrill'))+(state.actor.owner?item('نسخة مشفّرة من الكتالوج','تشمل الأقسام والتصنيفات والصور وتُفحص محليًا.',catalogBackupActions()):''))+panel('التحديث',item('إصدار التطبيق',`<bdi>${e(BUILD??'')}</bdi> · يتحقّق التطبيق من التحديثات تلقائيًا عند الاتصال.`,button('إعادة تحميل التطبيق','refresh-app')));
}
const supplierTypes=()=>section==='wpc'?['wpc']:['aluminum','glass','accessory'];
function supplierPanel(){
 const labels={aluminum:'موردو الألمنيوم',glass:'موردو الزجاج',accessory:'موردو الإكسسوارات',wpc:'موردو WPC'};
 const all=state.settings.suppliers??[],legacy=all.filter(v=>!v.category);
 const rows=(key,entries)=>`<section class="supplier-bucket" data-supplier-category="${e(key)}"><h3>${e(labels[key]||'بانتظار التصنيف')} <span>${entries.length}</span></h3>${entries.length?entries.map(v=>{const count=(v.category==='aluminum'?alCatalogVendors():state.supplierCatalogs||[]).find(x=>x.id===v.id)?.products.length;return item(v.name,count?`<span class="catalog-supplier-count">${count} صنفًا في كتالوج المورد</span>`:'',(v.category==='aluminum'?button('عرض الخامات','al-browse',v.id)+button('واتساب ووجهة التوريد','al-supplier-routing',v.id):'')+(state.actor.owner&&['aluminum','glass','accessory','wpc'].includes(v.category)?button('تعديل خامات المورد','supplier-materials',v.id):'')+action(v.category?'تغيير الفئة':'تحديد الفئة','setSupplierCategory',v.id));}).join(''):'<p class="dash-empty">لا يوجد موردون في هذه الفئة.</p>'}</section>`;
 return panel('دليل الموردين حسب الفئة',item('موردو القسم',e(types[section]),action('إضافة مورد','addSupplier'))+`<div class="supplier-grid">${supplierTypes().map(k=>rows(k,all.filter(v=>v.category===k))).join('')}${legacy.length?rows('unclassified',legacy):''}</div>`);
}
function adminAction(k,id){if(state.actor.role!=='management')return;const opt=(...a)=>field(...a).replace(' required','');const org=state.settings?.establishment??{};
 const cash=field('المبلغ (ريال)','amount');const ref=field('المرجع','ref');const pay=cash+field('التاريخ','date','date',today())+choice('وسيلة الدفع','method',[['تحويل بنكي','تحويل بنكي'],['نقدي','نقدي'],['شيك','شيك']])+ref;
 const title={measure:'تأكيد المقاسات النهائية',produce:'تأكيد اكتمال التصنيع',install:'تأكيد التركيب',deliver:'تأكيد التسليم',schedule:'جدولة التركيب',contract:'تسجيل قيمة العقد',installationExpense:'تسجيل مصروف تركيب WPC',customerPay:'تسجيل دفعة عميل مستلمة',reconcileOpening:'مراجعة الرصيد المنقول',invoice:'تسجيل فاتورة مورد',supplierPay:'تسجيل سداد مورد تم بالفعل',document:'إضافة مستند',renew:'تجديد المستند',establishmentSettings:'إعدادات المنشأة',generalSettings:'مدة التنبيه',addSupplier:'إضافة مورد للقسم',setSupplierCategory:'تحديد فئة المورد'}[k];
 if(['backupExport','backupInspect','backupDrill'].includes(k)){backupDialog(k);return;}
 const sets={schedule:field('التاريخ','date','date',today())+field('الوقت','time','time','09:00')+field('فريق التركيب','team'),contract:cash,installationExpense:cash+field('التاريخ','date','date',today())+ref+field('بيان مصروف التركيب','note'),customerPay:pay,reconcileOpening:cash+field('إجمالي المدفوع سابقًا (ريال)','openingPaid','text','0')+'<p>سجّل الإجمالي بعد مراجعة المستندات. هذا ليس إيصالًا جديدًا.</p>',invoice:cash+ref,supplierPay:pay,document:choice('نوع المستند','category',Object.entries(docsTypes))+field('اسم المستند','name')+field('انتهاء الصلاحية','expiry','date'),renew:field('انتهاء الصلاحية','expiry','date'),establishmentSettings:field('اسم المنشأة','name','text',org.name)+opt('رقم السجل التجاري','cr','text',org.cr)+opt('الرقم الضريبي (ضريبة القيمة المضافة)','tax','text',org.tax)+opt('الهاتف','phone','text',org.phone),generalSettings:field('عدد أيام التنبيه','expiryDays','number',state.settings?.general?.expiryDays??30),addSupplier:field('اسم المورد','name')+choice('فئة التوريد','category',[['','اختر الفئة'],...supplierTypes().map(v=>[v,types[v]])]),setSupplierCategory:choice('فئة التوريد','category',[['','اختر الفئة'],...supplierTypes().map(v=>[v,types[v]])])};
 const order=['measure','produce','schedule','install','deliver','contract','customerPay','reconcileOpening','installationExpense'].includes(k)?id:state.ledgers.supplier.find(x=>x.id===id)?.order;
 dialog(title,sets[k]||'<p>سجّل هذا الإجراء بعد التحقق من الطلبية.</p>',x=>({type:k,...x,...(order?{order}:{}),...(['invoice','supplierPay'].includes(k)?{po:id}:k==='renew'?{doc:id}:k==='setSupplierCategory'?{supplierId:id}:{})}));
}
function backupDialog(mode){const inBrowser=location.hostname.endsWith('.workers.dev');const inspect=mode!=='backupExport',drill=mode==='backupDrill';dlg.innerHTML=`<form class="fields"><h2>${drill?'اختبار الاستعادة المعزول':inspect?'فحص نسخة مشفّرة':'تنزيل نسخة مشفّرة'}</h2>${!inspect?'<p>النسخة تشمل أسماء تصنيفات الكتالوج، لكن لا تشمل ملفات الصور وروابطها بالتصنيفات. استخدم «تنزيل نسخة الكتالوج» لنسخ الصور.</p>':''}${inspect?field('ملف اختباري','file','file'):''}${field('عبارة حماية النسخة','password','password')}${drill?field('اكتب اختبار الاستعادة للتأكيد','confirm'):''}<p role="alert" class="error" hidden></p><button class="btn primary">${inspect?'فحص':'تنزيل'}</button><button type="button" data-close class="btn">إلغاء</button></form>`;const f=dlg.querySelector('form');f.querySelector('[data-close]').onclick=()=>closeWorkspaceScreen();f.onsubmit=async ev=>{ev.preventDefault();if(busy)return;busy=true;const err=f.querySelector('[role=alert]');try{const password=f.elements.password.value;if(inspect){const file=f.elements.file.files[0];if(!file||file.size>1000000)throw Error('هذا الملف أكبر من حد فحص العينة.');let b;if(inBrowser){if(drill&&f.elements.confirm.value!=='اختبار الاستعادة')throw Error('أكّد استعادة النسخة في مساحة معزولة');const {inspectBackup,validateBackup}=await import('/backup-client.js');const candidate=await inspectBackup(await file.text(),password);const copy=drill?validateBackup(JSON.parse(JSON.stringify(candidate))):candidate;b={orders:copy.orders.length,documents:copy.docs.length};}else b=await api(drill?'/api/backup/restore-drill':'/api/backup/inspect',{password,backup:await file.text(),...(drill?{confirm:f.elements.confirm.value}: {})});notice=drill?`نجح اختبار الاستعادة في مساحة معزولة: ${b.orders} طلبيات. لم تتغير بيانات الخادم.`:`النسخة سليمة: ${b.orders} طلبيات و${b.documents} مستندات. لم تتغير بيانات الخادم.`;}else{let b,verified;const {inspectBackup}=await import('/backup-client.js');if(inBrowser){const {protectBackup}=await import('/backup-client.js');const {s,revision}=await api('/api/backup/snapshot',{});const backup=await protectBackup(s,password);verified=await inspectBackup(backup,password);b={backup,revision};}else{b=await api('/api/backup/export',{password});verified=await inspectBackup(b.backup,password);}f.reset();showVerifiedBackup(b,verified);return;}closeWorkspaceScreen();}catch(x){err.textContent=x.message;err.hidden=false;}finally{busy=false;}};showWorkspaceScreen();}

const dashDate=d=>`<bdi dir="ltr">${e(d)}</bdi>`;
const dashBlank=t=>`<p class="dash-empty">${e(t)}</p>`;
const dashList=(rows,render,empty)=>rows.length?`<ul class="dash-list">${rows.map(x=>`<li>${render(x)}</li>`).join('')}</ul>`:dashBlank(empty);
function aluminumNeedsPanel(preview){
 if(section!=='aluminum'||state.actor.role!=='management')return '';
 const rows=aluminumNeedRows();
 const body=rows.slice(0,preview?5:rows.length).map(o=>`<li data-al-needed><div class="al-needs-order"><bdi class="code">${e(o.code)}</bdi><strong>${e(o.customer)}</strong><small>موعد التسليم: <bdi class="al-needs-date">${e(o.due||'غير مسجل')}</bdi></small></div>${button('طلب خامات الألمنيوم','al-needs-request',o.id)}</li>`).join('');
 return `<section class="panel al-needs" aria-label="محتاجين طلبيات ألومنيوم"><header><div><h2>محتاجين طلبيات ألومنيوم <span class="al-needs-count">${rows.length}</span></h2><p>طلبيات مفتوحة تحتاج ألمنيوم، ولم يُسجَّل لها طلب ألمنيوم في التطبيق.</p></div>${preview&&rows.length>5?button('عرض القائمة الكاملة','al-needs-all'):''}</header>${rows.length?`<ul class="al-needs-list">${body}</ul>`:'<p class="empty">لا توجد طلبيات مطابقة ضمن البيانات المسجلة.</p>'}</section>`;
}
let opsWindow='week',opsPane='attention';
const opsDateAdd=(day,n)=>{const x=new Date(day+'T00:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10);};
function opsBarrier(o,day,preparing){
 const groups=state.groups.filter(g=>g.order===o.id),lines=groups.flatMap(g=>g.lines.map(l=>({...l,category:g.category}))),ret=lines.find(l=>l.remaining>0&&l.replacements?.some(r=>r.left>0));
 const needAl=aluminumNeedRows().some(x=>x.id===o.id),knownNotAsked=needAl?'aluminum':Object.keys(manualMaterialKinds).find(k=>o.manualSupply?.[k]==='needs'&&!o.progress?.some(p=>p.type===k&&p.status.some(v=>v!=='none')));
 const unknownMaterials=!groups.length&&aluminumWorkflowStatus(o)!=='ready'&&aluminumWorkflowStatus(o)!=='bought'&&!Object.values(o.manualSupply??{}).some(v=>['ordered','purchased','available','fabricated','fitted','ready'].includes(v));
 const materials=ret||lines.some(l=>l.remaining>0)||o.progress?.some(p=>p.status.some(v=>['pending','prepared','ordered','partial'].includes(v)))||knownNotAsked||unknownMaterials;
 if(!o.finalMeasurement)return preparing&&!materials?null:['المقاسات النهائية مش مؤكدة','مراجعة المقاسات','measure',o.id];
 if(ret)return ['مرتجع '+types[ret.category]+' · البديل لم يكتمل','متابعة البديل','replacement',ret.replacements.find(r=>r.left>0).event];
 const gap=lines.find(l=>l.remaining>0), pending=o.progress?.find(p=>p.status.includes('pending'));
 if(gap)return [types[gap.category]+(groups.some(g=>g.ordered&&g.lines.some(l=>l.id===gap.id))?' لم يكتمل استلامه':' له أمر شراء داخلي لم يُرسل بعد'),'فتح أوامر الشراء','purchasing',o.id];
 if(pending)return ['طلب '+types[pending.type]+' ينتظر المراجعة','مراجعة الطلب','requests',o.id];
 if(knownNotAsked&&state.requestOrders?.some(x=>x.id===o.id)&&o.due&&o.due<=opsDateAdd(day,45))return [types[knownNotAsked]+' لم تُطلب','بدء طلب الخامات','request-'+knownNotAsked,o.id];
 if(unknownMaterials)return ['حالة توريد الخامات غير مسجّلة','مراجعة الخامات','requests',o.id];
 if(preparing)return null;
 if(o.installation&&!o.installation.done){
  if(o.installation.date<day)return ['موعد التركيب فات من غير تأكيد','فتح موعد التركيب','install',o.id];
  if(o.installation.date<=opsDateAdd(day,1)&&(!o.ops?.visit||!opsReady(o.ops.visit)))return ['جاهزية زيارة التركيب لم تكتمل','مراجعة الجاهزية','visit',o.id];
  return null;
 }
 if(!o.installation&&o.status==='production')return ['الخامات مستلمة والتصنيع لم يُؤكّد','فتح متابعة التنفيذ','install',o.id];
 if(!o.installation&&o.due&&o.due<=opsDateAdd(day,6)){const balance=state.ledgers?.client.find(l=>l.id===o.id)?.balance;if(o.product==='aluminum'&&balance>0)return ['باقي دفعة قبل جدولة التركيب','فتح الدفعات','order',o.id];return ['لم يُسجّل موعد تركيب','فتح متابعة التنفيذ','install',o.id];}
 return null;
}
const opsPrepLabels={measured:'تم رفع المقاس النهائي',factory:'تم عمل أوردر للمصنع'};
function opsPrepChecks(o){
 const flags=o.ops?.prep??{};
 return `<div class="ops-prep-checks" role="group" aria-label="تأكيدات تجهيز ${e(o.code)}">${Object.entries(opsPrepLabels).map(([k,label])=>`<label><input type="checkbox" data-prep-flag="${k}" data-prep-order="${e(o.id)}" ${flags[k]?'checked':''}><span>${label}</span></label>`).join('')}</div>`;
}
function opsPrepAction(o,day){
 const id=o.id,has=o.ops?.prep?.measured&&o.ops?.prep?.factory;
 if(!has)return null;
 if(!o.finalMeasurement)return ['راجع اعتماد المقاس في سجل الطلبية','تأكيد المقاس','measure',id];
 const fabricated=o.ops?.aluminumFabricated===true, groups=state.groups.filter(g=>g.order===id), active=state.requests??[];
 const material=(kind)=>{
  const title=types[kind], all=groups.filter(g=>g.category===kind), open=all.flatMap(g=>g.lines).filter(l=>l.remaining>0), ret=open.flatMap(l=>l.replacements??[]).find(r=>r.left>0);
  if(ret)return [`بديل مرتجع ${title} لم يكتمل`,'متابعة البديل','replacement',ret.event];
  if(open.length)return [`${title}: متابعة أمر الشراء أو الاستلام`,'فتح أوامر الشراء','purchasing',id];
  const status=o.progress?.find(p=>p.type===kind)?.status??[];
  if(status.includes('pending')||active.some(r=>r.order===id&&r.category===kind&&r.status==='returned'))return [`${title}: طلب خامات يحتاج متابعة`,'مراجعة الطلب','requests',id];
  if(all.length||status.some(v=>v!=='none'))return null;
  const manual=o.manualSupply?.[kind];
  if(manual==='ordered')return [`${title}: متابعة طلب مسجّل خارج النظام`,'عرض الطلبية','order',id];
  if(manual==='needs'||kind==='aluminum'&&aluminumWorkflowStatus(o)==='needs')return state.requestOrders?.some(v=>v.id===id)?[`${title} لم يُطلب`,'بدء طلب '+title,'request-'+kind,id]:[`${title} مسجّل كمطلوب. الطلبية لا تقبل طلب خامات جديد في مرحلتها الحالية.`,'راجع الطلبية','order',id];
  if(fabricated&&kind==='glass'&&!manual)return ['حالة الزجاج غير مسجّلة','راجع حالة الزجاج','order',id];
  return null;
 };
 const todo=(fabricated?['glass','accessory']:['aluminum','glass','accessory']).map(material).filter(Boolean);
 if(fabricated){
  const balance=state.ledgers?.client.find(l=>l.id===id)?.balance;
  if(typeof balance==='number'&&balance>0)todo.push(['باقي سداد على العميل','فتح الدفعات','order',id]);
  else if(balance==null)todo.push(['الرصيد غير معروف','راجع حساب الطلبية','order',id]);
 }
 if(!todo.length&&!fabricated){const possible=opsBarrier(o,day,true);if(possible&&!possible[2].startsWith('request-'))todo.push(possible);}
 return todo;
}
let opsPrepReviewOpen=true,opsPrepDoneOpen=false,opsPrepUndatedOpen=false;
function opsPrepPanel(open,day,limit){
 const rows=open.filter(o=>!o.due||o.due<=limit).map(o=>({o,steps:opsPrepAction(o,day)}));
 const scheduled=rows.filter(x=>x.o.due),undated=rows.filter(x=>!x.o.due),ready=scheduled.filter(x=>x.steps?.length),review=scheduled.filter(x=>!x.steps),done=scheduled.filter(x=>x.steps&&!x.steps.length);
 const step=(b)=>`<li><span>${e(b[0])}</span>${button(b[1],'ops-dash-'+b[2],b[3])}</li>`;
 const card=({o,steps})=>`<article class="ops-prep-row" data-prep-row="${e(o.id)}"><div class="ops-prep-identity"><span class="ops-customer-code"><bdi>${e(o.code)}</bdi><span><bdi>${e(o.customer??'')}</bdi></span></span><span class="ops-prep-due">${o.due?'موعد التسليم: '+dashDate(o.due):'موعد التسليم غير مسجّل'}${o.ops?.aluminumFabricated?' · تم تصنيع الألمنيوم':''}</span></div>${opsPrepChecks(o)}${steps?.length?`<ul class="ops-prep-actions">${steps.map(step).join('')}</ul>`:steps?'<p class="ops-prep-state">لا توجد خطوة خامات أو سداد مسجّلة.</p>':'<p class="ops-prep-state">التأكيدان لسه مش مكتملين.</p>'}</article>`;
 const fold=(key,label,list,isOpen)=>list.length?`<details class="ops-prep-fold" data-prep-fold="${key}" ${isOpen?'open':''}><summary>${label} <span>${list.length}</span></summary>${list.map(card).join('')}</details>`:'';
 return {count:ready.length,html:panel('تجهيز الخامات · ٤٥ يوم',`<p class="ops-block-note">علّم على المربعين لكل طلبية علشان تظهر في الأولوية. ده ما يغيّرش حالة الطلبية ولا ينشئ طلب خامات.</p><div class="ops-prep-content"><h3>أولوية التجهيز <span>${ready.length}</span></h3>${ready.length?ready.map(card).join(''):'<p class="ops-empty">لا توجد طلبيات مؤكدة لها خطوة تجهيز حاليًا.</p>'}${fold('review','في انتظار استكمال التأكيدات',review,opsPrepReviewOpen)}${fold('undated','طلبيات بدون موعد تسليم',undated,opsPrepUndatedOpen)}${fold('done','مؤكدة ولا يوجد إجراء ظاهر',done,opsPrepDoneOpen)}</div>`)};
}
root.addEventListener('toggle',ev=>{const k=ev.target.dataset?.prepFold;if(k==='review')opsPrepReviewOpen=ev.target.open;if(k==='done')opsPrepDoneOpen=ev.target.open;if(k==='undated')opsPrepUndatedOpen=ev.target.open;},true);
root.addEventListener('change',async ev=>{
 const el=ev.target;if(!el.matches('input[data-prep-flag]'))return;
 const {prepOrder:order,prepFlag:flag}=el.dataset,value=el.checked;
 if(busy||state?.actor.role!=='management'||section!=='aluminum'||!Object.hasOwn(opsPrepLabels,flag)){el.checked=!value;return;}
 busy=true;for(const box of root.querySelectorAll('input[data-prep-flag]'))box.disabled=true;
 const main=root.querySelector('.desk-main'),scroll=main?.scrollTop??0;
 try{state=await api('/api/action',{type:'opsPrepConfirm',division:section,revision:state.revision,order,flag,value});notice='تم حفظ تأكيد تجهيز الطلبية.';}
 catch(err){notice=err.code===409?'الطلبية اتحدثت. راجع آخر حالة قبل التأكيد من جديد.':err.message;if(err.code===409){busy=false;await load();busy=true;}}
 finally{busy=false;render();const panel=root.querySelector('.desk-main');if(panel)panel.scrollTop=scroll;[...root.querySelectorAll('input[data-prep-flag]')].find(x=>x.dataset.prepOrder===order&&x.dataset.prepFlag===flag)?.focus({preventScroll:true});}
});

function opsDashboard(){
 const d=state.dashboard,day=d.day,last=opsDateAdd(day,6),prep=opsWindow==='prep',limit=prep?opsDateAdd(day,45):opsWindow==='today'?day:last;
 const open=state.orders.filter(o=>!orderFinished(o)), ranked=list=>list.sort((a,b)=>(a.due||'9999').localeCompare(b.due||'9999')||a.code.localeCompare(b.code,undefined,{numeric:true}));
 const rankedDue=ranked(open.filter(o=>o.due&&o.due>=day&&o.due<=last)),items=ranked(open.filter(o=>o.due&&o.due<=limit||!prep&&o.installation?.date===day)).map(o=>({o,b:opsBarrier(o,day,prep)})).filter(x=>x.b);
 const prepView=prep&&section==='aluminum'?opsPrepPanel(ranked([...open]),day,limit):null;
 const todayScheduled=open.filter(o=>o.installation?.date===day&&!o.installation.done).sort((a,b)=>a.installation.time.localeCompare(b.installation.time));
 const appointments=todayScheduled.filter(o=>o.ops?.visit?.customer==='yes');
 const metric=(key,label,count,glyph)=>`<button type="button" class="ops-metric" data-a="ops-dash-pane" data-id="${key}" aria-pressed="${opsPane===key}">${navMark(glyph)}<span><b>${count}</b>${label}</span></button>`;
 const view=(key,label)=>`<button type="button" class="btn" data-a="ops-dash-view" data-id="${key}" aria-pressed="${opsWindow===key}">${label}</button>`;
 const jump=(action,id,label)=>button(label,'ops-dash-'+action,id);
 const row=(o,b,withCustomer=false)=>`<div class="ops-task ${o.due&&o.due<=day?'is-urgent':''}" data-ops-task="${e(o.id)}">${withCustomer?`<span class="ops-customer-code"><bdi>${e(o.code)}</bdi>${o.customer?.trim()?`<span><bdi>${e(o.customer)}</bdi></span>`:''}</span>`:`<bdi>${e(o.code)}</bdi>`}<strong>${e(b[0])}</strong><span class="ops-due">${o.due===day?'تسليم اليوم':o.due&&o.due<day?'متأخر · '+e(o.due):o.due?dashDate(o.due):'الموعد غير مسجّل'}</span>${jump(b[2],b[3],b[1])}</div>`;
 const appts=list=>list.length?`<ul class="ops-agenda">${list.map(o=>`<li><time><bdi>${e(o.installation.time)}</bdi></time><strong><bdi>${e(o.code)}</bdi> · ${e(o.installation.team)}</strong>${jump('visit',o.id,'عرض الجاهزية')}</li>`).join('')}</ul>`:'<p class="ops-empty">لا توجد تركيبات أكّدها العميل اليوم.</p>';
 let focus=opsPane==='deliveries'?panel('تسليمات الـ٧ أيام القادمة',rankedDue.map(o=>row(o,['تسليم مسجّل خلال ٧ أيام','عرض الطلبية','order',o.id])).join('')||'<p class="ops-empty">لا توجد تسليمات في هذه الفترة.</p>'):opsPane==='installations'?panel('تركيبات اليوم المؤكدة',appts(appointments)):prepView?prepView.html:panel(prep?'تجهيز الخامات · ٤٥ يوم':'محتاج تدخل',`<p class="ops-block-note">${prep?'طلب الخامات بعد تأكيد المقاسات. لو المقاسات ناقصة، ابدأ بمراجعتها.':'سبب واضح وخطوة واحدة لكل طلبية.'}</p>${items.length?`<div class="ops-task ops-task-head${prep?'':' ops-customer-head'}"><span>${prep?'الطلبية':'الكود واسم العميل'}</span><span>سبب التعطيل</span><span>موعد التسليم</span><span>الخطوة المطلوبة</span></div>${items.map(({o,b})=>row(o,b,!prep)).join('')}`:'<p class="ops-empty">لا توجد طلبيات محتاجة إجراء في هذه الفترة.</p>'}`);
 const agenda=panel('تركيبات اليوم',`<p class="ops-block-note">المواعيد التي أكّدها العميل.</p>${appts(appointments)}${todayScheduled.length>appointments.length?item(`${todayScheduled.length-appointments.length} بدون تأكيد العميل`,'الموعد مجدول داخليًا، راجع جاهزية الزيارة.',button('فتح جدول التركيب','ops-dash-install','')):''}`);
 const supply=panel('ملخص التوريد',`<details class="ops-summary"><summary>طلبات الموردين والاستلام والنواقص</summary><div class="ops-mini">${d.materials.map(m=>`<div><strong>${e(types[m.type])}</strong><p>${m.pending} للمراجعة · ${m.ordered} لدى المورد · ${m.partial} استلام جزئي</p></div>`).join('')}</div>${button('فتح الخامات','ops-dash-supply','')}${d.shortages?.length?`<p class="ops-block-note">${d.shortages.length} بند بكميات لم تُستلم.</p>`:''}</details>`);
 const finance=d.finance?panel('ملخص الحسابات',`<details class="ops-summary"><summary>أرصدة العملاء ومستحقات الموردين · للإدارة</summary><div class="ops-mini"><div><strong>أرصدة العملاء</strong><p>${e(currency(d.finance.customers.balance))}</p></div><div><strong>مستحقات الموردين</strong><p>${e(currency(d.finance.suppliers.balance))}</p></div></div>${button('فتح حسابات العملاء','ops-dash-finance','')}</details>`):'';
 const reminders=d.documents?.length?`<details class="panel ops-reminders"><summary>المستندات التي تحتاج متابعة (${d.documents.length})</summary>${dashList(d.documents,x=>`${e(x.name)}<small>${e(docsTypes[x.type])} · ${dashDate(x.expiry)}</small>`,'')}</details>`:'';
 return `<div class="ops-dashboard"><div class="ops-dash-views" aria-label="فترة المتابعة">${view('today','اليوم')}${view('week','٧ أيام')}${view('prep','تجهيز الخامات · ٤٥ يوم')}</div><div class="ops-metrics">${metric('attention',prepView?'أولوية التجهيز':'محتاج تدخل',prepView?.count??items.length,'dashboard')}${metric('deliveries','تسليم خلال ٧ أيام',rankedDue.length,'materials')}${metric('installations','تركيب مؤكد اليوم',appointments.length,'install')}</div><div class="ops-dash-split">${focus}${opsPane==='installations'?'':agenda}</div><div class="ops-dash-secondary">${supply}${finance}</div>${reminders}<details class="panel ops-reminders"><summary>سجل الطلبيات</summary>${ordersPanel(false)}</details></div>`;
}

const opsReady=x=>!!x&&x.customer==='yes'&&x.site==='yes'&&x.load==='yes';
const opsNames={opening:'رقم الفتحة',width:'العرض (مم)',height:'الارتفاع (مم)',color:'اللون',glass:'الزجاج',hardware:'الإكسسوارات الخاصة'};
const opsVisitName={customer:'العميل أكّد الموعد',site:'الموقع جاهز للدخول',load:'الزجاج والإكسسوارات والخامات المطلوبة اتحمّلت'};
const opsVisitState={pending:'لم يُراجع',yes:'تم التأكيد',no:'غير جاهز'};
const opsServiceState={open:'مفتوح',scheduled:'مجدول',closed:'تم الإغلاق'};
const opsOptional=(title,name,type='text',val='')=>optionField(title,name,type,val);
function opsChoice(title,name,pairs,current){return `<label>${e(title)}<select name="${name}" required>${Object.entries(pairs).map(([k,v])=>`<option value="${k}"${k===current?' selected':''}>${e(v)}</option>`).join('')}</select></label>`;}
function opsSimple(title,body){dlg.innerHTML=`<section class="fields ops-page"><h2>${e(title)}</h2>${body}<button class="btn" type="button" data-ops-back>رجوع</button></section>`;dlg.querySelector('[data-ops-back]').onclick=()=>closeWorkspaceScreen();showWorkspaceScreen();}
const opsOrderHead=o=>`<p class="ops-ident">الطلبية <bdi>${e(o.code)}</bdi></p>`;
function opsOrderSummary(o){
 const x=o.ops??{},w=x.workshop,approved=w?.versions.at(-1),active=!orderFinished(o),canHandover=o.installation?.done,caseCount=x.service?.length??0;
 const workshop=w?`<div class="ops-order-piece"><h3>نسخة التصنيع</h3><p>${approved?`النسخة ${approved.version} معتمدة`:o.finalMeasurement?'لا توجد نسخة معتمدة بعد':'اعتمد المقاسات النهائية أولًا'}${w.draft?' · توجد مسودة للمراجعة':''}</p><div class="actions">${button('سجل نسخ التصنيع','ops-workshop',o.id)}${active&&o.finalMeasurement?button(w.draft?'تعديل المسودة':'إعداد مسودة','ops-workshop-edit',o.id):''}</div></div>`:'';
 const visits=o.installation||x.postponed?.length?`<div class="ops-order-piece"><h3>جاهزية التركيب</h3><p>${o.installation?.done?'تم التركيب':o.installation?(opsReady(x.visit)?'تم تأكيد جاهزية الزيارة':'الزيارة لم تكتمل مراجعتها'):'موعد سابق مؤجل'}</p>${button('عرض جاهزية الزيارة','ops-visit',o.id)}</div>`:'';
 const service=canHandover||o.delivered?`<div class="ops-order-piece"><h3>محضر الاستلام والصيانة</h3><p>${x.handover?`محضر مسجّل · <bdi>${e(x.handover.signed)}</bdi>`:'لا يوجد محضر مسجّل'} · ${caseCount} بلاغ صيانة</p>${button('عرض المحضر والصيانة','ops-handover',o.id)}</div>`:'';
 return workshop||visits||service?`<section class="ops-order-summary" aria-label="متابعة التنفيذ بعد اعتماد الطلبية">${workshop}${visits}${service}</section>`:'';
}
function opsTable(rows){const entries=Object.entries(opsNames);return `<table class="ops-workshop-table" dir="ltr"><thead><tr>${entries.map(([,t])=>`<th scope="col" dir="rtl">${t}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${entries.map(([k,t])=>`<td data-ops-label="${t}" dir="rtl"><bdi>${e(r[k])}</bdi></td>`).join('')}</tr>`).join('')}</tbody></table>`;}
function opsWorkshopEdit(o){
 const w=o.ops.workshop,initial=w.draft?.rows??w.versions.at(-1)?.rows??[{}],fields=Object.entries(opsNames);
 const row=(r,i)=>`<fieldset data-ops-row class="ops-editor-row"><legend>فتحة ${i+1}</legend><div class="ops-fields-grid">${fields.map(([k,t])=>field(t,k,k==='width'||k==='height'?'number':'text',r[k]??'')).join('')}</div><button class="btn" type="button" data-ops-remove>حذف الفتحة من المسودة</button></fieldset>`;
 const recorded=w.candidates;const existingColor=typeof recorded?.color==='string'&&recorded.color.trim(),existingSize=recorded?.fromLead;
 const use=existingColor||existingSize?`<aside class="ops-tip">${existingColor?`اللون المسجّل في الطلبية: <bdi>${e(recorded.color)}</bdi>. `:''}${existingSize?`المقاس الأولي من المبيعات: <bdi>${e(existingSize.width)} × ${e(existingSize.height)}</bdi> مم. استخدمه بس لو يخص أول فتحة واتراجع نهائيًا. `:''}<button class="btn" type="button" data-ops-use>نقل القيم المسجّلة لأول فتحة</button></aside>`:'';
 dialog('مسودة نسخة التصنيع',opsOrderHead(o)+'<p>اكتب العرض ثم الارتفاع بالملّيمتر لكل فتحة بعد المراجعة. لو مفيش زجاج أو إكسسوار خاص اكتب «بدون». دي مسودة، مش أمر تنفيذ.</p>'+use+`<div data-ops-rows>${initial.map(row).join('')}</div><button class="btn" type="button" data-ops-add>+ إضافة فتحة</button>`,()=>{
  const rows=[...dlg.querySelectorAll('[data-ops-row]')].map(el=>Object.fromEntries(fields.map(([k])=>[k,/^(width|height)$/.test(k)?Number(el.querySelector(`[name=${k}]`).value):el.querySelector(`[name=${k}]`).value])));
  return {type:'opsWorkshopDraft',order:o.id,rows};
 },'حفظ المسودة للمراجعة');
 const list=dlg.querySelector('[data-ops-rows]');const renumber=()=>[...list.children].forEach((r,i)=>{r.querySelector('legend').textContent='فتحة '+(i+1);r.querySelector('[data-ops-remove]').disabled=list.children.length===1;});renumber();
 dlg.querySelector('[data-ops-add]').onclick=()=>{if(list.children.length<30){list.insertAdjacentHTML('beforeend',row({},list.children.length));renumber();list.lastElementChild.querySelector('input').focus();}};
 list.onclick=ev=>{const r=ev.target.closest('[data-ops-remove]');if(r&&list.children.length>1){r.closest('[data-ops-row]').remove();renumber();list.querySelector('input').focus();}};
 const useBtn=dlg.querySelector('[data-ops-use]');if(useBtn)useBtn.onclick=()=>{const one=list.firstElementChild;for(const [k,v] of Object.entries({...existingSize,...(existingColor?{color:recorded.color}:{})})){const input=one.querySelector(`[name=${k}]`);if(input&&!input.value)input.value=v;}};
}
function opsWorkshop(o){
 const w=o.ops.workshop,last=w.versions.at(-1),draft=w.draft,canEdit=!orderFinished(o)&&o.finalMeasurement,canApprove=canEdit&&!o.installation&&o.status!=='ready';
 const changes=(prev,next)=>{
  if(!prev)return '<p>أول نسخة: راجع كل الفتحات قبل الاعتماد.</p>';
  const keyed=new Map(prev.rows.map(r=>[r.opening,r]));const edits=next.rows.flatMap(r=>{const old=keyed.get(r.opening);keyed.delete(r.opening);if(!old)return [`فتحة ${e(r.opening)}: جديدة`];return Object.entries(opsNames).slice(1).filter(([k])=>old[k]!==r[k]).map(([k,label])=>`فتحة ${e(r.opening)} · ${e(label)}: السابق <bdi>${e(old[k])}</bdi>؛ الجديد <bdi>${e(r[k])}</bdi>`);});for(const k of keyed.keys())edits.push(`فتحة ${e(k)}: حُذفت`);return edits.length?`<ul class="ops-changes">${edits.map(x=>`<li>${x}</li>`).join('')}</ul>`:'<p>لا توجد تغييرات عن النسخة المعتمدة.</p>';
 };
 opsSimple('نسخ التصنيع المعتمدة',opsOrderHead(o)+(last?`<div class="ops-tip">النسخة السارية: <strong>${last.version}</strong> · <bdi>${e(last.approved)}</bdi> · ${e(last.by)}</div>`:'<p>لا توجد نسخة معتمدة بعد.</p>')+(draft?`<div class="ops-status-card"><h3>مسودة للمراجعة · لا تستخدم للتصنيع</h3>${changes(last,draft)}${opsTable(draft.rows)}${canEdit?`<div class="actions">${canApprove?'<button class="btn primary" type="button" data-ops-do="approve">مراجعة واعتماد المسودة</button>':'<p>الطلبية وصلت للتصنيع أو الجدولة، راجعها قبل اعتماد نسخة معدلة.</p>'}<button class="btn" type="button" data-ops-do="edit">تعديل المسودة</button></div>`:''}</div>`:canEdit?'<button class="btn primary" type="button" data-ops-do="edit">إعداد مسودة</button>':'')+(last?`<div class="ops-status-card"><h3>سجل النسخ</h3>${[...w.versions].reverse().map(r=>`<div class="ops-history-row"><strong>النسخة ${r.version} · ${r.version===last.version?'معتمدة':'ملغاة · لا تستخدم'}</strong><bdi>${e(r.approved)}</bdi><button class="btn" type="button" data-ops-do="print" data-version="${r.version}">عرض نسخة الطباعة</button></div>`).join('')}</div>`:''));
 dlg.querySelector('.ops-page').onclick=ev=>{const b=ev.target.closest('[data-ops-do]');if(!b)return;if(b.dataset.opsDo==='edit')return opsWorkshopEdit(o);if(b.dataset.opsDo==='approve')return dialog('اعتماد نسخة التصنيع',opsOrderHead(o)+`<p>بعد الاعتماد تصبح هذه النسخة هي السارية، وتُعلّم النسخة السابقة كملغاة. استبدل أي نسخة قديمة مطبوعة في الورشة.</p>${opsTable(draft.rows)}`,()=>({type:'opsWorkshopApprove',order:o.id,draft:draft.id}),'اعتماد النسخة');if(b.dataset.opsDo==='print')opsWorkshopPrint(o,Number(b.dataset.version));};
}
function opsWorkshopPrint(o,v){const w=o.ops.workshop,r=w.versions.find(x=>x.version===v);if(!r)return;const current=r.version===w.versions.at(-1).version;
 opsSimple('نسخة الطباعة',`<article class="ops-print"><h2>أمر تصنيع داخلي · النسخة ${r.version}</h2>${opsOrderHead(o)}<p>اعتماد <bdi>${e(r.approved)}</bdi> · ${e(r.by)}</p><p class="${current?'ops-valid':'ops-invalid'}">${current?'معتمدة وقت الطباعة · راجع رقم النسخة السارية في النظام قبل التنفيذ':'نسخة ملغاة · ممنوع استخدامها للتصنيع'}</p>${opsTable(r.rows)}</article><button class="btn primary" data-ops-print type="button">طباعة نسخة التصنيع</button>`);
 opsPrintButton();
}
function opsPrintButton(){dlg.querySelector('[data-ops-print]').onclick=()=>{const copy=dlg.querySelector('.ops-print').cloneNode(true);copy.id='ops-print-output';document.body.append(copy);document.body.classList.add('ops-printing');try{window.print();}finally{copy.remove();document.body.classList.remove('ops-printing');}};}
function opsReplacementMarkup(l){
 return (l.replacements??[]).map(r=>`<div class="ops-replacement" data-ops-return="${e(r.event)}"><strong>متابعة بديل المرتجع</strong><p>${e(r.reason)} · مرتجع <bdi>${e(r.date)}</bdi> · المتبقي من البديل <bdi>${e(r.left)}</bdi></p>${r.record?`<p>المسؤول: ${e(r.record.owner)} · وعد المورد: ${r.record.promised?dashDate(r.record.promised):'لم يؤكد'}${r.record.next?' · المتابعة '+dashDate(r.record.next):''}</p>${r.receivedOn?`<p>${r.left?'آخر دفعة بديل':'وصل البديل بالكامل'}: ${dashDate(r.receivedOn)} · الكمية المستلمة <bdi>${e(r.received)}</bdi></p>`:''}`:'<p>لم تُسجل متابعة للبديل.</p>'}<div class="actions">${r.left>0&&l.remaining===0?'<span>تم استلام كامل أمر الشراء. لم يُربط الاستلام بهذا المرتجع، فراجع المتابعة قبل إغلاقها.</span>':''}${r.left>0&&l.remaining>0?button(r.record?'تحديث متابعة البديل':'بدء متابعة البديل','ops-replace-follow',r.event)+(r.record?button('تسجيل وصول البديل','ops-replace-receive',r.event):''):''}</div></div>`).join('');
}
function opsReplacementForm(id,receive){
 const g=state.groups.find(g=>g.lines.some(l=>l.replacements?.some(r=>r.event===id))),l=g?.lines.find(l=>l.replacements.some(r=>r.event===id)),r=l?.replacements.find(r=>r.event===id);if(!r)return;
 const extra=`<p>الطلبية <bdi>${e(g.code)}</bdi> · ${e(l.name)} · ${e(g.supplier)}</p><p>سبب المرتجع: ${e(r.reason)} · المتبقي من البديل <bdi>${e(r.left)}</bdi>.</p>`;
 if(receive)return dialog('تسجيل وصول البديل',extra+'<p>سجّل الكمية اللي وصلت فعليًا. ده استلام على نفس بند أمر الشراء، وما ينشئش أمر جديد.</p>'+field('الكمية اللي وصلت','qty'),x=>({type:'opsReplaceReceive',order:g.order,po:l.id,returnId:id,qty:x.qty}),'تسجيل الاستلام');
 const f=r.record??{};return dialog('متابعة بديل المرتجع',extra+field('مين بيتابع البديل','owner','text',f.owner)+opsOptional('وعد المورد بالاستلام · اتركه فاضي إذا لم يؤكد','promised','date',f.promised)+opsOptional('موعد المتابعة القادمة','next','date',f.next)+opsOptional('ملاحظة المورد','note','text',f.note),x=>({type:'opsReplaceFollow',order:g.order,po:l.id,returnId:id,...x}),'حفظ المتابعة');
}
function opsVisit(o){
 const visit=o.ops?.visit,slot=o.installation,past=o.ops?.postponed??[];
 const summary=slot?`<div class="ops-status-card"><h3>موعد الزيارة</h3><p><bdi>${e(slot.date)} · ${e(slot.time)}</bdi> · ${e(slot.team)}</p>${slot.done?'<p>تم التركيب.</p>':`<div class="ops-check-list">${Object.entries(opsVisitName).map(([k,v])=>`<div><strong>${v}</strong><span data-check="${visit?.[k]??'pending'}">${opsVisitState[visit?.[k]??'pending']}</span></div>`).join('')}</div>${visit?.note?`<p>${e(visit.note)}</p>`:''}<div class="actions"><button class="btn primary" data-ops-go="check" type="button">تحديث جاهزية الزيارة</button><button class="btn" data-ops-go="postpone" type="button">تسجيل تأجيل الزيارة</button></div>`}</div>`:'<p>لا يوجد موعد تركيب نشط.</p>';
 opsSimple('جاهزية زيارة التركيب',opsOrderHead(o)+summary+(past.length?`<div class="ops-status-card"><h3>الزيارات المؤجلة</h3>${[...past].reverse().map(x=>`<p><bdi>${e(x.slot.date)} · ${e(x.slot.time)}</bdi> · ${e(x.reason)} · مسؤول المتابعة: ${e(x.owner)}</p>`).join('')}</div>`:''));
 dlg.querySelector('.ops-page').onclick=ev=>{const b=ev.target.closest('[data-ops-go]');if(!b)return;if(b.dataset.opsGo==='check')return dialog('تأكيد جاهزية زيارة التركيب',opsOrderHead(o)+Object.entries(opsVisitName).map(([k,n])=>opsChoice(n,k,opsVisitState,visit?.[k]??'pending')).join('')+opsOptional('ملاحظة للفريق','note','text',visit?.note),x=>({type:'opsVisitCheck',order:o.id,...x}),'حفظ جاهزية الزيارة');return dialog('تأجيل زيارة التركيب',opsOrderHead(o)+'<p>يتشال الموعد من الجدول ويتحفظ في سجل التأجيل. تسجيل التأجيل ما يبعتش رسالة وما يغيّرش الخامات أو الدفعات.</p>'+field('سبب التأجيل','reason')+field('مسؤول المتابعة','owner'),x=>({type:'opsVisitPostpone',order:o.id,...x}),'تأكيد تأجيل الزيارة');};
}
function opsHandover(o){
 const x=o.ops??{},h=x.handover, cases=x.service??[];
 const canService=o.delivered||h;
 opsSimple('محضر الاستلام والصيانة',opsOrderHead(o)+`<div class="ops-status-card"><h3>محضر الاستلام</h3>${h?`<p>تاريخ المحضر الموقّع: <bdi>${e(h.signed)}</bdi> · مرجع: <bdi>${e(h.ref)}</bdi> · المستلم: ${e(h.recipient)}</p>${h.note?`<p>${e(h.note)}</p>`:''}${o.product==='aluminum'?`<p class="ops-tip">بداية الضمان حسب العقد: <bdi>${e(h.signed)}</bdi>. التغطية أو الرسوم تحتاج مراجعة العقد.</p>`:''}<button type="button" class="btn" data-ops-go="print">عرض محضر الطباعة</button>`:`<p>المحضر الموقّع غير مسجّل.</p>${o.installation?.done?'<button type="button" class="btn primary" data-ops-go="handover">تسجيل محضر الاستلام</button>':''}`}</div><div class="ops-status-card"><h3>بلاغات الصيانة</h3>${canService?'<button type="button" class="btn primary" data-ops-go="service">+ فتح بلاغ صيانة</button>':'<p>الصيانة متاحة بعد التسليم أو تسجيل المحضر.</p>'}${[...cases].reverse().map(r=>{const last=r.history.at(-1);return `<div class="ops-service"><strong>${e(r.note)}</strong><p>المسؤول: ${e(r.owner)} · ${opsServiceState[last.status]}${last.next?' · '+dashDate(last.next):''}</p><details><summary>سجل البلاغ</summary>${r.history.map(h=>`<p><bdi>${e(h.date)}</bdi> · ${opsServiceState[h.status]}${h.next?' · الموعد '+dashDate(h.next):''}${h.note?' · '+e(h.note):''}</p>`).join('')}</details><button class="btn" type="button" data-ops-go="service-update" data-service="${e(r.id)}">تحديث حالة الصيانة</button></div>`;}).join('')}</div>`);
 dlg.querySelector('.ops-page').onclick=ev=>{const b=ev.target.closest('[data-ops-go]');if(!b)return;const kind=b.dataset.opsGo;
  if(kind==='handover')return dialog('تسجيل محضر استلام موقّع',opsOrderHead(o)+'<p>سجّل البيانات من المحضر بعد توقيعه. هذا السجل مش توقيع إلكتروني ولا يبدّل حالة التسليم.</p>'+field('تاريخ توقيع المحضر','signed','date')+field('مرجع المحضر','ref')+field('اسم المستلم','recipient')+opsOptional('ملاحظات المحضر','note'),z=>({type:'opsHandover',order:o.id,...z}),'حفظ المحضر');
  if(kind==='service')return dialog('فتح بلاغ صيانة',opsOrderHead(o)+'<p>البلاغ مستقل عن مراحل التصنيع والتسليم.</p>'+field('وصف البلاغ','note')+field('مسؤول الصيانة','owner'),z=>({type:'opsServiceOpen',order:o.id,...z}),'فتح بلاغ الصيانة');
  if(kind==='service-update'){
   const r=cases.find(v=>v.id===b.dataset.service);if(!r)return;const last=r.history.at(-1),list=last.status==='closed'?{open:'إعادة فتح'}:opsServiceState;
   return dialog('تحديث حالة الصيانة',opsOrderHead(o)+opsChoice('الحالة','status',list,last.status)+opsOptional('الموعد عند اختيار مجدول','date','date',last.next)+opsOptional('ملاحظة الإجراء (إلزامية عند الإغلاق أو إعادة الفتح)','note'),z=>({type:'opsServiceUpdate',order:o.id,service:r.id,...z}),'حفظ حالة الصيانة');
  }
  if(kind==='print'&&h){opsSimple('محضر الاستلام',`<article class="ops-print"><h2>محضر الاستلام · نسخة من بيانات السجل</h2>${opsOrderHead(o)}<p>تاريخ المحضر الموقّع <bdi>${e(h.signed)}</bdi></p><p>مرجع المحضر: <bdi>${e(h.ref)}</bdi> · المستلم: ${e(h.recipient)}</p><p>${e(h.note)}</p><p>هذه النسخة لا تحمل توقيعًا إلكترونيًا. المرجع هو المحضر الموقّع الأصلي.</p></article><button class="btn primary" type="button" data-ops-print>طباعة المحضر</button>`);opsPrintButton();}
 };
}
function opsRoute(a,id){
 if(state.actor.role!=='management')return;
 if(a==='ops-dash-view'&&['today','week','prep'].includes(id)){opsWindow=id;opsPane='attention';render();return root.querySelector('.ops-dash-views [aria-pressed=true]')?.focus({preventScroll:true});}
 if(a==='ops-dash-pane'&&['attention','deliveries','installations'].includes(id)){opsPane=id;render();return root.querySelector('.ops-metrics [aria-pressed=true]')?.focus({preventScroll:true});}
 if(a==='ops-dash-measure')return adminAction('measure',id);
 if(a==='ops-dash-order')return registerAction('order-details',id);
 if(a==='ops-dash-install')return goToTab('install',{order:id,focus:true});
 if(a==='ops-dash-replacement'){const g=state.groups.find(g=>g.lines.some(l=>l.replacements?.some(r=>r.event===id)));if(!g)return;openPurchase.add(g.id);goToTab('purchase',{order:g.order,focus:true});const r=[...root.querySelectorAll('[data-ops-return]')].find(row=>row.dataset.opsReturn===id);r?.scrollIntoView({block:'nearest'});r?.querySelector('button')?.focus({preventScroll:true});return;}
 if(a==='ops-dash-purchasing')return goToTab('purchase',{order:id,focus:true});
 if(a==='ops-dash-requests')return goToTab('requests',{order:id,focus:true});
 if(a==='ops-dash-finance')return goToTab('finance',{anchor:'client',focus:true});
 if(a==='ops-dash-supply')return goToTab('requests',{anchor:'materials',focus:true});
 if(a.startsWith('ops-dash-request-')){const kind=a.slice('ops-dash-request-'.length);if(state.orders.some(o=>o.id===id&&o.finalMeasurement))return requestForm(undefined,id,kind);return;}
 if(a==='ops-replace-follow'||a==='ops-replace-receive')return opsReplacementForm(id,a==='ops-replace-receive');
 const o=state.orders.find(r=>r.id===id);if(!o)return;
 if(a==='ops-workshop'&&o.ops?.workshop)return opsWorkshop(o);
 if(a==='ops-workshop-edit'&&o.ops?.workshop&&o.finalMeasurement&&!orderFinished(o))return opsWorkshopEdit(o);
 if(a==='ops-visit'||a==='ops-dash-visit')return opsVisit(o);
 if(a==='ops-handover')return opsHandover(o);
}

function dashboardPanel(){
 const d=state.dashboard, dateRange=`${dashDate(d.week.from)} إلى ${dashDate(d.week.until)}`;
 const metric=(label,value,hint,tone='',glyph='orders')=>`<article class="dash-tile ${tone}"><div class="dash-tile-top"><span>${e(label)}</span><i>${icon(glyph)}</i></div><strong><bdi>${e(value)}</bdi></strong><small>${e(hint)}</small></article>`;
 const alert=(id,title,rows,render,empty)=>`<section class="dash-alert" data-alert="${id}"><h3>${e(title)} <span>${rows.length}</span></h3>${dashList(rows,render,empty)}</section>`;
 const installments=d.installations?(() => {
  const teams=rows=>dashList(rows,o=>`<bdi>${e(o.order)}</bdi> · ${e(o.customer)}<small>${dashDate(o.date)} · ${dashDate(o.time)} · ${e(o.team)}${o.done?' · تم التركيب':''}</small>`,'لا توجد تركيبات في هذه الفترة.');
  return panel('التركيبات والفرق',`<div class="dash-split"><div><h3>اليوم</h3>${teams(d.installations.filter(o=>o.date===d.day))}</div><div><h3>هذا الأسبوع</h3>${teams(d.installations)}</div></div>`);
 })():'';
 const alerts=(d.near||d.shortages||d.documents)?panel('تحتاج إلى متابعة',`<div class="dash-alerts">${d.near?alert('near','تسليم قريب وتوريد غير مكتمل',d.near,o=>`<bdi>${e(o.code)}</bdi> · ${dashDate(o.due)}<small>${o.types.map(t=>e(types[t])).join('، ')}</small>`,'لا توجد تنبيهات للأيام السبعة القادمة.'):''}${d.shortages?alert('shortages','كميات لم تُستلم',d.shortages,l=>`<bdi>${e(l.code)}</bdi> · ${e(l.name)}<small>${e(types[l.type])} · المتبقي ${l.remaining}</small>`,'لا توجد كميات معلّقة ضمن صلاحياتك.'):''}${d.documents?alert('documents','المستندات والإقامات',d.documents,x=>`${e(x.name)}<small>${e(docsTypes[x.type])} · ${x.expiry<d.day?'منتهٍ منذ':'ينتهي في'} ${dashDate(x.expiry)}</small>`,'لا توجد مستندات منتهية أو قريبة الانتهاء.'):''}</div>`):'';
 const materialGlyph={aluminum:'▤',glass:'◇',accessory:'⚙',wpc:'▥'};
 const divisionLink=state.actor.sections.find(d=>d!==section);
 const materials=`<section class="panel dash-supply-panel" aria-label="توريد ${e(types[section])}"><header class="dash-supply-head"><div><h2>${section==='wpc'?'توريد أبواب WPC':'توريد الألمنيوم والزجاج والإكسسوارات'}</h2><p>${section==='wpc'?'أرقام توريد تخص قسم أبواب WPC فقط.':'أرقام مستقلة لكل فئة من الطلبيات النشطة.'}</p></div>${divisionLink?`<button type="button" class="btn dash-other-division" data-section="${e(divisionLink)}">لوحة ${e(types[divisionLink])}</button>`:''}</header><div class="dash-material-grid dash-supply-grid" data-supply-division="${e(section)}">${d.materials.map(m=>`<article class="dash-category dash-supply-category" data-category="${e(m.type)}"><h3><span aria-hidden="true">${materialGlyph[m.type]}</span><strong>${e(types[m.type])}</strong></h3><div class="dash-material-figures"><span class="dash-chip pending"><b>${m.pending}</b>قيد المراجعة</span><span class="dash-chip ordered"><b>${m.ordered}</b>طُلب من المورد</span><span class="dash-chip partial"><b>${m.partial}</b>استلام جزئي</span></div></article>`).join('')}</div></section>`;
 const finance=d.finance?panel('المتابعة المالية · الإدارة فقط',`<div class="dash-tiles dash-finance">${metric('أرصدة العملاء المتبقية',currency(d.finance.customers.balance),`${d.finance.customers.count} طلبيات برصيد متبقٍ`,'','finance')}${metric('مستحقات الموردين',currency(d.finance.suppliers.balance),`${d.finance.suppliers.count} أوامر شراء بفواتير غير مسددة بالكامل`,'','purchase')}</div>`):'';
 const stats=d.summary?`<section class="dash-tiles dash-trio" aria-label="ملخص الطلبيات">${metric('طلبيات نشطة',d.summary.active,'لم تُسلَّم بعد')}${metric('التسليمات هذا الأسبوع',d.summary.deliveries,'من اليوم إلى السبت','','install')}${metric('طلبيات متأخرة',d.summary.late,'تجاوزت موعد التسليم','late','late')}</section>`:'';
 return `<div class="dashboard workspace-dashboard"><div class="dash-intro"><h2>ملخص القسم</h2><p class="dash-period">${icon('install')} ${dashDate(d.day)} <span>·</span> ${dateRange}</p></div>${materials}${aluminumNeedsPanel(true)}${stats}<div class="dash-board"><div class="dash-work">${ordersPanel(false)}${finance}</div><div class="dash-rail">${alerts}${installments}</div></div></div>`;
}

const staffRoles={technician:'فني',sales:'مبيعات',divisionAdmin:'مدير قسم'};
function staffPanel(){
 const body=staff===null?'<p class="dash-empty staff-pad">جارٍ تحميل الحسابات…</p>':staff.error?`<p class="staff-pad" role="alert">${e(staff.error)}</p>`:staff.users.length?staff.users.map(u=>item(u.name,`<bdi>${e(u.username)}</bdi> · ${e(staffRoles[u.role])} · ${e(types[u.division])} · ${u.active?'نشط':'موقوف'}`,u.active?button('إعادة تعيين كلمة المرور','password:reset',u.id)+button('إيقاف الحساب','staff:deactivate',u.id):'')).join(''):'<p class="staff-pad">لا توجد حسابات موظفين مضافة.</p>';
 return panel('إدارة المستخدمين',`<div class="staff-pad"><p>ينفرد مدير النظام بإضافة الحسابات. صلاحيات مدير القسم لا تشمل إدارة المستخدمين أو إعدادات المنشأة أو النسخ الاحتياطي.</p>${button('إضافة مستخدم','staff:add')}</div>${body}`);
}
async function loadStaff(){
 const g=generation;
 try{const x=await api('/api/users');if(g===generation)staff=x;}catch(err){if(g===generation)staff={error:err.message};}
 if(g===generation&&state?.userAdmin&&tab==='settings'&&!dlg.open)render();
}
function staffDialog(kind,id){
 if(!state.userAdmin)return;
 const add=kind==='staff:add',user=staff?.users?.find(x=>x.id===id);if(!add&&!user)return;
 const body=add?field('الاسم الظاهر','name')+field('اسم المستخدم بالإنجليزية','username')+choice('الدور','role',Object.entries(staffRoles))+choice('القسم','division',Object.entries(types).filter(([k])=>k==='aluminum'||k==='wpc')):`<p>سيُوقَف حساب ${e(user.name)} فورًا وتُنهى جلساته. ستظل أعماله السابقة مسجّلة.</p>`;
 dlg.innerHTML=`<form class="fields" autocomplete="off"><h2>${add?'إضافة مستخدم':'إيقاف الحساب'}</h2>${body}<p role="alert" class="error" hidden></p><div class="actions"><button class="btn primary">${add?'إنشاء الحساب':'تأكيد الإيقاف'}</button><button type="button" data-close class="btn">إلغاء</button></div></form>`;
 const f=dlg.querySelector('form'),err=f.querySelector('[role=alert]');f.querySelector('[data-close]').onclick=()=>closeWorkspaceScreen();
 f.onsubmit=async ev=>{ev.preventDefault();if(busy)return;busy=true;const submit=f.querySelector('.primary');submit.disabled=true;
  try{const x=await api(add?'/api/users/create':'/api/users/deactivate',add?Object.fromEntries(new FormData(f)):{id});
   if(add){
    dlg.innerHTML=`<section class="fields"><h2>تم إنشاء الحساب</h2><p>كلمة المرور تُعرض الآن فقط. احفظها في وسيلة آمنة وسلّمها للموظف عبر قناة خاصة، وليس عبر مجموعة أو بريد غير مصرح به.</p><p>اسم المستخدم: <bdi>${e(x.user.username)}</bdi></p><label>كلمة المرور <input readonly dir="ltr" autocomplete="off" class="staff-issued" aria-label="كلمة المرور التي تم إنشاؤها"></label><div class="actions"><button data-copy class="btn">نسخ كلمة المرور</button><button data-done class="btn primary">تم</button></div><p role="status" class="staff-copy-status"></p></section>`;
    dlg.querySelector('.staff-issued,.hr-details,.order-details,#hr-data-file,#sheet-data-file').value=x.password;
    titleScreen();dlg.querySelector('[data-done]').onclick=()=>closeWorkspaceScreen();
    dlg.querySelector('[data-copy]').onclick=async()=>{const msg=dlg.querySelector('.staff-copy-status');try{await navigator.clipboard.writeText(dlg.querySelector('.staff-issued,.hr-details,.order-details,#hr-data-file,#sheet-data-file').value);if(msg)msg.textContent='نُسخت كلمة المرور.';}catch{if(msg)msg.textContent='اختر كلمة المرور وانسخها يدويًا.';}};
   }else{notice='أُوقف الحساب وأُغلقت جلساته.';closeWorkspaceScreen();}
   await loadStaff();
  }catch(ex){err.textContent=ex.message;err.hidden=false;}finally{busy=false;submit.disabled=false;}
 };showWorkspaceScreen();
}

const apiScopeLabels={technician:'حالة التوريد والعدادات',sales:'الطلبيات والتوريد والعدادات'};
const apiPathNames={orders:'الطلبيات',statuses:'الحالات',dashboard:'الملخص'};
function integrationPanel(){
 const body=integrations===null?'<p class="staff-pad">جارٍ تحميل مفاتيح الربط…</p>':integrations.error?`<p class="staff-pad" role="alert">${e(integrations.error)}</p>`:integrations.keys.length?integrations.keys.map(k=>item(k.label,`${e(types[k.division])} · ${e(apiScopeLabels[k.scope])} · ${k.active?'نشط':'ملغى'}`,k.active?button('إلغاء المفتاح','integration:revoke',k.id):'')).join(''):'<p class="staff-pad">لا توجد مفاتيح ربط.</p>';
 const audit=integrations?.audit?.length?`<details class="staff-pad"><summary>آخر استخدامات API</summary><ul>${integrations.audit.map(a=>`<li>${e(a.label)} · ${e(apiPathNames[a.resource])} · ${a.result==='ok'?'مسموح':'مرفوض'} · <bdi>${e(a.at)}</bdi></li>`).join('')}</ul></details>`:'';
 return panel('ربط الأنظمة والذكاء الاصطناعي',`<div class="staff-pad"><p>واجهة قراءة فقط، بمفتاح مستقل لكل نظام. لا تُرسل أي بيانات إلى خدمة خارجية تلقائيًا.</p>${button('إنشاء مفتاح API','integration:add')} <a href="/api-docs">دليل API</a></div>${body}${audit}`);
}
async function loadIntegrations(){
 const g=generation;try{const x=await api('/api/integrations');if(g===generation)integrations=x;}catch(err){if(g===generation)integrations={error:err.message};}
 if(g===generation&&state?.userAdmin&&tab==='settings'&&!dlg.open)render();
}
function integrationDialog(kind,id){
 if(!state.userAdmin)return;
 const add=kind==='integration:add',key=integrations?.keys?.find(x=>x.id===id);if(!add&&!key)return;
 const body=add?field('اسم الربط','label')+choice('الصلاحية','scope',Object.entries(apiScopeLabels))+choice('القسم','division',Object.entries(types).filter(([k])=>k==='aluminum'||k==='wpc')):`<p>سيُرفض استخدام مفتاح ${e(key.label)} بعد الإلغاء مباشرة. لا يتأثر تطبيق المصنع أو حسابات الموظفين.</p>`;
 dlg.innerHTML=`<form class="fields" autocomplete="off"><h2>${add?'إنشاء مفتاح API':'إلغاء مفتاح API'}</h2>${body}<p role="alert" class="error" hidden></p><div class="actions"><button class="btn primary">${add?'إنشاء المفتاح':'تأكيد الإلغاء'}</button><button type="button" data-close class="btn">إلغاء</button></div></form>`;
 const f=dlg.querySelector('form'),err=f.querySelector('[role=alert]');f.querySelector('[data-close]').onclick=()=>closeWorkspaceScreen();
 f.onsubmit=async ev=>{ev.preventDefault();if(busy)return;busy=true;const submit=f.querySelector('.primary');submit.disabled=true;
  try{const x=await api(add?'/api/integrations/create':'/api/integrations/revoke',add?Object.fromEntries(new FormData(f)):{id});
   if(add){dlg.innerHTML=`<section class="fields"><h2>تم إنشاء المفتاح</h2><p>يُعرض مرة واحدة. احفظه في مخزن أسرار النظام المصرّح له. لا تضعه في الشات أو في كود ظاهر للزوار.</p><label>مفتاح API <input readonly dir="ltr" autocomplete="off" class="staff-issued" aria-label="مفتاح API الذي تم إنشاؤه"></label><div class="actions"><button data-copy class="btn">نسخ المفتاح</button><button data-done class="btn primary">تم</button></div><p role="status" class="staff-copy-status"></p></section>`;dlg.querySelector('.staff-issued,.hr-details,.order-details,#hr-data-file,#sheet-data-file').value=x.secret;titleScreen();dlg.querySelector('[data-done]').onclick=()=>closeWorkspaceScreen();dlg.querySelector('[data-copy]').onclick=async()=>{const msg=dlg.querySelector('.staff-copy-status');try{await navigator.clipboard.writeText(dlg.querySelector('.staff-issued').value);if(msg)msg.textContent='نُسخ المفتاح.';}catch{if(msg)msg.textContent='اختر المفتاح وانسخه يدويًا.';}};
   }else{notice='أُلغي مفتاح الربط.';closeWorkspaceScreen();}await loadIntegrations();
  }catch(ex){err.textContent=ex.message;err.hidden=false;}finally{busy=false;submit.disabled=false;}
 };showWorkspaceScreen();
}

function renewalExpiry(expiry, term, mode) {
 if(typeof expiry!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(expiry))return null;
 const date=new Date(expiry+'T00:00:00Z');
 if(!Number.isFinite(+date)||date.toISOString().slice(0,10)!==expiry)return null;
 if(mode==='iqama'){
  if(!['3','6','12'].includes(term))return null;
  date.setUTCDate(date.getUTCDate()+30*Number(term));
 }else if(mode==='establishment'&&term==='year'){
  const y=date.getUTCFullYear()+1,m=date.getUTCMonth(),d=date.getUTCDate();
  if(y>9999)return null;
  date.setUTCDate(1);date.setUTCFullYear(y,m+1,0);const last=date.getUTCDate();
  date.setUTCFullYear(y,m,Math.min(last,d));
 }else return null;
 const result=date.toISOString().slice(0,10);
 return /^\d{4}-\d{2}-\d{2}$/.test(result)&&result>expiry?result:null;
}

const annualEstablishmentDoc=d=>['cr','license','civil','environment','health'].includes(d.type);
const EXPIRY_WARNING_DAYS=30;
const expiryDate=value=>{
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
 const date=new Date(value+'T00:00:00Z');return Number.isFinite(+date)&&date.toISOString().slice(0,10)===value?date:null;
};
const expiryLegend=(area,review=false)=>`<div class="staff-pad hr-expiry-key" aria-label="دليل ألوان انتهاء ${e(area)}"><span data-hr-key="expired">منتهي</span><span data-hr-key="urgent">من اليوم إلى ${EXPIRY_WARNING_DAYS} يومًا</span><span data-hr-key="ok">أكثر من ${EXPIRY_WARNING_DAYS} يومًا</span></div>${review?'<p class="staff-pad hr-expiry-review-note">التاريخ غير المؤكد يظهر بدون لون انتهاء إلى أن تتم مراجعته.</p>':''}`;
const expiryBadge=d=>`<div class="hr-expiry-status"><span class="hr-days ${e(d.style)}">${e(d.remaining)}</span>${d.style==='urgent'?`<span class="hr-expiry-warning"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 4.5 2.5 18a1.7 1.7 0 0 0 1.5 2.5h16a1.7 1.7 0 0 0 1.5-2.5L13.7 4.5a2 2 0 0 0-3.4 0ZM12 9v4m0 3.5v.1"/></svg>تنبيه: قرب الانتهاء</span>`:''}</div>`;
const DOC_FILE_MAX=8*1024*1024;
const DOC_FILE_CHUNK=512*1024;
const DOC_FILE_QUOTA=80*1024*1024;
const DOC_MEDIA={'application/pdf':'pdf','image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
function validDocumentNumber(s){return typeof s==='string'&&s.trim()===s&&s.length<=80&&!/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(s);}
function validDocAttachment(f){return f&&typeof f==='object'&&!Array.isArray(f)&&Object.keys(f).every(k=>['id','mime','size'].includes(k))&&typeof f.id==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(f.id)&&Object.hasOwn(DOC_MEDIA,f.mime)&&Number.isInteger(f.size)&&f.size>=12&&f.size<=DOC_FILE_MAX;}

function normalizeDocText(s){return String(s).normalize('NFKC').replace(/[٠-٩۰-۹]/gu,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)<1776?1632:1776))).replace(/\p{M}|ـ|[\u200e\u200f\u202a-\u202e\u2066-\u2069]/gu,'').replace(/[أإآ]/gu,'ا').replace(/ى/gu,'ي').replace(/\u00a0/gu,' ');}
function docDateCandidate(raw){
 const m=raw.match(/^(\d{1,4})[\/.\-](\d{1,2})[\/.\-](\d{1,4})$/u);if(!m)return '';
 let [a,b,c]=m.slice(1);if(a.length!==4){if(c.length!==4||Number(a)<=12)return '';[a,c]=[c,a];}
 if(+a<1900||+a>2200)return '';
 const out=[a,b.padStart(2,'0'),c.padStart(2,'0')].join('-'),date=new Date(out+'T00:00:00Z');return Number.isFinite(+date)&&date.toISOString().slice(0,10)===out?out:'';
}
function docSuggestions(text,iqama){
 text=normalizeDocText(text.slice(0,150000));
 const labels={number:iqama?/(?:رقم\s*(?:الاقامة|الهوية\s+المقيمة)|iqama\s*(?:no\.?|number)|resident\s*id(?:\s*(?:no\.?|number))?)/iu:/(?:رقم\s*(?:المستند|السجل\s*التجاري|الترخيص|الرخصة|الشهادة|الوثيقة|التصريح)|(?:document|commercial\s+registration|cr|licen[cs]e|permit|certificate)\s*(?:no\.?|number))/iu,expiry:/(?:تاريخ\s*(?:انتهاء(?:\s*(?:الصلاحية|الاقامة|المستند|الترخيص|الرخصة))?|نهاية\s*الصلاحية)|انتهاء\s*الصلاحية|صالح\s*(?:حتي|الي)|expir(?:y|ation)(?:\s+date)?|valid\s+until|date\s+of\s+expiry)(?:\s*\(?ميلادي\)?)?/iu};
 const rows=text.split(/\r?\n/u).map(t=>t.trim());
 const picks={number:new Set(),expiry:new Set()};
 const numberExpr=iqama?/^\d{10}(?=\s|$)/u:/^(?=[A-Z0-9\/-]{3,40}(?:\s|$))(?=[A-Z0-9\/-]*\d)[A-Z0-9\/-]{3,40}(?=\s|$)/iu;
 for(const [i,row] of rows.entries()){
  for(const [key,label] of Object.entries(labels)){
   const matches=[...row.matchAll(new RegExp(label.source, label.flags+'g'))];
   for(const [j,m] of matches.entries()){
   const end=matches[j+1]?.index??row.length;
   const after=row.slice(m.index+m[0].length,end).replace(/^\s*[:：–-]?\s*/u,''),v=after||rows[i+1]||'';
   if(key==='expiry'){
    if(/هجري|hijri/iu.test(row.slice(m.index,end)||v))continue;
    const d=v.match(/^\d{1,4}[\/.\-]\d{1,2}[\/.\-]\d{1,4}(?=\s|$)/u)?.[0];const suggestion=d&&docDateCandidate(d);if(suggestion)picks.expiry.add(suggestion);
   }else{
    const number=v.match(numberExpr)?.[0];if(number&&!/^\d{4}[\/-]\d{1,2}[\/-]\d{1,2}$/u.test(number)&&!/^\d{1,2}[\/-]\d{1,2}[\/-]\d{4}$/u.test(number))picks.number.add(number);
   }
   }
  }
 }
 return Object.fromEntries(Object.entries(picks).filter(([,v])=>v.size===1).map(([k,v])=>[k,[...v][0]]));
}

const establishmentDocFileUrl=(kind,id)=>'/api/establishment-documents/file?'+new URLSearchParams({kind,doc:id});
function establishmentFileActions(kind,r){
 if(!r?.attachment)return '';
 const url=establishmentDocFileUrl(kind,r.id),name=kind==='iqama'?'الإقامة':'المستند';
 return `<button class="btn" type="button" data-est-view="${e(kind)}" data-est-id="${e(r.id)}">عرض ملف ${name}</button><a class="btn" data-est-download href="${e(url)}" download="document.${e(DOC_MEDIA[r.attachment.mime])}">تحميل ملف ${name}</a>`;
}
function attachEstablishmentFileActions(panel){
 panel?.querySelectorAll('[data-est-view]:not([data-est-ready])').forEach(b=>{b.dataset.estReady='yes';b.onclick=()=>screen.hidden?void showEstablishmentFile(b.dataset.estView,b.dataset.estId):openChildScreen(()=>showEstablishmentFile(b.dataset.estView,b.dataset.estId));});
}
async function establishmentPdf(bytes){
 const core=await import('/supplier-pdf.mjs');core.GlobalWorkerOptions.workerSrc='/supplier-pdf-worker.mjs';
 const job=core.getDocument({data:new Uint8Array(bytes),isEvalSupported:false,useWasm:false,useSystemFonts:true,stopAtErrors:true,disableAutoFetch:true,disableStream:true,maxImageSize:36000000});
 try{const pdf=await job.promise;if(pdf.numPages<1||pdf.numPages>100)throw Error('الحد الأقصى للعرض 100 صفحة.');return {job,pdf};}catch(err){await job.destroy().catch(()=>{});throw err;}
}
async function establishmentPdfPage(pdf,index,canvas,limit=1400){
 const page=await pdf.getPage(index);const natural=page.getViewport({scale:1}),scale=Math.min(2,limit/Math.max(natural.width,natural.height));
 if(!Number.isFinite(scale)||scale<=0)throw Error('أبعاد الصفحة غير صالحة.');
 const viewport=page.getViewport({scale});canvas.width=Math.round(viewport.width);canvas.height=Math.round(viewport.height);
 await page.render({canvasContext:canvas.getContext('2d',{alpha:false}),viewport,annotationMode:0}).promise;page.cleanup();
}
async function showEstablishmentFile(kind,id){
 if(!state.userAdmin)return;
 const record=(kind==='iqama'?state.hr:state.documents)?.find(d=>d.id===id),f=record?.attachment;if(!f)return;
 const url=establishmentDocFileUrl(kind,id),number=kind==='iqama'?record.iqama:record.number;
 dlg.innerHTML=`<section class="fields establishment-file-view"><h2>${kind==='iqama'?'عرض ملف الإقامة':'عرض ملف المستند'}</h2><p><strong>${e(record.name)}</strong>${number?` · الرقم <bdi>${e(number)}</bdi>`:''}${record.expiry&&!(kind==='iqama'&&hrDateFlag(record))?` · انتهاء الصلاحية <bdi>${e(record.expiry)}</bdi>`:''}</p><div class="actions"><a class="btn" data-est-download href="${e(url)}" download="document.${e(DOC_MEDIA[f.mime])}">تحميل الملف</a><button type="button" class="btn" data-close>رجوع</button></div><p class="sub" role="status">جارٍ فتح الملف…</p><div class="actions" data-doc-page-nav hidden><button class="btn" type="button" data-doc-prev>السابقة</button><span data-doc-page></span><button class="btn" type="button" data-doc-next>التالية</button></div><div data-doc-view-img></div></section>`;
 const view=dlg.firstElementChild,content=view.querySelector('[data-doc-view-img]'),status=view.querySelector('[role=status]');
 showWorkspaceScreen();
 const controller=new AbortController();let pdfJob=null,blobUrl='';
 const cleanup=()=>{controller.abort();if(pdfJob)void pdfJob.destroy().catch(()=>{});if(blobUrl)URL.revokeObjectURL(blobUrl);};
 view.querySelector('[data-close]').onclick=()=>closeWorkspaceScreen();dlg.addEventListener('close',cleanup,{once:true});new MutationObserver(function(_,obs){if(!view.isConnected){cleanup();obs.disconnect();dlg.removeEventListener('close',cleanup);}}).observe(dlg,{childList:true});
 try{
  const res=await fetch(url,{cache:'no-store',signal:controller.signal});if(!res.ok||res.headers.get('content-type')!==f.mime)throw Error();
  const body=await res.arrayBuffer();if(!view.isConnected)return;
  if(f.mime==='application/pdf'){
   const {job,pdf}=await establishmentPdf(body);pdfJob=job;if(!view.isConnected){cleanup();return;}
   const canvas=document.createElement('canvas');canvas.setAttribute('role','img');content.append(canvas);
   const prev=view.querySelector('[data-doc-prev]'),next=view.querySelector('[data-doc-next]'),span=view.querySelector('[data-doc-page]');
   let current=1;
   async function page(i){prev.disabled=true;next.disabled=true;status.textContent='جارٍ عرض الصفحة…';try{await establishmentPdfPage(pdf,i,canvas);if(!view.isConnected)return;current=i;status.textContent='';canvas.setAttribute('aria-label',`صفحة ${i} من ${pdf.numPages}`);span.textContent=`صفحة ${i} من ${pdf.numPages}`;}catch{status.textContent='تعذّر عرض الصفحة. يمكنك تحميل الملف الأصلي.';}finally{prev.disabled=current<=1;next.disabled=current>=pdf.numPages;}}
   prev.onclick=()=>void page(current-1);next.onclick=()=>void page(current+1);view.querySelector('[data-doc-page-nav]').hidden=pdf.numPages<=1;await page(1);
  }else{
   blobUrl=URL.createObjectURL(new Blob([body],{type:f.mime}));const image=document.createElement('img');image.alt=kind==='iqama'?'صورة الإقامة':'صورة المستند';image.src=blobUrl;await image.decode();if(view.isConnected){content.append(image);status.textContent='';}
  }
 }catch{if(view.isConnected)status.textContent='تعذّر عرض الملف داخل الصفحة. يمكنك تحميل الملف الأصلي أو إعادة فتح السجل.';}
}
function establishmentDocForm(id){
 if(!state.userAdmin)return;
 const rec=id?state.documents.find(d=>d.id===id):null;if(id&&!rec)return;
 const fields=formSelect('نوع المستند','category',Object.entries(docsTypes),rec?.type??'cr')+field('اسم المستند','name','text',rec?.name)+`<label>رقم المستند <input name="number" maxlength="80" dir="auto" value="${e(rec?.number??'')}"></label>`+field('تاريخ انتهاء الصلاحية (ميلادي)','expiry','date',rec?.expiry);
 establishmentAttachmentForm(rec?'تعديل المستند':'إضافة مستند',fields,false,rec,'حفظ المستند');
}
function establishmentAttachmentForm(title,fields,hr,record,saveLabel){
 if(!state.userAdmin)return;
 const revision=state.revision,division=section;
 const fileLabel=hr?'ملف الإقامة (PDF أو صورة)':'ملف المستند (PDF أو صورة)';
 dlg.innerHTML=`<form class="fields establishment-file-form"><h2>${e(title)}</h2><div class="establishment-file-fields">${fields}</div><fieldset class="doc-upload-zone"><legend>المرفق</legend><label>${fileLabel}<input type="file" name="file" accept="application/pdf,image/jpeg,image/png,image/webp,.pdf,.jpg,.jpeg,.png,.webp" aria-describedby="est-file-note"></label><p class="sub" id="est-file-note">حتى 8 ميجابايت. ${record?.attachment?'يوجد ملف محفوظ. سيبقى كما هو ما لم تختر ملفًا بديلًا.':'اختياري. يظهر لمدير النظام فقط.'} لا يُرسل الملف لأي خدمة قراءة خارجية.</p><p class="sub" data-file-status role="status"></p><div data-doc-preview></div><div data-est-suggestions hidden></div></fieldset><p class="error" data-est-error role="alert" hidden></p><div class="actions"><button type="submit" class="btn primary">${e(saveLabel)}</button><button type="button" class="btn" data-close>إلغاء</button></div></form>`;
 const f=dlg.querySelector('form'),status=f.querySelector('[data-file-status]'),preview=f.querySelector('[data-doc-preview]'),proposed=f.querySelector('[data-est-suggestions]'),error=f.querySelector('[data-est-error]'),buttonSave=f.querySelector('button[type=submit]');
 let token=0,selected=null,blobUrl='';
 const clear=()=>{if(blobUrl)URL.revokeObjectURL(blobUrl);blobUrl='';preview.replaceChildren();proposed.replaceChildren();proposed.hidden=true;};
 dlg.addEventListener('close',()=>{token++;clear();},{once:true});
 f.querySelector('[data-close]').onclick=()=>{if(!busy)closeWorkspaceScreen();};
 function showSuggestions(entries){
  if(!Object.keys(entries).length)return;
  proposed.replaceChildren();proposed.hidden=false;
  const heading=document.createElement('strong');heading.textContent='بيانات مقترحة من نص المستند. راجعها قبل الاستخدام.';proposed.append(heading);
  for(const [key,value] of Object.entries(entries)){
   const fieldKey=key==='number'?(hr?'iqama':'number'):'expiry',target=f.elements[fieldKey],b=document.createElement('button'),name=key==='number'?(hr?'رقم الإقامة':'رقم المستند'):'تاريخ الانتهاء';
   const row=document.createElement('div');row.className='actions';const p=document.createElement('span'),v=document.createElement('bdi');p.append(name+': ',v);v.textContent=value;
   b.type='button';b.className='btn';b.textContent='استخدام '+name;b.addEventListener('click',()=>{target.value=value;target.dispatchEvent(new Event('input',{bubbles:true}));b.textContent='تم وضع القيمة في الحقل';b.disabled=true;});row.append(p,b);proposed.append(row);
  }
 }
 f.elements.file.onchange=async()=>{
  const n=++token,file=f.elements.file.files[0];selected=null;clear();error.hidden=true;
  if(!file){status.textContent='';buttonSave.disabled=false;return;}
  buttonSave.disabled=true;status.textContent='جارٍ فحص الملف على جهازك…';
  try{
   const extension=file.name.split('.').at(-1).toLowerCase(),mime=Object.hasOwn(DOC_MEDIA,file.type)?file.type:Object.entries(DOC_MEDIA).find(([,v])=>v===extension||v==='jpg'&&extension==='jpeg')?.[0];
   if(!mime||file.size>DOC_FILE_MAX||file.size<12)throw Error('اختر PDF أو JPG أو PNG أو WebP حتى 8 ميجابايت.');
   const typed=file.type===mime?file:new File([file],file.name,{type:mime});
   if(mime==='application/pdf'){
    const {job,pdf}=await establishmentPdf(await typed.arrayBuffer());
    try{
     const canvas=document.createElement('canvas');await establishmentPdfPage(pdf,1,canvas,1000);if(n!==token||!f.isConnected)return;
     canvas.setAttribute('role','img');canvas.setAttribute('aria-label','معاينة الصفحة الأولى من ملف PDF');preview.append(canvas);
     let text='';for(let i=1;i<=Math.min(pdf.numPages,6)&&text.length<150000;i++){const p=await pdf.getPage(i),content=await p.getTextContent();text+='\n'+content.items.map(x=>(x.str??'')+(x.hasEOL?'\n':' ')).join('');if(n!==token||!f.isConnected)return;}
     const suggestions=docSuggestions(text,hr);showSuggestions(suggestions);
     status.textContent=Object.keys(suggestions).length?'راجع المقترحات أو اكتب القيم بنفسك. الملف والقيم لن تُحفظ إلا بعد ضغط حفظ.':text.trim()?'لم نجد في النص رقمًا أو تاريخًا واضحًا. اكتب القيم من الملف.':'PDF ممسوح ضوئيًا بلا نص. راجع المعاينة واكتب القيم يدويًا.';
    }finally{await job.destroy();}
   }else{
    const img=await createImageBitmap(typed);const valid=img.width>0&&img.height>0&&img.width*img.height<=40e6;img.close();if(!valid)throw Error('أبعاد الصورة أكبر من الحد. اختر صورة أصغر.');
    if(n!==token||!f.isConnected)return;blobUrl=URL.createObjectURL(typed);const im=document.createElement('img');im.alt='معاينة المرفق قبل الحفظ';im.src=blobUrl;preview.append(im);status.textContent='الصورة جاهزة للمعاينة. راجعها واكتب الرقم والتاريخ يدويًا.';
   }
   if(n!==token||!f.isConnected)return;selected=typed;buttonSave.disabled=false;
  }catch(ex){if(n===token&&f.isConnected){error.textContent=ex.name==='PasswordException'?'الملف محمي بكلمة مرور. اختر نسخة PDF غير محمية.':ex.message||'تعذّر فتح الملف.';error.hidden=false;status.textContent='الملف لم يُحفظ. اختر ملفًا آخر أو امسح اختياره.';}}
 };
 f.onsubmit=async ev=>{ev.preventDefault();if(busy||f.elements.file.files.length&&!selected)return;
  const body=new FormData(f);body.delete('file');if(selected)body.append('file',selected,'attachment.'+DOC_MEDIA[selected.type]);
  if(!hr)body.set('number',String(body.get('number')??'').trim());body.set('division',division);body.set('revision',String(revision));body.set('doc',record?.id??'');
  error.hidden=true;busy=true;buttonSave.disabled=true;
  try{const r=await fetch('/api/establishment-documents/'+(hr?'save-iqama':'save'),{method:'POST',headers:{'X-CSRF-Token':state.csrf},body,cache:'no-store'}),next=await r.json();if(!r.ok)throw Error(next.error||'تعذّر الحفظ.');
   state=next;notice=hr?'تم حفظ بيانات الإقامة.':'تم حفظ المستند.';closeForCommit();
  }catch(ex){error.textContent=ex.message;error.hidden=false;}
  finally{busy=false;buttonSave.disabled=false;}
 };
 showWorkspaceScreen();
}

function documentExpiryPanel(){
 const list=state.documents.map(d=>({d,date:hrExpiryInfo({expiry:d.expiry,expiryConfirmed:true})})).sort((a,b)=>a.date.style==='review'?(b.date.style==='review'?0:1):b.date.style==='review'?-1:a.d.expiry.localeCompare(b.d.expiry));
 const rows=list.map(({d,date})=>`<div data-document-item data-expiry-band="${e(date.style)}">${item(d.name,`${e(docsTypes[d.type])}${d.number?` · رقم المستند <bdi>${e(d.number)}</bdi>`:''} · الانتهاء (ميلادي) <bdi>${e(date.gregorian)}</bdi>${expiryBadge(date)}`, (state.userAdmin?button('تعديل المستند','est-doc-edit',d.id)+establishmentFileActions('document',d):'')+(annualEstablishmentDoc(d)?button('تجديد سنة','document-renew-year',d.id):action('تجديد المستند','renew',d.id)))}</div>`).join('');
 return panel('انتهاء الصلاحية',item('إضافة مستند','تُحفظ في إعدادات المنشأة.',action('مستند جديد','document'))+expiryLegend('المستندات',list.some(x=>x.date.style==='review'))+(rows?`<div class="doc-expiry-list">${rows}</div>`:''));
}
function renewExpiryScreen(id,employee){
 if(!state.actor.owner)return;
 const r=(employee?state.hr??[]:state.documents??[]).find(x=>x.id===id);if(!r||(!employee&&!annualEstablishmentDoc(r)))return;
 const title=employee?'تجديد الإقامة':'تجديد سنة';
 if(employee&&(!r.iqama||hrDateFlag(r))){
  dlg.innerHTML='<section class="fields"><h2>'+title+'</h2><p role="status">أكمل رقم الإقامة وتأكد من تاريخ الانتهاء الحالي في «تعديل الموظف» قبل التجديد.</p><button type="button" class="btn" data-close>رجوع</button></section>';
  dlg.querySelector('[data-close]').onclick=()=>closeWorkspaceScreen();showWorkspaceScreen();return;
 }
 const mode=employee?'iqama':'establishment',periods=employee?[['','اختر المدة'],['3','٣ شهور (٩٠ يومًا)'],['6','٦ شهور (١٨٠ يومًا)'],['12','سنة (٣٦٠ يومًا)']]:[];
 const body='<p><strong>'+e(r.name)+'</strong></p><p>الانتهاء الحالي: <bdi>'+e(r.expiry)+'</bdi></p>'+(employee?choice('مدة التجديد','term',periods):'')+'<p data-renew-next role="status"></p><p class="sub">سجّل التجديد هنا بعد إتمامه رسميًا. لا يُرسل التطبيق طلبًا ولا يدفع رسومًا.</p>';
 const revision=state.revision;
 dialog(title,body,x=>{const term=employee?x.term:'year';if(!renewalExpiry(r.expiry,term,mode))throw Error('اختر مدة صالحة.');return employee?{type:'renewHr',employeeId:id,term}:{type:'renewDocumentYear',doc:id};},'تأكيد التجديد',revision);
 const f=dlg.querySelector('form'),output=f.querySelector('[data-renew-next]'),submit=f.querySelector('.primary'),selector=f.elements.term;
 const update=()=>{const next=renewalExpiry(r.expiry,selector?.value??'year',mode);submit.disabled=!next;if(next){const value=document.createElement('bdi');value.dir='ltr';value.textContent=next;output.replaceChildren('الانتهاء الجديد: ',value);}else output.textContent=employee?'اختر مدة التجديد لعرض التاريخ الجديد.':'راجع تاريخ الانتهاء الحالي.';};
 selector?.addEventListener('change',update);update();
}
function hrPanel(){
 const rows=state.hr??[], flagged=rows.filter(hrFlag).length, labels=['اسم الموظف','رقم الإقامة','الانتهاء الميلادي','الانتهاء الهجري','الأيام المتبقية','الإجراءات'];
 const heads=`<thead><tr>${labels.map(name=>`<th scope="col">${name}</th>`).join('')}</tr></thead>`;
 const cell=(i,value,priv='')=>`<td data-title="${labels[i]}" ${priv}>${value}</td>`;
 const listing=rows.map(r=>{const d=hrExpiryInfo(r);return `<tr data-hr-item data-expiry-band="${e(d.style)}">${cell(0,`<strong>${e(r.name)}</strong>${hrFlag(r)?'<div class="sub">بحاجة إلى مراجعة</div>':''}`,'data-hr-private="name"')}${cell(1,`<bdi>${e(r.iqama||'غير مسجل')}</bdi>`,'data-hr-private="iqama"')}${cell(2,`<bdi>${e(d.gregorian)}</bdi>`)}${cell(3,`<bdi>${e(d.hijri)}</bdi>`)}${cell(4,`${expiryBadge(d)}`)}${cell(5,`<div class="actions hr-record-actions">${button('عرض التفاصيل','hr-details',r.id)}${button('تعديل الموظف','hr-edit',r.id)}${r.linked?'<button type="button" class="btn" disabled title="السجل مرتبط بمستند">حذف الموظف</button>':button('حذف الموظف','hr-delete',r.id)}${button('تجديد','hr-renew',r.id)}${establishmentFileActions('iqama',r)}</div>`)}</tr>`;}).join('');
 return panel('سجل الموظفين والإقامات',`<div class="hr-summary" data-hr-summary data-count="${rows.length}" data-flagged="${flagged}">${item(`${rows.length} سجل موظف`,flagged?`${flagged} بحاجة إلى مراجعة. بيانات خاصة بمدير النظام.`:'بيانات خاصة بمدير النظام.',button('+ إضافة موظف','hr-add')+button('استيراد بيانات الموظفين','import-hr'))}</div>${expiryLegend('الإقامات',flagged>0)}<p class="staff-pad hr-calendar-note">الترتيب حسب أقرب انتهاء: المنتهية أولًا، والتواريخ غير المؤكدة في آخر القائمة. التاريخ الهجري بتقويم أم القرى، والأيام المتبقية حسب تاريخ اليوم في السعودية.</p>${rows.length?`<div class="hr-rows"><table aria-label="سجل الموظفين والإقامات" class="order-table hr-table">${heads}<tbody>${listing}</tbody></table></div>`:''}`);
}
const hrDateFlag=r=>!r.expiry||(!r.expiryConfirmed&&(!r.sourceHijriExcel||r.sourceHijriExcel!==r.expiry));
const hrFlag=r=>!r.iqama||hrDateFlag(r);
function hrExpiryInfo(r){
 const review={gregorian:'بحاجة إلى مراجعة',hijri:'بحاجة إلى مراجعة',remaining:'غير محسوب',style:'review'};
 if(hrDateFlag(r))return review;
 const date=expiryDate(r.expiry);if(!date)return review;
 const todayUtc=Date.parse(today()+'T00:00:00Z');const delta=Math.round((date.getTime()-todayUtc)/86400000);
 const fmt=new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-arab',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'UTC'});
 const parts=Object.fromEntries(fmt.formatToParts(date).map(p=>[p.type,p.value]));
 const hijri=fmt.resolvedOptions().calendar==='islamic-umalqura'?`${parts.year}/${parts.month}/${parts.day}`:'التحويل غير متاح';
 return {gregorian:r.expiry,hijri,remaining:delta<0?`منتهية منذ ${-delta} يوم`:delta===0?'تنتهي اليوم':`${delta} يوم`,style:delta<0?'expired':delta<=EXPIRY_WARNING_DAYS?'urgent':'ok'};
}
function hrCorrection(id){
 const r=(state.hr??[]).find(v=>v.id===id);if(!state.actor.owner||!r)return;
 dialog('تصحيح بيانات الإقامة',`<p>${e(r.name)}. تحقّق من تاريخ الانتهاء في وثيقة الإقامة قبل الحفظ.</p>`+field('رقم الإقامة','iqama','text',r.iqama??'').replace(' required','')+field('تاريخ الانتهاء الميلادي المؤكد','expiry','date',hrDateFlag(r)?'':r.expiry), x=>({type:'correctHr',employeeId:id,...x}),'حفظ التصحيح');
}
function hrDetails(id){
 const r=(state.hr??[]).find(v=>v.id===id);if(!state.actor.owner||!r)return;
 const d=hrExpiryInfo(r);
 const lines=[['رقم الإقامة',r.iqama],['انتهاء الإقامة ميلاديًا',d.gregorian],['انتهاء الإقامة هجريًا (أم القرى)',d.hijri],['الأيام المتبقية الآن',d.remaining],...((hrDateFlag(r)||r.sourceGregorian)?[['قيمة العمود الميلادي في المصدر',r.sourceGregorian??r.expiry],['قيمة تاريخ Excel في عمود الهجري',r.sourceHijriExcel]]:[]),['رقم الجوال',r.phone],['البنك',r.bank],['حساب البنك',r.bankAccount],['حساب البنك الثاني / الآيبان',r.bankAccount2],['حالة الإقامة في الملف',r.sourceStatus],['الأيام المتبقية حسب الملف',r.sourceDays],['الشهور المتبقية حسب الملف',r.sourceMonths],['التكلفة لثلاثة شهور حسب الملف',r.cost3Months],['صف المصدر',r.sourceRow]];
 dlg.innerHTML=`<div class="fields hr-details"><h2>${e(r.name)}</h2>${hrFlag(r)?'<p>يرجى مراجعة رقم الإقامة أو تاريخ الانتهاء غير المتطابق.</p>':''}<dl>${lines.map(([label,val])=>`<div><dt>${e(label)}</dt><dd><bdi>${e(typeof val==='number'?Number(val.toFixed(4)):val||'غير مسجل')}</bdi></dd></div>`).join('')}</dl><div class="actions">${button('تعديل الموظف','hr-edit',r.id)}${button('بيانات العمل والراتب','hr-employment',r.id)}${button('تقدير المستحقات','hr-settlement',r.id)}${establishmentFileActions('iqama',r)}<button type="button" class="btn" data-close>إغلاق</button></div></div>`;
 dlg.querySelector('[data-close]').onclick=()=>closeWorkspaceScreen();dlg.querySelector('[data-a=hr-edit]').onclick=()=>openChildScreen(()=>hrRecordForm(id));dlg.querySelector('[data-a=hr-employment]').onclick=()=>hrEmployment(id);dlg.querySelector('[data-a=hr-settlement]').onclick=()=>openChildScreen(()=>hrSettlement(id));attachEstablishmentFileActions(dlg);showWorkspaceScreen();
}
function hrImportDialog(){
 if(!state.actor.owner)return;
 dialog('استيراد بيانات الموظفين', '<p>استخدم ملف البيانات المُجهّز دون كلمات مرور. السجلات المكررة تُرفض دون تغيير البيانات.</p><label>ملف بيانات الموظفين (JSON)<input type="file" id="hr-data-file" accept=".json,application/json"></label><textarea name="rows" aria-label="بيانات الموظفين المجهزة" hidden required></textarea><button type="button" class="btn" data-preview-hr>معاينة الملف</button><p data-hr-preview>اختر ملفًا ثم عاينه قبل الحفظ.</p>', x=>({type:'importHr',rows:JSON.parse(x.rows)}),'حفظ سجلات الموظفين');
 const input=dlg.querySelector('#hr-data-file'), text=dlg.querySelector('textarea'), preview=dlg.querySelector('[data-hr-preview]'), commit=dlg.querySelector('button.primary');commit.disabled=true;
 input.onchange=()=>{text.value='';commit.disabled=true;preview.textContent='اضغط «معاينة الملف» قبل الحفظ.';};
 dlg.querySelector('[data-preview-hr]').onclick=async()=>{text.value='';commit.disabled=true;try{const file=input.files[0];if(!file||file.size>23000)throw Error();const rows=JSON.parse(await file.text());if(!Array.isArray(rows)||!rows.length||rows.length>100||rows.some(r=>!r||typeof r!=='object'||!r.name))throw Error();text.value=JSON.stringify(rows);preview.textContent=`${rows.length} سجلًا جاهزًا، منها ${rows.filter(hrFlag).length} بحاجة إلى مراجعة.`;commit.disabled=false;}catch{preview.textContent='الملف غير صالح. لم تتغير البيانات.';}};
}

const optionField=(...args)=>field(...args).replace(' required','');
const formSelect=(label,name,items,selected='')=>`<label>${e(label)}<select name="${name}" required><option value="">اختر</option>${items.map(([value,text])=>`<option value="${e(value)}"${value===selected?' selected':''}>${e(text)}</option>`).join('')}</select></label>`;
function customerForm(rec){
 const orders=rec?state.orders.filter(o=>o.customerId===rec.id&&manualAccess(o)):[];
 const shortcuts=orders.length?`<details class="manual-supply-entry"><summary>حالة خامات طلبيات العميل</summary><p>اختر الطلبية لتعديل حالة خاماتها دون إنشاء طلب.</p><div class="actions">${orders.map(o=>`<button type="button" class="btn" data-manual-open="${e(o.id)}">الطلبية <bdi>${e(o.code)}</bdi></button>`).join('')}</div></details>`:'';
 dialog(rec?'تعديل العميل':'عميل جديد',field('اسم العميل','name','text',rec?.name)+optionField('رقم الهاتف','phone','tel',rec?.phone)+shortcuts,x=>rec?{type:'editCustomer',customerId:rec.id,...x}:{type:'newCustomer',...x});
 for(const b of dlg.querySelectorAll('[data-manual-open]'))b.onclick=()=>openChildScreen(()=>manualSupplyForm(b.dataset.manualOpen));
}
function expectedInstallDate(contractDate, approvalDate, input) {
  const validDate=value=>{if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const d=new Date(value+'T00:00:00Z');return !Number.isNaN(+d)&&d.toISOString().slice(0,10)===value;};
  if (!validDate(contractDate) || !validDate(approvalDate) || (typeof input !== 'number' && (typeof input !== 'string' || !/^\d+$/.test(input)))) return '';
  let days=Number(input);if(!Number.isInteger(days)||days<1||days>9999)return '';
  const start=new Date((contractDate>approvalDate?contractDate:approvalDate)+'T00:00:00Z');
  const off=[5], holidays=new Set([]);
  while(days){start.setUTCDate(start.getUTCDate()+1);const day=start.toISOString();if(!/^\d{4}-\d{2}-\d{2}T/.test(day))return '';if(!off.includes(start.getUTCDay())&&!holidays.has(day.slice(0,10)))days--;}
  return start.toISOString().slice(0,10);
}
function orderForm(rec,customer){
 const list=customer?[[customer.id,customer.name]]:[...state.customers].sort((a,b)=>a.name.localeCompare(b.name,'ar')).map(c=>[c.id,c.name]);
 const shortcut=manualAccess(rec)?'<section class="manual-supply-entry"><h3>حالة الخامات</h3><p>عدّل حالة الألمنيوم والزجاج والإكسسوارات كلٌ على حدة.</p><button class="btn" type="button" data-manual-open>تعديل حالة الخامات</button></section>':'';
 dialog(rec?'تعديل الطلبية':customer?`طلبية جديدة · ${customer.name}`:'طلبية عميل',formSelect('العميل','customerId',list,customer?.id??rec?.customerId)+field('رمز الطلبية','code','text',rec?.code)+field('نوع العمل','kind','text',rec?.kind)+optionField('تاريخ الطلبية','orderDate','date',rec?.orderDate)+optionField('تاريخ العقد','contractDate','date',rec?.contractDate)+`<label>مدة التنفيذ (أيام العمل)<input name="executionDays" type="number" min="1" max="9999" step="1" value="${e(rec?.executionDays??'')}"></label>`+optionField('تاريخ رفع المقاسات النهائية أو اعتماد التصاميم','finalApprovalDate','date',rec?.finalApprovalDate)+`<p class="sub" data-install-estimate role="status"></p>`+(rec?optionField:field)('موعد التسليم','due','date',rec?.due??'')+optionField('ملاحظات المتابعة','notes','text',rec?.notes)+shortcut,x=>rec?{type:'editOrder',order:rec.id,...x}:{type:'salesOrder',...x});
 const timingForm=dlg.querySelector('form'), fields=timingForm.elements, estimate=timingForm.querySelector('[data-install-estimate]');
 const showDate=()=>{const d=expectedInstallDate(fields.contractDate.value,fields.finalApprovalDate.value,fields.executionDays.value);estimate.innerHTML=d?'تاريخ التركيب المتوقع: <bdi>'+e(d)+'</bdi> (من غير حجز موعد)':'أدخل تاريخ العقد وتاريخ رفع المقاسات أو اعتماد التصاميم ومدة التنفيذ لحساب تاريخ التركيب المتوقع.';};
 fields.contractDate.addEventListener('input',showDate);fields.executionDays.addEventListener('input',showDate);fields.finalApprovalDate.addEventListener('input',showDate);showDate();
 const edit=dlg.querySelector('[data-manual-open]');if(edit)edit.onclick=()=>openChildScreen(()=>manualSupplyForm(rec.id));
}
function manualSupplyForm(id){
 const order=state.orders.find(o=>o.id===id);if(!manualAccess(order))return;
 const saved=order.manualSupply??{};
 const select=(title,name,items,value)=>`<label>${e(title)}<select name="${e(name)}">${items.map(([k,v])=>`<option value="${e(k)}"${k===(value??'')?' selected':''}>${e(v)}</option>`).join('')}</select></label>`;
 const fields=Object.entries(manualMaterialKinds).map(([k,n])=>{
  const data=materialView(order,k,order.progress.find(p=>p.type===k)?.status);
  const stage=k==='aluminum'&&aluminumWorkflowStatus(order);
  const current=!data.manual&&!data.automaticText?(stage==='needs'?'لم يُطلب الألمنيوم':stage==='bought'?'تم شراء الخامات':data.text):data.text;
  return `<div class="manual-material-field">${select(types[k],n,[['','حسب السجل الحالي'],...manualOptionsFor(k)],saved[k])}<small data-material-current="${e(k)}">الحالة المسجّلة: ${e(current)}</small></div>`;
 }).join('');
 const ready=select('حالة التركيب','manualReady',[['','حسب السجل الحالي'],['ready','جاهز للتركيب'],['notReady','غير جاهز للتركيب']],saved.ready);
 const record=`<p class="manual-supply-order">كود العميل <bdi class="code">${e(order.code)}</bdi> · ${e(order.customer)}</p><p>اختر حالة كل خامة حسب وضعها. الحفظ لا ينشئ طلب خامات أو أمر شراء، ولا يغيّر المخزون أو موعد التركيب.</p><div class="manual-supply-grid">${fields}${ready}</div><p class="sub">عند تسجيل طلب داخل التطبيق، تظهر متابعة ذلك الطلب تلقائيًا بجانب التصنيع أو التركيب. «حسب السجل الحالي» يزيل التعديل اليدوي لهذه الخامة.</p>`;
 dialog('تعديل حالة الخامات',record,x=>({type:'setManualOrderSupply',order:id,...x}),'حفظ حالة الخامات');
 const form=dlg.querySelector('form'),submit=form.querySelector('.primary');submit.disabled=true;
 const current=JSON.stringify(Object.fromEntries(new FormData(form)));form.onchange=()=>{submit.disabled=JSON.stringify(Object.fromEntries(new FormData(form)))===current;};
}

function compactCustomerOrder(rows){
 const o=rows.find(x=>!orderFinished(x))||rows[0];
 const left=rows.length-1;
 return `<span class="redesign-order-preview"><span class="redesign-order-meta"><bdi>${e(o.code)}</bdi><span>التسليم: <bdi>${e(o.due||'غير مسجل')}</bdi></span>${left?`<span>+${left}</span>`:''}</span>${orderFinished(o)?orderFinishBadge(o):progress(o)}</span>`;
}
function unifiedCustomers(){
 const directory=allowedTabs().includes('customers'),manager=state.actor.role==='management';
 const lookup=new Map((directory?state.customers:[]).map(c=>[c.id,c]));
 const groups=new Map();
 for(const o of state.orders){
  const id=o.customerId?'customer:'+o.customerId:'order:'+o.id,c=lookup.get(o.customerId);
  if(!groups.has(id))groups.set(id,{id,c,name:c?.name||o.customer||'طلبية غير مرتبطة بعميل',unlinked:!o.customerId,orders:[]});
  groups.get(id).orders.push(o);
 }
 for(const c of lookup.values()){
  const id='customer:'+c.id;
  if(!groups.has(id))groups.set(id,{id,c,name:c.name,orders:[]});
 }
 const query=search.trim().normalize('NFC').toLowerCase(),matches=v=>String(v??'').normalize('NFC').toLowerCase().includes(query);
 const selected=[];let orderCount=0;
 for(const g of groups.values()){
  const customerMatch=matches(g.name)||matches(g.c?.phone);
  const list=g.orders.filter(o=>(customerOrderView==='all'||orderFinished(o)===(customerOrderView==='finished'))&&(!filter||o.progress.some(p=>p.status.includes(filter)))&&(customerMatch||[o.code,o.kind,o.source?.number,o.source?.notes].some(matches)));
  if(list.length||(customerOrderView!=='finished'&&!filter&&!g.orders.length&&customerMatch)){selected.push({...g,list});orderCount+=list.length;}
 }
 const pageSize=20,page=Math.min(orderPage,Math.max(0,Math.ceil(selected.length/pageSize)-1));
 const controls=`<header><div><h2>سجل العملاء والطلبيات</h2><p>افتح سجل العميل للاطلاع على بياناته وطلبياته.</p><div class="order-categories" role="group" aria-label="تصنيف الطلبيات">${[['all','كل الطلبيات'],['active','طلبات نشطة'],['finished','طلبات منتهية']].map(([k,t])=>`<button class="btn" type="button" data-a="orders-category" data-id="${k}" aria-pressed="${k===customerOrderView}">${t}</button>`).join('')}</div></div><div class="filters"><label><span class="sr">بحث العملاء والطلبيات</span><input id="order-search" type="search" value="${e(search)}" placeholder="الاسم، الهاتف، الكود"></label><label><span class="sr">حالة التوريد</span><select id="order-filter"><option value="">جميع الحالات</option>${['pending','prepared','ordered','partial','full','none'].map(k=>`<option value="${k}" ${filter===k?'selected':''}>${labels[k]}</option>`).join('')}</select></label></div></header>`;
 const actions=g=>{
  if(!g.c)return '';
  const id=g.c.id,canRequest=(state.requestOrders??[]).some(o=>o.customerId===id);
  return `<div class="unified-customer-actions" aria-label="إجراءات العميل">${button('عمل إضافي','customer-order',id)}${manager?button('+ طلب خامات','customer-request',id)+button('تعديل بيانات العميل','customer-edit',id)+(g.orders.length?'<button class="btn" type="button" disabled title="لا يمكن حذف عميل له طلبيات مرتبطة">حذف العميل</button>':button('حذف العميل','customer-delete',id)):''}</div>${manager&&g.orders.length&&!canRequest?'<p class="sub unified-customer-note">لا توجد طلبية مفتوحة لطلب الخامات.</p>':''}`;
 };
 const tool=manager&&state.actor.owner&&section==='aluminum'?'<div class="unified-import">'+button('استيراد جدول العملاء','sheet-import')+'</div>':'';
 const list=selected.slice(page*pageSize,(page+1)*pageSize).map(g=>`<details class="unified-customer" data-customer-group="${e(g.id)}" ${openCustomerGroups.has(g.id)||query&&selected.length===1?'open':''}><summary data-customer-summary><span class="unified-customer-identity"><strong data-private-customer>${e(g.name)}</strong>${g.c?.phone?`<bdi class="unified-customer-phone" data-private-customer>${e(g.c.phone)}</bdi>`:''}</span><span class="unified-order-count">${g.unlinked?'طلبية غير مرتبطة بسجل عميل':'الطلبيات المعروضة: '+g.list.length+' من '+g.orders.length}</span>${g.list[0]?compactCustomerOrder(g.list):""}</summary>${actions(g)}${g.list.length?orderRegisterTable(g.list,false):'<p class="unified-customer-note">لا توجد طلبيات في هذا العرض.</p>'}</details>`).join('');
 const pages=selected.length>pageSize?`<footer class="list-pages">${page?button('السابق','order-page',page-1):''}<span>${page*pageSize+1}–${Math.min(selected.length,(page+1)*pageSize)} من ${selected.length}</span>${(page+1)*pageSize<selected.length?button('التالي','order-page',page+1):''}</footer>`:'';
 return `<section class="panel unified-customers">${controls}${tool}<p class="unified-result-count" role="status">${selected.length} عميل · ${orderCount} طلبية</p>${list?'<div class="unified-customer-list">'+list+'</div>':'<div class="empty">لا توجد نتائج مطابقة.</div>'}${pages}</section>`;
}

function finishOrderForm(o){
 const finished=!o.finished;
 return dialog(finished?'إنهاء الطلبية':'إعادة فتح الطلبية',`<p>الطلبية <bdi class="code">${e(o.code)}</bdi> · ${e(o.customer)}</p><p>${finished?'تتغيّر الحالة إلى «تم التركيب / منتهي» وتنتقل الطلبية إلى «طلبات منتهية».':'ترجع الطلبية إلى «طلبات نشطة» وتظهر حالتها السابقة.'} لا تتغيّر الدفعات أو الخامات أو موعد التركيب.</p>`,()=>({type:'setOrderFinished',order:o.id,finished}),finished?'تم التركيب / منتهي':'إعادة إلى الطلبات النشطة');
}
function registerAction(kind,id){
 if(state.actor.role!=='management')return;
 const customer=state.customers.find(v=>v.id===id),o=state.orders.find(v=>v.id===id);
 if(kind==='customer-edit'&&customer)return customerForm(customer);
 if(kind==='customer-delete'&&customer)return dialog('حذف العميل',`<p>سيُحذف سجل ${e(customer.name)} إذا لم يكن مرتبطًا بطلبية. لا يمكن التراجع.</p>`,()=>({type:'deleteCustomer',customerId:id}),'تأكيد حذف العميل');
 if(kind==='order-edit'&&o)return orderForm(o);
 if(kind==='order-delete'&&o)return dialog('حذف الطلبية',`<p>سيُحذف سجل الطلبية <bdi>${e(o.code)}</bdi> إذا كانت مسودة دون نشاط مرتبط. لا يمكن التراجع.</p>`,()=>({type:'deleteOrder',order:id}),'تأكيد حذف الطلبية');
 if(kind!=='order-details'||!o)return;
 orderDetail={id,scroll:root.querySelector('.desk-main')?.scrollTop??0,windowScroll:window.scrollY};
 render();window.scrollTo(0,0);root.querySelector('main h1')?.focus({preventScroll:true});
}
function closeOrderDetail(){
 const previous=orderDetail;orderDetail=null;render();
 const main=root.querySelector('.desk-main');if(main)main.scrollTop=previous.scroll;window.scrollTo(0,previous.windowScroll);
 const origin=[...root.querySelectorAll('[data-a=order-details]')].find(button=>button.dataset.id===previous.id);
 (origin||root.querySelector('main h1'))?.focus({preventScroll:true});
}
function renderOrderDetail(o,sourceExpanded){
 const id=o.id,l=state.ledgers.client.find(v=>v.id===id),s=o.source;
 const lines=(items)=>`<dl>${items.map(([label,val])=>`<div><dt>${e(label)}</dt><dd><bdi>${e(val??'غير مسجل')}</bdi></dd></div>`).join('')}</dl>`;
 const src=s?lines([['صف المصدر',s.row],['الرقم الأصلي',s.number],['تاريخ الجاهزية بالجدول',s.ready],['مدة التنفيذ في الجدول',s.duration],['الأيام المتبقية حسب الجدول',s.days],['نسبة الأيام أو الحالة حسب الجدول',s.state],['نوع الطلب (ORDER TYPE)',s.orderType],['نوع العمل',s.work],['اللون',s.color],['أمر العمل',s.job],['ملاحظات الجدول',s.notes],['لوحة الدعاية',s.advertising],['قيمة العقد في المصدر',s.contract],['الإضافات والتعديلات في المصدر',s.extras],['المدفوع في المصدر',s.paid],['المتبقي في المصدر',s.balance]]):'';
 const contextActions=`<div class="workspace-order-jumps" aria-label="اختصارات الطلبية">${finishButton(o)}${manualAccess(o)?'<button type="button" class="btn" data-manual-detail>تعديل حالة الخامات</button>':''}${(state.requestOrders??[]).some(x=>x.id===id)?'<button type="button" class="btn primary" data-request-for-order>+ طلب خامات لهذه الطلبية</button>':''}<button type="button" class="btn" data-order-jump="requests">طلبات الخامات</button><button type="button" class="btn" data-order-jump="purchase">أوامر الشراء</button><button type="button" class="btn" data-order-jump="install">التركيب والتسليم</button></div>`;
 const pay=l?`<h3>الدفعات</h3>${section==='aluminum'?'<p>دفعة 50٪ عند جاهزية المقاسات النهائية، وسداد كامل المتبقي قبل التركيب.</p>':''}${lines([['قيمة العقد',currency(l.total)],['مدفوع سابق من الجدول',l.openingPaid?currency(l.openingPaid):'لا يوجد مبلغ سابق معتمد'],['المتبقي',currency(l.balance)],...(section==='aluminum'&&l.milestone!==null?[['المبلغ المطلوب حسب المرحلة',currency(l.milestone)]]:[])])}${l.payments.map(p=>`<p><bdi>${e(p.ref)}</bdi> · ${e(currency(p.amount))} · <bdi>${e(p.date)}</bdi> · ${e(p.method)}</p>`).join('')}<div class="actions">${s&&!l.payments.length?action('مراجعة الرصيد المنقول','reconcileOpening',id):''}${!s&&l.total===null?action('تسجيل قيمة العقد','contract',id):''}${l.balance>0?action('تسجيل دفعة مستلمة','customerPay',id):''}</div>`:'';
 return `<section class="panel fields hr-details order-details order-detail-page" aria-label="بيانات الطلبية">${contextActions}${opsOrderSummary(o)}${lines([['العميل',o.customer],['حالة الطلبية',orderFinished(o)?(o.installation?.done?'تم التركيب':'منتهي'):'نشطة'],['نوع العمل',o.kind],['تاريخ الطلبية',o.orderDate],...(o.contractDate||o.executionDays||o.finalApprovalDate?[['تاريخ العقد',o.contractDate],['مدة التنفيذ (بالأيام)',o.executionDays],['تاريخ رفع المقاسات النهائية أو اعتماد التصاميم',o.finalApprovalDate],...(o.expectedInstallDate?[['تاريخ التركيب المتوقع',o.expectedInstallDate]]:[])]:[]),['موعد التسليم',o.due],['المقاسات النهائية',o.finalMeasurement?'جاهزة':'غير مؤكدة'],...((legacy=>legacy?[['حالة الخامات حسب بيانات الجدول',legacy]]:[] )(({needs:'الخامات · لم يُطلب الألمنيوم',bought:'تم · تم شراء الخامات',ready:'جاهز · جاهز للتركيب'})[aluminumSourceStatus(o)])),['ملاحظات المتابعة',o.notes]])}${o.manualSupply?`<h3>حالة الخامات المسجَّلة يدويًا</h3>${lines([...Object.entries(manualMaterialKinds).filter(([k])=>o.manualSupply[k]).map(([k])=>[types[k],manualMaterialText[o.manualSupply[k]]]),...(o.manualSupply.ready?[['حالة التركيب',o.manualSupply.ready==='ready'?'جاهز للتركيب':'غير جاهز للتركيب']]:[])])}`:''}${s?`<details data-order-source ${sourceExpanded?'open':''}><summary>بيانات جدول العملاء الأصلية${s.review?.length?' · تحتاج مراجعة':''}</summary>${src}</details>`:''}${pay}</section>`;
}
function customerImportDialog(){
 if(!state.actor.owner||section!=='aluminum')return;
 dlg.innerHTML='<form class="fields"><h2>استيراد جدول العملاء</h2><p>يُضاف السجل كما هو إلى قسم الألمنيوم، دون تغيير الجدول الأصلي. تُحفظ الدفعات السابقة في الرصيد المنقول فقط عند تطابق الحساب، وتُترك البيانات غير المؤكدة للمراجعة.</p><label>ملف بيانات جدول العملاء (JSON)<input type="file" id="sheet-data-file" accept=".json,application/json"></label><button type="button" class="btn" data-sheet-preview>معاينة جدول العملاء</button><p role="status" data-sheet-status></p><p role="alert" hidden></p><div class="actions"><button type="submit" class="btn primary" disabled>حفظ العملاء والطلبيات</button><button type="button" class="btn" data-close>إلغاء</button></div></form>';
 const form=dlg.querySelector('form'),file=form.querySelector('input'),status=form.querySelector('[data-sheet-status]'),error=form.querySelector('[role=alert]'),submit=form.querySelector('.primary'),close=form.querySelector('[data-close]');let draft=[];
 close.onclick=()=>{if(!busy)closeWorkspaceScreen();};
 file.onchange=()=>{draft=[];submit.disabled=true;status.textContent='اضغط «معاينة جدول العملاء».';};
 form.querySelector('[data-sheet-preview]').onclick=async()=>{if(busy)return;try{const f=file.files[0];if(!f||f.size>230000)throw Error();const rows=JSON.parse(await f.text());if(!Array.isArray(rows)||!rows.length||rows.length>500||rows.some(r=>!r?.source?.row||!r.name)||new Set(rows.map(r=>r.source.row)).size!==rows.length)throw Error();draft=rows;const existing=new Set(state.orders.map(o=>o.source?.row));const pending=draft.filter(r=>!existing.has(r.source.row));status.textContent=`${pending.length} طلبية جديدة، ${new Set(pending.map(r=>r.name.trim().normalize('NFC').replace(/\s+/g,' '))).size} اسم عميل، ${pending.filter(r=>r.source.review?.length).length} طلبية تحتاج مراجعة.`;submit.disabled=!pending.length;error.hidden=true;}catch{draft=[];submit.disabled=true;status.textContent='الملف غير صالح، ولم تتغير البيانات.';}};
 form.onsubmit=async ev=>{ev.preventDefault();if(busy||!draft.length)return;busy=true;submit.disabled=true;close.disabled=true;error.hidden=true;let saved=0;const count=draft.length;
  try{const existing=new Set(state.orders.map(o=>o.source?.row)),pending=draft.filter(r=>!existing.has(r.source.row));if(pending.length){state=await api('/api/action?batch=customer-sheet',{type:'importSheet',division:section,revision:state.revision,rows:pending});saved=pending.length;}tab='orders';orderPage=0;search='';filter='';notice=`حُفظت ${saved} طلبية من جدول العملاء.`;closeWorkspaceScreen();render();}catch(err){error.textContent=`لم يؤكَّد حفظ ${count} طلبية. ${err.message} أغلق النافذة وحدّث الصفحة للتحقق قبل المحاولة مرة أخرى.`;error.hidden=false;}finally{busy=false;close.disabled=false;}
 };
 showWorkspaceScreen();
}

function showVerifiedBackup(result,verified){
 const url=URL.createObjectURL(new Blob([result.backup],{type:'application/json'}));
 dlg.innerHTML='<div class="fields"><h2>النسخة المشفّرة جاهزة</h2><p role="status" data-backup-result></p><textarea readonly hidden data-backup-envelope></textarea><div class="actions"><a class="btn primary" data-backup-download>تنزيل النسخة المشفّرة</a><button type="button" class="btn" data-close>إغلاق</button></div></div>';
 const saved=dlg.querySelector('[data-backup-result]');saved.textContent=`أُنشئت النسخة وفُكّ تشفيرها للتحقق: ${verified.orders.length} طلبية، ${verified.customers.length} عميل، ${(verified.hr??[]).length} سجل موظف. المرفقات لا تدخل في هذه النسخة؛ يمكنك تنزيلها من سجلاتها.`;saved.dataset.revision=String(result.revision??'');saved.dataset.orders=String(verified.orders.length);saved.dataset.customers=String(verified.customers.length);saved.dataset.hr=String((verified.hr??[]).length);
 dlg.querySelector('[data-backup-envelope]').value=result.backup;
 const link=dlg.querySelector('[data-backup-download]');link.href=url;link.download='nozom-factory-backup.nozbackup';titleScreen();
 dlg.querySelector('[data-close]').onclick=()=>closeWorkspaceScreen();dlg.addEventListener('close',()=>URL.revokeObjectURL(url),{once:true});
}

async function hrEmployment(id){
 if(!state?.actor.owner||!state.hr?.some(v=>v.id===id))return;
 const sectionAtOpen=section,screenAtOpen=screenSerial;
 try{
  const {employment:r,revision}=await api('/api/hr/employment',{employeeId:id});
  if(!state?.actor.owner||section!==sectionAtOpen||screenAtOpen!==screenSerial||!state.hr?.some(v=>v.id===id))return;
  const dec=k=>r[k]===undefined?'':(r[k]/100).toFixed(2);
  const amount=(label,k)=>optionField(label,k,'text',dec(k)).replace('<input ','<input inputmode="decimal" autocomplete="off" ');
  dialog('بيانات العمل والراتب',`<div class="hr-employment-form"><p>خاصة بمدير النظام. التواريخ هنا للتسجيل بالميلادي، وليس لتحديد تقويم العقد. آخر إجازة لا تثبت عدد الأيام المتبقية.</p>${optionField('تاريخ الالتحاق بالعمل','start','date',r.start)}${optionField('تاريخ آخر إجازة سنوية','lastLeave','date',r.lastLeave)}${amount('الراتب الشهري المسجّل (ر.س.)','salary')}${optionField('تاريخ آخر زيادة راتب','raiseDate','date',r.raiseDate)}${amount('قيمة آخر زيادة شهرية (ر.س.)','raiseAmount')}</div>`,x=>({type:'setHrEmployment',employeeId:id,...x}),'حفظ بيانات العمل',revision);
 }catch(err){notice=err.message;render();}
}
function hrSettlement(id){
 if(!state?.actor.owner||!state.hr?.some(v=>v.id===id))return;
 const sub=(label,name,items)=>formSelect(label,name,items).replace(' required','');
 const number=(label,name)=>optionField(label,name,'text').replace('<input ','<input inputmode="decimal" autocomplete="off" ');
 const calendar=()=>sub('تقويم المدة المعتمد','calendar',[['hijri','هجري (الأصل النظامي)'],['gregorian','ميلادي بنص العقد أو لائحة العمل'],['other','تقويم آخر منصوص عليه']]);
 const end=()=>optionField('تاريخ انتهاء العمل (للتوثيق بالميلادي)','end','date');
 const confirm=text=>`<label class="settlement-check"><input type="checkbox" name="confirm" value="yes"><span>${text}</span></label>`;
 const result='<p class="settlement-result" role="status" aria-live="polite">أدخل البيانات المعتمدة للحصول على تقدير.</p><button type="submit" class="btn primary">احسب التقدير</button>';
 dlg.innerHTML=`<div class="fields hr-settlement"><h2>تقدير مستحقات انتهاء العمل</h2><p>للمراجعة فقط. لا يُحفظ التقدير ولا يُصدر أمر صرف. لا تُنشئ الحاسبة بدلًا نقديًا أثناء استمرار العمل. الراتب المخزّن وآخر إجازة لا يحددان مستحقات التصفية تلقائيًا.</p>
 <details open><summary>بدل رصيد الإجازة السنوية</summary><form class="fields" data-estimate="leave" autocomplete="off">
 <p>الحد الأدنى ٢١ يومًا في السنة و٣٠ بعد إكمال خمس سنوات متصلة لدى صاحب العمل نفسه. لا تقلل الأيام الأعلى المتفق عليها. استخدم الرصيد النهائي المعتمد إذا تغيّر المعدل أثناء الفترة.</p>${end()}
 ${sub('مصدر الرصيد','balanceType',[['verified','رصيد نهائي مثبت حتى تاريخ الانتهاء'],['prorate','رصيد افتتاحي + جزء سنة بمعدل واحد − أيام مستخدمة']])}
 <div data-leave-block="verified" hidden>${number('الرصيد النهائي غير المستخدم (أيام)','balance')}</div>
 <div class="fields" data-leave-block="prorate" hidden>${calendar()}${sub('مدة الخدمة المتصلة في كامل الفترة المحسوبة','tenure',[['before5','قبل إكمال خمس سنوات'],['after5','بعد إكمال خمس سنوات']])}${number('الأيام السنوية المعتمدة حسب العقد والنظام','annual')}${number('عدد أيام سنة الاستحقاق حسب التقويم','yearDays')}${number('الأيام المؤهلة من سنة الاستحقاق حتى الانتهاء','workedDays')}${number('رصيد معتمد في بداية السنة (أدخل ٠ إذا كان صفرًا)','opening')}${number('أيام الإجازة السنوية المستخدمة من ذلك الرصيد وتلك السنة','used')}</div>
 ${number('الأجر الفعلي الشهري المعتمد لهذا البدل (ر.س.)','wage')}${sub('أساس تحويل الأجر الشهري إلى يومي','month',[['law30','٣٠ يومًا حسب المادة ٢، دون نص مخالف'],['contract','أيام شهر حسب العقد أو لائحة العمل']])}<div data-custom-month hidden>${number('عدد أيام الشهر الموثق','customMonth')}</div>
 ${confirm('راجعت سجل الإجازة والأجر، وأكّدت أن الحساب لترك العمل وأن الرصيد لا يُحتسب مرتين.')}${result}</form></details>
 <details><summary>مكافأة نهاية الخدمة</summary><form class="fields" data-estimate="eos" autocomplete="off">
 <p>نصف أجر شهر عن كل سنة من أول خمس سنوات، ثم أجر شهر عن كل سنة تالية، وبنسبة مدة العمل لأجزاء السنة. تُطبّق نسب الاستقالة العادية على العقد المحدد بعد التحقق. إنهاء العامل لعقد غير محدد والحالات الخاصة والأجور المتغيرة غير المعتمدة تحتاج مراجعة.</p>${end()}
 ${sub('نوع العقد','contract',[['fixed','محدد المدة'],['open','غير محدد المدة']])}${sub('سبب انتهاء العقد','reason',[['expiry','انقضاء مدة العقد المحدد'],['resign','استقالة عادية من عقد محدد (دون استثناء نظامي)'],['fullReviewed','سبب آخر ثبتت معه المكافأة الكاملة بعد المراجعة'],['review','سبب آخر أو حالة غير محسومة']])}${calendar()}
 ${number('السنوات الكاملة المؤهلة (أدخل ٠ إن لم تكتمل سنة)','years')}${number('أيام العمل المؤهلة في الجزء المتبقي (أدخل ٠ إن لم يوجد)','workedDays')}${number('إجمالي أيام سنة الخدمة الجزئية (عند وجود جزء سنة)','yearDays')}${number('آخر أجر شهري معتمد للمكافأة (ر.س.)','wage')}
 ${confirm('راجعت سبب الانتهاء ومدة الخدمة المؤهلة وتكوين الأجر وفق العقد والنظام.')}${result}</form></details>
 <p>لا يشمل التقدير أجورًا متأخرة أو تعويضات أو حسومات أو حقوقًا تعاقدية أخرى.</p><p><a target="_blank" rel="noopener noreferrer" href="${SA_LABOR_LAW}">نظام العمل (المواد ٢، ١٠، ٨٤–٨٨، ٩٦، ١٠٩–١١١)</a> · <a target="_blank" rel="noopener noreferrer" href="${QIWA_EOS_GUIDE}">دليل قوى لمكافأة نهاية الخدمة</a></p><button type="button" class="btn" data-close>إغلاق</button></div>`;
 const arNum=new Intl.NumberFormat('ar-SA',{maximumFractionDigits:4});
 const sar=new Intl.NumberFormat('ar-SA',{style:'currency',currency:'SAR'});
 for(const f of dlg.querySelectorAll('[data-estimate]')){
  const leave=f.dataset.estimate==='leave',out=f.querySelector('[role=status]');
  f.addEventListener('input',()=>{out.textContent='اضغط احسب التقدير بعد مراجعة البيانات.';});
  if(leave)f.addEventListener('change',()=>{for(const d of f.querySelectorAll('[data-leave-block]'))d.hidden=d.dataset.leaveBlock!==f.elements.balanceType.value;f.querySelector('[data-custom-month]').hidden=f.elements.month.value!=='contract';});
  f.onsubmit=ev=>{ev.preventDefault();const v=Object.fromEntries(new FormData(f)),r=leave?leaveEstimate(v):eosEstimate(v);out.textContent=r.message??(leave?`بدل الإجازة التقديري: ${sar.format(r.amount)} عن ${arNum.format(r.days)} يوم.${r.earned===null?'':` المستحق من جزء السنة: ${arNum.format(r.earned)} يوم.`}`:`المكافأة التقديرية: ${sar.format(r.amount)}. مدة الخدمة المحتسبة: ${arNum.format(r.years)} سنة.`);};
 }
 dlg.querySelector('[data-close]').onclick=()=>closeWorkspaceScreen();showWorkspaceScreen();
}

function hrRecordForm(id){
 if(!state.actor.owner)return;const r=id?(state.hr??[]).find(v=>v.id===id):null;if(id&&!r)return;
 const unresolved=r&&hrDateFlag(r);
 const explanation=unresolved?'التاريخ السابق يحتاج إلى مراجعة. اترك الحقل فارغًا إن لم تتأكد منه؛ لن يُحسب تاريخ هجري أو عدد أيام حتى تحفظ تاريخًا ميلاديًا موثقًا.':'التاريخ الهجري والأيام المتبقية يُحسبان من تاريخ الانتهاء الميلادي. اترك رقم الإقامة والتاريخ فارغين إن لم ينطبقا.';
 const fields=`<p>${explanation}</p>`+field('اسم الموظف','name','text',r?.name)+optionField('رقم الإقامة','iqama','text',r?.iqama)+optionField('تاريخ الانتهاء الميلادي','expiry','date',unresolved?'':r?.expiry)+optionField('رقم الجوال','phone','tel',r?.phone)+optionField('البنك','bank','text',r?.bank)+optionField('رقم حساب البنك','bankAccount','text',r?.bankAccount)+optionField('الحساب الثاني / الآيبان','bankAccount2','text',r?.bankAccount2);
 establishmentAttachmentForm(r?'تعديل الموظف':'إضافة موظف',fields,true,r,r?'حفظ التعديل':'حفظ الموظف');
}
function hrDeleteForm(id){
 if(!state.actor.owner)return;const r=(state.hr??[]).find(v=>v.id===id);if(!r||r.linked)return;
 dialog('حذف الموظف',`<p>سيُحذف سجل <strong>${e(r.name)}</strong> وبيانات إقامته من سجل الموظفين${r.attachment?' مع ملف الإقامة المرفق':''}. هذا لا يحذف حساب الدخول أو يُوقفه. لا يمكن التراجع من هذه الشاشة.</p>`+field('اكتب حذف للتأكيد','confirm'),x=>({type:'deleteHr',employeeId:r.id,confirm:x.confirm.trim()}),'تأكيد حذف الموظف');
}

async function prepareBrandImage(file){
 if(!file||!['image/png','image/jpeg','image/webp'].includes(file.type)||!file.size||file.size>5_000_000)throw Error('اختر صورة PNG أو JPG أو WebP حتى 5 ميغابايت.');
 const source=URL.createObjectURL(file);let image;
 try{
  image=await new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('الصورة غير قابلة للعرض.'));img.src=source;});
  if(!image.naturalWidth||!image.naturalHeight||image.naturalWidth>8000||image.naturalHeight>8000)throw Error('اختر صورة بأبعاد لا تتجاوز 8000 × 8000 بكسل.');
  for(const size of [216,180,140,112,88,64]){
   const scale=Math.min(1,size/Math.max(image.naturalWidth,image.naturalHeight));const cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(image.naturalWidth*scale));cv.height=Math.max(1,Math.round(image.naturalHeight*scale));
   const ctx=cv.getContext('2d');ctx.drawImage(image,0,0,cv.width,cv.height);const png=cv.toDataURL('image/png');if(png.length<=17500)return png;
  }
  throw Error('حاول اختيار نسخة أبسط أو أصغر من الشعار.');
 }finally{URL.revokeObjectURL(source);}
}
function orgLogoDialog(){
 if(!state.actor.owner)return;const revision=state.revision,original=state.branding?.logo??'',originalMode=currentLogoMode();
 dlg.innerHTML=`<form class="fields logo-form"><h2>شعار المنشأة</h2><p>يظل «إدارة المصنع» عنوان الهيدر في الخيارين. تغيير طريقة العرض لا يغيّر اسم المنشأة في المستندات.</p><label>ملف شعار المنشأة<input data-logo-file type="file" accept="image/png,image/jpeg,image/webp"></label><fieldset class="nz-logo-mode-options"><legend>العرض بجانب عنوان التطبيق</legend>${Object.entries(logoModes).map(([k,label])=>`<label><input type="radio" name="mode" value="${k}"${k===originalMode?' checked':''}><span>${label}</span></label>`).join('')}</fieldset><section class="nz-logo-size-preview"><h2>معاينة الهيدر</h2><div data-header-preview class="nz-logo-size-stage"></div></section><p role="status" data-logo-note></p><p role="alert" class="error" hidden></p><div class="actions"><button type="submit" class="btn primary" disabled>حفظ إعدادات الشعار</button>${original?'<button class="btn" data-remove type="button">إزالة الشعار</button>':''}<button class="btn" data-close type="button">إلغاء</button></div></form>`;
 const f=dlg.querySelector('form'),input=f.querySelector('[data-logo-file]'),stage=f.querySelector('[data-header-preview]'),options=f.querySelector('fieldset'),remove=f.querySelector('[data-remove]'),save=f.querySelector('.primary'),close=f.querySelector('[data-close]'),note=f.querySelector('[data-logo-note]'),error=f.querySelector('[role=alert]');let next=original,sequence=0,processing=false;
 const mode=()=>f.elements.mode.value;
 const show=()=>{stage.innerHTML=brand(currentLogoSize(),mode(),next);save.disabled=busy||processing||(next===original&&mode()===originalMode);};
 const msg=s=>{error.textContent=s;error.hidden=!s;};
 close.onclick=()=>{if(!busy)closeWorkspaceScreen();};options.onchange=show;show();
 input.onchange=async()=>{const seq=++sequence;processing=true;show();msg('');note.textContent='جارٍ تجهيز الصورة…';try{const logo=await prepareBrandImage(input.files?.[0]);if(seq!==sequence||!f.isConnected)return;next=logo;note.textContent='المعاينة جاهزة. لن يتغيّر هيدر التطبيق قبل الحفظ.';}catch(err){if(seq!==sequence||!f.isConnected)return;note.textContent='لم تُغيّر الصورة.';msg(err.message);}finally{if(seq===sequence&&f.isConnected){processing=false;show();}}};
 if(remove)remove.onclick=()=>{sequence++;processing=false;input.value='';next='';msg('');note.textContent='سيظهر الرمز الافتراضي بدل الشعار بعد الحفظ.';show();};
 f.onsubmit=async ev=>{ev.preventDefault();const display=mode();if(busy||processing||!Object.hasOwn(logoModes,display)||(next===original&&display===originalMode))return;busy=true;show();input.disabled=true;options.disabled=true;close.disabled=true;if(remove)remove.disabled=true;msg('');try{state=await api('/api/action',{type:'setEstablishmentLogo',division:section,revision,logo:next,mode:display});notice='تم حفظ إعدادات الشعار.';closeForCommit();render();}catch(err){msg(err.message);}finally{busy=false;input.disabled=false;options.disabled=false;close.disabled=false;if(remove)remove.disabled=false;if(f.isConnected)show();}};
 showWorkspaceScreen();
}

function establishmentSummary(){
 const o=state.settings.establishment;
 return '<dl class="establishment-ids">'+[['رقم السجل التجاري',o.cr],['الرقم الضريبي (ضريبة القيمة المضافة)',o.tax],['هاتف المنشأة',o.phone]].map(([label,v])=>`<div><dt>${label}</dt><dd><bdi>${e(v||'غير مسجّل')}</bdi></dd></div>`).join('')+'</dl>';
}

function matInput(label,key,value='',options=''){
 return `<label>${e(label)}<input data-mat-field="${e(key)}" name="${e(key)}" value="${e(value)}" ${options}></label>`;
}
function matSelect(label,key,options,value=''){
 return `<label>${e(label)}<select name="${e(key)}" data-mat-field="${e(key)}">${options.map(([v,t])=>`<option value="${e(v)}"${v===value?' selected':''}>${e(t)}</option>`).join('')}</select></label>`;
}
const materialNumber=x=>String(x??'').replace(/[٠-٩۰-۹]/g,v=>String(v.codePointAt(0)-(v.codePointAt(0)<0x06f0?0x0660:0x06f0))).replace(/٫/g,'.');
function materialDisplay(category,l){
 const s=l.spec??{},rules=state.materialRules?.glass;
 const keys=category==='glass'?rules?.fields??{}:category==='aluminum'?{sku:'الكود',color:'اللون'}:category==='accessory'?{accessoryType:'نوع الإكسسوار'}:{};
 const option=(k,v)=>({glazing:rules?.glazing,opening:rules?.openings,inner:rules?.inner,outer:rules?.inner,middle:rules?.inner,room:rules?.room,dimensionUnit:{cm:'سم',mm:'مم'},uInsert:{yes:'نعم',no:'لا'}}[k]?.[v]??v);
 const detail=Object.entries(keys).filter(([k])=>s[k]&&!(k==='uInsert'&&s[k]==='no')&&!(k==='room'&&s[k]==='ordinary')).map(([k,label])=>`<span>${e(label)}: <bdi>${e(option(k,s[k]))}</bdi></span>`).join('');
 const warning=l.warning?`<p class="material-alert">القطعة <bdi>${e(s.serial)}</bdi> (${e(s.width)} × ${e(s.height)} ${e(option('dimensionUnit',s.dimensionUnit))}): الزجاج المثلج يتجاوز 250 سم. استبدله بـ SANDBLAST (مرمل) بعد المراجعة.</p>`:'';
 return `<strong>${e(l.name)} <bdi>× ${e(l.qty)}</bdi></strong>${detail?`<div class="material-spec">${detail}</div>`:''}${l.note?`<p class="sub">${e(l.note)}</p>`:''}${warning}`;
}
function attachWorkshopSearch(host,getRows,{requiresSupplier=()=>false}={}){
 const title='بحث بوصف الورشة';
 host.innerHTML='<details class="workshop-search"><summary>'+title+'</summary><div class="workshop-fields"><label>وصف الصنف<input type="search" maxlength="180" data-workshop-text placeholder="مثال: فريم شباك ٥ سم" autocomplete="off"></label><label>كود الصنف (اختياري)<input type="text" maxlength="64" data-workshop-code dir="auto" autocomplete="off"></label><label>المقاس (اختياري)<input type="text" maxlength="64" data-workshop-size dir="auto" placeholder="مثال: ٥ سم أو ٥ × ٢ سم" autocomplete="off"></label></div><p class="sub">النتائج للمراجعة فقط. حدّد الصنف بنفسك من القائمة بعد المراجعة. لو كتبت كودًا أو مقاسًا، لازم يطابق المسجّل.</p><p role="status" data-workshop-state></p><ul class="workshop-results" data-workshop-results hidden></ul></details>';
 const text=host.querySelector('[data-workshop-text]'),code=host.querySelector('[data-workshop-code]'),size=host.querySelector('[data-workshop-size]'),stateLine=host.querySelector('[data-workshop-state]'),results=host.querySelector('[data-workshop-results]');
 const paint=()=>{results.hidden=true;results.replaceChildren();if(requiresSupplier()){stateLine.textContent='اختر المورد أولًا.';return;}
  const out=workshopSearch(getRows(),{text:text.value,code:code.value,size:size.value});
  if(out.kind==='empty'){stateLine.textContent='';return;}
  if(out.kind!=='match'){stateLine.textContent=out.kind==='invalid-size'?'مفيش مطابق. اكتب المقاس بوحدته، مثل ٥ سم.':'مفيش مطابق';return;}
  stateLine.textContent=out.total>out.items.length?'عرض أول '+out.items.length+' من '+out.total+' نتائج. أضف كودًا أو مقاسًا لتضييق البحث.':out.total+' نتيجة للمراجعة';
  results.hidden=false;for(const row of out.items){const li=document.createElement('li'),name=document.createElement('strong'),ref=document.createElement('bdi'),spec=document.createElement('small');name.textContent=row.name;ref.textContent=row.code||'بدون كود مسجّل';spec.textContent=row.spec||'المقاس غير محدد في السجل';li.append(name,ref,spec);results.append(li);}
 };
 for(const x of [text,code,size]){x.addEventListener('input',paint);x.addEventListener('keydown',ev=>{if(ev.key==='Enter')ev.preventDefault();});}
 paint();return {reset(){text.value=code.value=size.value='';paint();},refresh:paint};
}
const glassDeskCoatings=Object.freeze(["HD Blue","HD Grey","HD Bronze","DS Blue","DS Grey","DS Grey Steel","Neutral 70","SNX 50 HT","SNX 60 HT","SNX 70 HT","SN 30 T","SN 40 T","SN 50 T","SN 60 T","SN 66 T","SN Grey 40 T","DS Aquamarine T","DS Bronze T","DS Emerald Green T","DS Silver T","Gold 31 T","Neutral 40","Neutral Plus 50","Royal Blue 40","Silver 35","Silver 40","Light Blue 52 T","Silver 20 T","HD Plus Blue T","HD Plus Bronze T","HD Plus Grey T","HD Green T","ClimaGuard Neutral 70 T","ClimaGuard Premium 2S T"]);
function focusQuantityRow(el){if(!el)return;el.focus({preventScroll:true});el.scrollIntoView({block:'nearest',inline:'nearest'});}
function quantityHelp(status,message){if(status.textContent===message)return;status.textContent=message;status.hidden=!message;}
function countOptions(fraction){
 const scale=fraction?1000:1,max=1000000*scale;
 return {read:value=>{const text=materialNumber(value).trim();if(!(fraction?/^\d{1,7}(?:\.\d{1,3})?$/:/^\d{1,7}$/).test(text))return null;
  const units=Math.round(Number(text)*scale);return units>=1&&units<=max?{units}:null;
 },format:(parsed,step)=>{if(!parsed)return '1';const n=parsed.units+step*scale;return String((n<1||n>max?parsed.units:n)/scale);},invalid:fraction?'اكتب عددًا أكبر من صفر، حتى ثلاث منازل عشرية.':'اكتب عددًا صحيحًا أكبر من صفر.'};
}
function materialQtyControls(input,{label,status,read,format,advance,invalid}){
 input.enterKeyHint='next';const wrap=document.createElement('span');wrap.className='material-qty-stepper';wrap.dir='ltr';input.before(wrap);wrap.append(input);
 wrap.insertAdjacentHTML('beforeend',`<span class="material-qty-buttons" dir="rtl"><button type="button" aria-label="زيادة ${e(label)}" title="زيادة ${e(label)}" tabindex="-1" data-qty-step="1"><span aria-hidden="true">▲</span></button><button type="button" aria-label="تقليل ${e(label)}" title="تقليل ${e(label)}" tabindex="-1" data-qty-step="-1"><span aria-hidden="true">▼</span></button></span>`);
 const clear=()=>{input.removeAttribute('aria-invalid');quantityHelp(status,'');};
 const fail=()=>{input.setAttribute('aria-invalid','true');quantityHelp(status,invalid);};
 const step=amount=>{
  if(busy||input.disabled||input.readOnly)return;
  const parsed=read(input.value);if(!parsed&&input.value.trim()){fail();input.focus({preventScroll:true});return;}
  const value=format(parsed,amount);if(value!==input.value){input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));}
  clear();input.focus({preventScroll:true});
 };
 input.addEventListener('input',clear);
 input.addEventListener('keydown',ev=>{
  if(ev.isComposing||ev.keyCode===229||ev.ctrlKey||ev.altKey||ev.metaKey)return;
  if(ev.key==='ArrowUp'||ev.key==='ArrowDown'){ev.preventDefault();ev.stopPropagation();step(ev.key==='ArrowUp'?1:-1);return;}
  if(ev.key!=='Enter')return;
  ev.preventDefault();ev.stopPropagation();if(ev.repeat||busy)return;
  const parsed=read(input.value);if(!parsed){fail();return;}
  clear();advance(parsed);
 });
 for(const b of wrap.querySelectorAll('button')){b.addEventListener('mousedown',ev=>ev.preventDefault());b.addEventListener('click',()=>step(Number(b.dataset.qtyStep)));}
}

function glassDeskEditor(bucket,savedLines){
 const rules=state.materialRules?.glass;if(!rules)throw Error('لم تُحمّل مواصفات الزجاج. أعد فتح النموذج.');
 const pane=document.createElement('section');pane.className='glass-entry';
 const INS={clear:'شفاف (Clear)',frosted:'مثلج (Frosted)',sandblast:'مرمل (Sandblast)'};
 const coats=Object.fromEntries(glassDeskCoatings.map(c=>[c,c]));
 const outer={'clear':INS.clear,...coats},any={...coats,...INS};
 const openings={...rules.openings,structure:'ستركشر',structureSash:'درفة استراكشر',door:'باب دبل جلاس'};
 const qtyStatus=()=>pane.querySelector("[data-qty-status]");
 const qty={single:'1',double:'1 + 1',triple:'1 + 1 + 1'};
 const parseQty=raw=>{const v=materialNumber(raw).trim().split(/\s*\+\s*/);if(v.length<1||v.length>3||!v.every(x=>/^\d{1,7}$/.test(x)&&Number(x)>0&&Number(x)<=1000000))return null;return {kind:['single','double','triple'][v.length-1],n:Number(v[0]),balanced:v.every(x=>Number(x)===Number(v[0]))};};
 const spacerFor={sliding:'12',fixed:'16',hinged:'16',tilt:'16',structure:'16',door:'22'};
 const bathHint=/حم[ّا]ام|حمام|دورة مياه|دورات المياه|مرحاض|شاور|toilet|bath|\bwc\b|shower/i;
 const guess=s=>/درف.*(?:ستركشر|استراكشر)/i.test(s)?'structureSash':/ستركشر|استركشر|ستراكشر|استراكشر|structur/i.test(s)?'structure':/مدخل|entrance/i.test(s)?'entrance':/باب|door/i.test(s)?'door':/سحاب|slid/i.test(s)?'sliding':/قلاب|tilt/i.test(s)?'tilt':/مفصل|hing/i.test(s)?'hinged':/ثابت|fixed/i.test(s)?'fixed':'';
 const option=(v)=>INS[v]||v||'؟';
 const options=(values,v)=>'<option value="">—</option>'+Object.entries(values).map(([k,label])=>`<option value="${e(k)}"${k===v?' selected':''}>${e(label)}</option>`).join('');
 const mixedUnits=savedLines?.some(l=>l.spec?.dimensionUnit==='mm');
 const cols=['رقم النافذة (SR) / تكرار',mixedUnits?'العرض':'العرض (سم)',mixedUnits?'الارتفاع':'الارتفاع (سم)','القسم','العدد','نوع البند','الطبقة الخارجية','الطبقة الوسطى (ثلاثي)','الطبقة الداخلية / نوع المفرد','حمام','الوصف النهائي','سبيسر (مم)','U-INSERT','الإجراءات'];
 pane.innerHTML=`<div class="glass-entry-head"><span lang="en" dir="ltr">GLASS ORDER</span><h2>مقاسات الزجاج${mixedUnits?'':' (سم)'}</h2></div><details class="glass-guide"><summary>دليل الإدخال</summary><p>اكتب <bdi>1 + 1</bdi> للمزدوج، و<bdi>1 + 1 + 1</bdi> للثلاثي، وعددًا واحدًا مثل <bdi>2</bdi> للمفرد. «+ قطعة» يكرر الرقم مع علامة التكرار ويفرغ خانات المقاس. ${mixedUnits?'وحدة العرض والارتفاع مكتوبة تحت كل قياس؛ احتفظنا بوحدة البند السابق.':'وحدات العرض والطول بالسنتيمتر، والسبيسر بالمليمتر.'}</p></details><div class="glass-entry-actions"><button type="button" class="btn" data-glass-add="double">+ بند مزدوج</button><button type="button" class="btn" data-glass-add="single">+ بند مفرد</button><button type="button" class="btn" data-glass-add="triple">+ بند ثلاثي</button></div><div class="glass-entry-actions glass-file-actions"><button type="button" class="btn" data-glass-template>تحميل قالب Excel</button><button type="button" class="btn" data-glass-file-button="xls">استيراد Excel</button><button type="button" class="btn" data-glass-export>تصدير المقاسات Excel</button><input type="file" data-glass-file hidden><span data-glass-file-message role="status"></span></div><section data-glass-file-review class="glass-file-review" hidden></section><div class="glass-swipe-help" id="glass-swipe-help"><strong>كل بند في سطر واحد</strong><span>مرّر الجدول أفقيًا لرؤية باقي الأعمدة.</span></div><p class="material-qty-status" data-qty-status role="status" hidden></p><div class="glass-grid-scroll" tabindex="0" role="region" aria-label="جدول مقاسات الزجاج" aria-describedby="glass-swipe-help"><table class="glass-grid"><thead><tr>${cols.map(k=>`<th scope="col" dir="auto">${e(k)}</th>`).join('')}</tr></thead><tbody></tbody></table></div><p class="material-alert" data-glass-warnings role="status" hidden></p><div class="glass-preview-actions"><button type="button" class="btn" data-glass-preview>معاينة طلب الزجاج</button><button type="button" class="btn" data-glass-draft-pdf>تنزيل مسودة PDF</button><span data-glass-pdf-status role="status"></span></div><section class="glass-sheet" data-glass-sheet hidden></section>`;
 bucket.append(pane);
 const tbody=pane.querySelector('tbody'),sheet=pane.querySelector('[data-glass-sheet]'),warnings=pane.querySelector('[data-glass-warnings]');
 const rows=()=>[...tbody.rows];
 const measurementRows=()=>rows().filter(r=>r.hasAttribute('data-glass-row'));
 const sourceLines=new WeakMap();
 const legacyFields=()=>rows().some(r=>r.hasAttribute('data-legacy-glass'));
 const rawOf=row=>Object.fromEntries([...row.querySelectorAll('[data-g]')].map(x=>[x.dataset.g,x.type==='checkbox'?x.checked:x.value]));
 const blurb=(d,q)=>q?.kind==='single'?`مفرد: ${option(d.inner)}`:q?.kind==='double'?`مزدوج: خارجي ${option(d.outer)} + داخلي ${option(d.inner)}`:q?.kind==='triple'?`ثلاثي: خارجي ${option(d.outer)} + وسط ${option(d.middle)} + داخلي ${option(d.inner)}`:'—';
 const notice=(d,q)=>{const n=Math.max(Number(materialNumber(d.width)),Number(materialNumber(d.height)));return n>250&&(q?.kind==='single'?[d.inner]:q?.kind==='double'?[d.inner]:q?.kind==='triple'?[d.outer,d.middle,d.inner]:[]).includes('frosted');};
 const sr=d=>[d.serial.trim(),d.mark.trim()].filter(Boolean).join(' ');
 const spacing=d=>[d.spacerA,d.spacerB].filter(Boolean).map(x=>Number(materialNumber(x))===22?'20':String(Number(materialNumber(x))||x)).join(' + ');
 const validLength=(x,unit)=>/^\d{1,6}(?:\.\d{1,2})?$/.test(materialNumber(x).trim())&&Number(materialNumber(x))>0&&Number(materialNumber(x))<=(unit==='mm'?100000:10000);
 const validSpacer=x=>/^\d{1,2}(?:\.\d)?$/.test(materialNumber(x).trim())&&Number(materialNumber(x))>0;
 const check=(d,q,unit='cm')=>!d.serial.trim()||sr(d).length>130?'أدخل رقم البند وعلامة التكرار إن وجدت.':!d.opening?'اختر نوع البند.':!validLength(d.width,unit)||!validLength(d.height,unit)?(unit==='mm'?'أدخل العرض والطول بالمليمتر لهذا البند.':'أدخل العرض والطول بالسنتيمتر.'):!q||!q.balanced?'اكتب عدد قطع متساويًا في كل طبقة، مثل 2 + 2.':d.opening==='structureSash'&&q.kind!=='single'?'درفة الاستراكشر تحتاج زجاجًا مفردًا.':!d.inner||q.kind!=='single'&&!d.outer||q.kind==='triple'&&!d.middle?'أكمل اختيارات طبقات الزجاج.':q.kind!=='single'&&!validSpacer(d.spacerA)||q.kind==='triple'&&!validSpacer(d.spacerB)?'أدخل مقاس السبيسر بالمليمتر.':q.kind==='double'&&d.opening==='door'&&![20,22].includes(Number(materialNumber(d.spacerA)))?'سبيسر الباب المزدوج 20 أو 22 مم.':'';
 let noteVisible=false;
 function runPreview(){
  const groups=new Map(),totals={single:0,double:0,triple:0};let unresolved=0;
  for(const row of measurementRows()){
   const d=previewRaw(row),q=parseQty(d.count);if(check(rawOf(row),q,unitOf(row))){unresolved++;continue;}
   const gkey=JSON.stringify([q.kind,q.kind==='single'?d.inner:d.outer,q.kind==='triple'?d.middle:'',q.kind!=='single'?d.inner:'',q.kind==='single'?'':spacing({...d,spacerB:q.kind==='triple'?d.spacerB:''})]);
   const [kind,o,m,i,sp]=JSON.parse(gkey);if(!groups.has(gkey))groups.set(gkey,{kind,o,m,i,sp,lines:[]});groups.get(gkey).lines.push({d,q});totals[q.kind]+=q.n;
  }
  const selected=pane.closest('form')?.elements.order?.selectedOptions[0];const num=selected?.value?(selected.dataset.orderCode||selected.textContent):'';
  const chip=(v,dark)=>`<span class="glass-chip${dark?' glass-chip-dark':''}" dir="auto">${e(option(v))}</span>`;
  const summary=Object.entries(totals).filter(([,n])=>n).map(([k,n])=>`${n} ${k==='single'?'قطعة مفردة':k==='double'?'وحدة مزدوجة':'وحدة ثلاثية'}`).join('، ');
  sheet.innerHTML=`<header><span lang="en" dir="ltr">GLASS ORDER</span><h3>معاينة طلب خامات الزجاج</h3><p>${num?`رمز الطلبية: <bdi>${e(num)}</bdi> · `:''}المقاسات بالسنتيمتر (العرض × الطول)</p></header>${unresolved?`<p class="material-alert">بنود غير مكتملة: ${unresolved}. أكملها قبل الإرسال.</p>`:''}${groups.size?`<div class="glass-result-scroll"><table class="glass-result"><thead><tr>${['رقم النافذة','العرض','الارتفاع','القسم','العدد','الوصف','سبيسر','U-INSERT'].map(k=>`<th scope="col">${k}</th>`).join('')}</tr></thead>${[...groups.values()].map(g=>`<tbody><tr class="glass-band"><th colspan="8" scope="rowgroup">${g.kind==='single'?'مفرد: ':g.kind==='double'?'مزدوج: خارجي ':'ثلاثي: خارجي '}${chip(g.o,g.kind!=='triple'||g.o!==g.i)}${g.m?` + وسط ${chip(g.m,false)}`:''}${g.i?` + داخلي ${chip(g.i,false)}`:''}${g.sp?` | سبيسر <bdi>${e(g.sp)}</bdi>`:''}</th></tr>${g.lines.map(({d,q})=>`<tr>${[sr(d),d.width,d.height,d.section,d.count,blurb(d,q)+(d.bath?' (حمام)':''),g.sp||'—',d.u?'✓':'—'].map(x=>`<td><bdi>${e(x)}</bdi></td>`).join('')}</tr>`).join('')}</tbody>`).join('')}</table></div><p class="glass-totals">الإجمالي: ${e(summary)}</p>`:'<p>أكمل مقاسات بند واحد على الأقل لعرض المعاينة.</p>'}`;
 }
 const unitOf=row=>sourceLines.get(row)?.spec?.dimensionUnit||'cm';
 const toCm=x=>{const str=materialNumber(x).trim();if(!/^\d{1,6}(?:\.\d{1,2})?$/.test(str))return x;return String(Number(str)/10);};
 const previewRaw=row=>{const d=rawOf(row);return unitOf(row)==='mm'?{...d,width:toCm(d.width),height:toCm(d.height)}:d;};
 function paintWarnings(){const list=measurementRows().map(previewRaw).filter(d=>notice(d,parseQty(d.count))).map(d=>`البند ${sr(d)||'الحالي'}: الزجاج المثلج يتجاوز 250 سم. يُستبدل بمرمل (Sandblast) بعد المراجعة.`);warnings.textContent=list.join(' • ');warnings.hidden=list.length===0;if(noteVisible)runPreview();pane.querySelectorAll('[data-glass-add],[data-glass-duplicate]').forEach(b=>b.disabled=rows().length>=30);}
 function add(kind='double',initial={},after=null,saved=null){
  if(rows().length>=30)return;
  const last=measurementRows().reduce((n,r)=>Math.max(n,parseInt(rawOf(r).serial)||0),0);
  const d={serial:String(last+1),count:qty[kind],spacerA:kind==='single'?'':'16',spacerB:kind==='triple'?'16':'',...initial};
  const row=document.createElement('tr');row.dataset.glassRow='';if(saved)sourceLines.set(row,saved);
  const dimUnit=unitOf(row)==='mm'?'مم':'سم';
  const input=(key,label,attr='')=>`<input data-g="${key}" aria-label="${e(label)}" value="${e(d[key]??'')}" ${attr}>`;
  const select=(key,label,map)=>`<select data-g="${key}" aria-label="${e(label)}">${options(d[key]&&!Object.hasOwn(map,d[key])?{...map,[d[key]]:d[key]}:map,d[key])}</select>`;
  const cb=(key,label)=>`<input type="checkbox" data-g="${key}" aria-label="${e(label)}"${d[key]?' checked':''}>`;
  const act=(tag,text)=>`<button type="button" class="btn" data-glass-${tag}>${text}</button>`;
  const contents=[`<div class="glass-pair">${input('serial','رقم البند (SR)','required maxlength="120"')}${input('mark','علامة التكرار','maxlength="9"')}</div>`,input('section','القسم','maxlength="100" dir="auto"'),select('opening','نوع البند',openings),input('width','العرض ('+dimUnit+')','required inputmode="decimal"')+(mixedUnits?'<small class="request-edit-unit">مم</small>':''),input('height','الطول ('+dimUnit+')','required inputmode="decimal"')+(mixedUnits?'<small class="request-edit-unit">مم</small>':''),input('count','العدد','required maxlength="28"'),select('outer','الطبقة الخارجية',outer),select('middle','الطبقة الوسطى',any),select('inner','الطبقة الداخلية / نوع المفرد',kind==='double'?INS:any),cb('bath','حمام'),'<span class="glass-description"></span>',`<div class="glass-pair">${input('spacerA','السبيسر الأول (مم)','inputmode="decimal"')}${input('spacerB','السبيسر الثاني (مم)','inputmode="decimal"')}</div>`,`<label class="glass-u">${cb('u','U-INSERT')}<span aria-hidden="true">✓</span></label>`,`<div class="glass-row-actions">${act('duplicate','+ قطعة')}${act('remove','حذف')}</div>`];
  row.innerHTML=[0,3,4,1,5,2,6,7,8,9,10,11,12,13].map(j=>contents[j]).map((x,i)=>`<td data-col="${e(cols[i])}">${x}</td>`).join('');
  if(after)after.after(row);else tbody.append(row);
  const get=k=>row.querySelector(`[data-g="${k}"]`);
  const lock=(k,locked)=>{get(k).disabled=locked;};
  const changeList=(k,map,fallback)=>{const g=get(k),v=g.value||fallback||'';if(g.dataset.mode!==Object.keys(map).join('|')){g.innerHTML=options(map,Object.hasOwn(map,v)?v:'');g.dataset.mode=Object.keys(map).join('|');}};
  let priorKind=kind,priorOpening='';
  function refresh(reason){
   const q=parseQty(get('count').value),k=q?.kind,op=get('opening').value,kindChanged=!!k&&k!==priorKind;
   if(reason==='count'&&k)get('count').value=materialNumber(get('count').value).trim().split(/\s*\+\s*/).join(' + ');
   if(kindChanged)priorKind=k;
   const innerMap=k==='double'?INS:any,storedInner=saved?.spec?.[kind==='single'?'outer':'inner'];
   changeList('inner',storedInner&&k===kind&&!Object.hasOwn(innerMap,storedInner)?{...innerMap,[storedInner]:storedInner}:innerMap);
   if(k==='double'&&spacerFor[op]&&(reason==='opening'||reason==='count'&&kindChanged||reason==='initial'&&!d.opening)){get('spacerA').value=spacerFor[op];}
   if(k==='double'&&op&&op!=='door'&&spacerFor[op])get('spacerA').value=spacerFor[op];
   if(k==='triple'&&(!saved&&reason==='initial'||reason==='count'||reason==='opening')){if(!get('spacerA').value||kindChanged||op==='entrance'&&priorOpening!==op)get('spacerA').value='16';if(!get('spacerB').value||kindChanged)get('spacerB').value='16';if(op==='entrance'&&!get('middle').value)get('middle').value='sandblast';if(op==='entrance'&&!get('inner').value&&get('outer').value)get('inner').value=get('outer').value;}
   if(k==='triple'&&op==='entrance'&&reason==='outer'&&!get('inner').value)get('inner').value=get('outer').value;
   if(k&&get('bath').checked&&!(saved&&reason==='initial')){const layer=get(k==='triple'?'middle':'inner');if(!/^(?:frosted|dabos clear|دبوس|مثلج|مثلّج|sand\s*blast|مرمل|مرمّل)(?:$|\s|\()/i.test(layer.value))layer.value='frosted';}
   get('inner').setAttribute('aria-label',k==='single'?'نوع الزجاج المفرد':'الطبقة الداخلية / نوع المفرد');
   lock('outer',!k||k==='single');lock('middle',k!=='triple');lock('inner',!k);lock('spacerA',!k||k==='single');lock('spacerB',k!=='triple');
   get('spacerA').readOnly=k==='double'&&!!spacerFor[op]&&op!=='door';
   get('u').checked=k==='double'&&(op==='structure'||saved?.spec?.uInsert==='yes'&&(op===saved.spec.opening||reason==='initial'));lock('u',true);
   const desc=row.querySelector('.glass-description');desc.title=desc.textContent=blurb(rawOf(row),q)+(get('bath').checked?' (حمام)':'');
   priorOpening=op;paintWarnings();
  }
  row.addEventListener('input',ev=>{const key=ev.target.dataset.g;if(['width','height','serial','mark'].includes(key))paintWarnings();});
  row.addEventListener('change',ev=>{const key=ev.target.dataset.g;if(key==='section'){if(bathHint.test(get('section').value))get('bath').checked=true;if(!get('opening').value)get('opening').value=guess(get('section').value);refresh('opening');return;}if(key==='opening'&&get('opening').value==='structureSash')get('count').value='1';refresh(key);});
  row.querySelector('[data-glass-duplicate]').onclick=()=>{const src=rawOf(row);const nr=add(parseQty(src.count)?.kind||'double',{...previewRaw(row),mark:'"',width:'',height:''},row);nr?.querySelector('[data-g=width]').focus();};
  row.querySelector('[data-glass-remove]').onclick=()=>{row.remove();if(!rows().length)add();paintWarnings();};
  const qtyInput=get('count');materialQtyControls(qtyInput,{label:'عدد وحدات الزجاج',status:qtyStatus(),read:value=>{const q=parseQty(value);return q?.balanced?q:null;},format:(parsed,step)=>{
   const mode=parsed?.kind||priorKind,n=parsed?Math.max(1,Math.min(1000000,parsed.n+step)):1;return Array({single:1,double:2,triple:3}[mode]||2).fill(String(n)).join(' + ');
  },invalid:'اكتب عددًا صحيحًا ومتساويًا للطبقات، مثل 2 + 2 للمزدوج.',advance:parsed=>nextGlassQuantityRow(row,parsed.kind)});
  refresh('initial');return row;
 }
 function nextGlassQuantityRow(row,kind){
  const next=row.nextElementSibling;
  if(next){focusQuantityRow(next.querySelector(next.hasAttribute('data-legacy-glass')?'[data-legacy-name]':'[data-g=section]'));return;}
  if(rows().length>=30){quantityHelp(qtyStatus(),'الحدّ 30 بندًا. لم يُحفظ الطلب.');return;}
  const added=add(kind||'double');focusQuantityRow(added?.querySelector('[data-g=section]'));
 }
 pane.querySelectorAll('[data-glass-add]').forEach(b=>b.onclick=()=>{const r=add(b.dataset.glassAdd);r?.querySelector('[data-g=section]').focus();});
 function addLegacy(saved){
  const row=document.createElement('tr');row.className='request-edit-legacy';row.dataset.legacyGlass='';sourceLines.set(row,saved);
  row.innerHTML=`<td colspan="14"><div class="request-edit-legacy-fields"><label>بند زجاج سابق (بدون مقاسات مسجلة)<input data-legacy-name aria-label="اسم بند الزجاج السابق" required maxlength="120" value="${e(saved.name)}"></label><label>العدد<input data-legacy-qty aria-label="عدد بند الزجاج السابق" required inputmode="numeric" value="${e(saved.qty)}"></label><button type="button" class="btn" data-legacy-remove>حذف</button></div></td>`;
  tbody.append(row);row.querySelector('button').onclick=()=>{row.remove();if(!rows().length)add();paintWarnings();};
  materialQtyControls(row.querySelector('[data-legacy-qty]'),{...countOptions(false),label:'عدد بند الزجاج السابق',status:qtyStatus(),advance:()=>nextGlassQuantityRow(row,'double')});
 }
 const getLines=()=>rows().map((row,i)=>{
  const saved=sourceLines.get(row),note=saved?.note?{note:saved.note}:{};
  if(row.hasAttribute('data-legacy-glass'))return {name:row.querySelector('[data-legacy-name]').value,qty:row.querySelector('[data-legacy-qty]').value,...note};
  const d=rawOf(row),q=parseQty(d.count),unit=unitOf(row),error=check(d,q,unit);if(error)throw Error(`البند ${sr(d)||i+1}: ${error}`);
  const spec={serial:sr(d),width:d.width,height:d.height,dimensionUnit:unit,glazing:q.kind,opening:d.opening,room:d.bath?'bathroom':'ordinary',outer:q.kind==='single'?d.inner:d.outer};
  if(q.kind!=='single')Object.assign(spec,{inner:d.inner,spacerA:d.spacerA});if(q.kind==='double')spec.uInsert=d.u?'yes':'no';if(q.kind==='triple')Object.assign(spec,{middle:d.middle,spacerB:d.spacerB});if(d.section.trim())spec.section=d.section.trim();return {name:saved?.name||'زجاج',qty:String(q.n),spec,...note};
 });
 const selectedCode=()=>{const order=pane.closest('form').elements.order;if(!order.value)throw Error('اختر رمز الطلبية أولًا.');return order.selectedOptions[0].dataset.orderCode||order.selectedOptions[0].textContent;};
 const workbookExport=pane.querySelector('[data-glass-export]');
 workbookExport.onclick=async()=>{const out=pane.querySelector('[data-glass-file-message]');workbookExport.disabled=true;try{const code=selectedCode();if(legacyFields())throw Error('هناك بنود زجاج قديمة دون مقاسات مسجلة. صدّر المقاسات من طلب يحتوي على بنود مقاسة فقط.');getLines();const data=measurementRows().map(previewRaw).map(d=>{const mode=parseQty(d.count)?.kind;return [d.serial,d.section,d.opening,Number(materialNumber(d.width)),Number(materialNumber(d.height)),d.count,mode==='single'?'':d.outer,mode==='triple'?d.middle:'',mode==='single'?'':d.inner,mode==='single'?d.inner:'',d.bath?'نعم':'',mode==='single'?'':d.spacerA,mode==='triple'?d.spacerB:'',d.u?'U-INSERT':'',d.mark];});const mod=await import('/glass-import.mjs');await mod.glassTemplate(glassDeskCoatings,data,code);out.textContent='';}catch(err){out.textContent=err.message;}finally{workbookExport.disabled=false;}};
 const draftPdf=pane.querySelector('[data-glass-draft-pdf]'),draftPdfStatus=pane.querySelector('[data-glass-pdf-status]');
 draftPdf.onclick=async()=>{try{const code=selectedCode(),lines=getLines().map((line,i)=>({...line,warning:!rows()[i].hasAttribute('data-legacy-glass')&&notice(previewRaw(rows()[i]),parseQty(rawOf(rows()[i]).count))}));draftPdfStatus.textContent='';await downloadMaterialRecord(draftPdf,{category:'glass',code,lines,requestSupplier:pane.closest('form').elements.requestSupplier?.selectedOptions[0]?.value?pane.closest('form').elements.requestSupplier.selectedOptions[0].textContent:''},{title:'مسودة طلب خامات الزجاج',status:'مسودة غير مرسلة',fileTitle:'مسودة طلب خامات'});}catch(err){draftPdfStatus.textContent=err.message;}};
 pane.querySelector('[data-glass-preview]').onclick=()=>{noteVisible=!noteVisible;sheet.hidden=!noteVisible;if(noteVisible){runPreview();sheet.scrollIntoView({block:'start'});}};
 const file=pane.querySelector('[data-glass-file]'),fileMessage=pane.querySelector('[data-glass-file-message]'),fileReview=pane.querySelector('[data-glass-file-review]');
 const importer=()=>import('/glass-import.mjs');let seq=0;
 const setFileStatus=text=>{fileMessage.textContent=text;};
 const canon=x=>poKey(x).replace(/\bgrey\b/g,'gray');
 const glassValue=(input,map)=>{
  const v=canon(input);if(!v)return '';
  const exact=Object.keys(map).find(k=>canon(k)===v||canon(map[k])===v);if(exact)return exact;
  const alias=/^(?:c|clear|شفاف)(?:$|\s|\()/.test(v)?'clear':/^(?:f|frosted|dabos|مثلج|دبوس)(?:$|\s|\()/.test(v)?'frosted':/^(?:sand\s*blast|مرمل)(?:$|\s|\()/.test(v)?'sandblast':'';
  return alias&&Object.hasOwn(map,alias)?alias:'';
 };
 const openingValue=(text,where)=>{
  const v=canon(text);if(v==='slide')return 'sliding';
  return Object.keys(openings).find(x=>canon(x)===v||canon(openings[x])===v)||guess(text)||guess(where||'');
 };
 const template=pane.querySelector('[data-glass-template]');
 template.onclick=async()=>{template.disabled=true;try{await (await importer()).glassTemplate(glassDeskCoatings);}catch(err){setFileStatus(err.message);}finally{template.disabled=false;}};
 pane.querySelectorAll('[data-glass-file-button]').forEach(button=>button.onclick=()=>{file.value='';file.accept='.xlsx,.xls';file.click();});
 file.onchange=async()=>{const f=file.files[0];if(!f)return;const token=++seq;fileReview.hidden=true;fileReview.replaceChildren();setFileStatus('جارٍ قراءة الملف على هذا الجهاز…');try{
  const result=await (await importer()).glassReadFile(f);if(token!==seq||!pane.isConnected)return;
  const order=pane.closest('form').elements.order;
  const orderMismatch=()=>result.orderCode&&order.value&&canon(result.orderCode)!==canon(order.selectedOptions[0].dataset.orderCode||order.selectedOptions[0].textContent);
  const converted=result.rows.map((r,i)=>{
   const count=String(r.qty??'').trim(),q=parseQty(count),k=q?.kind;
   const section=String(r.section??'').trim(),sr=String(r.item??'').trim();
   let opening=openingValue(r.otype,section),spacerA=r.spacer||'',spacerB=r.spacer2||'';
   const hasU=/^(?:u[- ]?insert|شوكو)$/i.test(r.specs||'');
   if(hasU&&k==='double'&&!opening)opening='structure';
   const mismatch=k==='double'&&!!spacerA&&!!spacerFor[opening]&&opening!=='door'&&Number(materialNumber(spacerA))!==Number(spacerFor[opening]);
   if(mismatch)opening='';
   if(!spacerA&&k!=='single')spacerA=k==='triple'?'16':spacerFor[opening]||'';
   if(!spacerB&&k==='triple')spacerB='16';
   const outerV=glassValue(r.outer,outer),midV=glassValue(r.mid,any),innerV=glassValue(k==='single'?r.single:r.inner,k==='double'?INS:any);
   const bath=r.bath===true||/^(1|yes|true|نعم|x)$/i.test(r.bath||'')||bathHint.test(section);
   const flags=[mismatch?'السبيسر لا يطابق نوع البند؛ راجع النوع قبل الإرسال.':'',(r.outer&&!outerV||r.mid&&!midV||((k==='single'?r.single:r.inner)&&!innerV))?'نوع طبقة غير معروف. اختره من القائمة.':'',r.specs&&!hasU?'الملف فيه ملاحظات عامة؛ لم تُنقل.':'',hasU&&k!=='double'?'U-INSERT لا ينطبق على هذا البند.':''].filter(Boolean);
   return {flags,row:{serial:sr.slice(0,120),mark:String(r.mark??'').slice(0,9),section:section.slice(0,100),count,opening,width:r.w||'',height:r.h||'',outer:outerV,middle:midV,inner:innerV,bath,spacerA,spacerB}};
  });
  fileReview.innerHTML=`<h3>مراجعة البنود المقروءة</h3><p>تُضاف إلى المسودة فقط، ولا تُرسل تلقائيًا.</p>${result.warning?`<p class="material-alert">${e(result.warning)}</p>`:''}${result.orderCode?`<p>رمز الطلبية في الملف: <bdi>${e(result.orderCode)}</bdi></p>`:''}<ol>${converted.map(({row:d,flags})=>`<li><bdi>${e(sr(d)||'—')}</bdi> · <bdi>${e(d.width||'?')} × ${e(d.height||'?')}</bdi> · <bdi>${e(d.count||'?')}</bdi>${d.outer||d.inner?` · <bdi>${e(option(d.outer||d.inner))}</bdi>`:''}${flags.length?`<p>${e(flags.join(' '))}</p>`:''}</li>`).join('')}</ol><button type="button" class="btn" data-glass-confirm-file>إضافة إلى المسودة</button> <button type="button" class="btn" data-glass-cancel-file>إلغاء الاستيراد</button>`;
  fileReview.hidden=false;setFileStatus('');
  const reject=()=>{fileReview.hidden=true;fileReview.replaceChildren();};fileReview.querySelector('[data-glass-cancel-file]').onclick=reject;
  fileReview.querySelector('[data-glass-confirm-file]').onclick=()=>{
   if(orderMismatch()){setFileStatus('رمز الطلبية في الملف لا يطابق الطلبية المختارة. راجع الرمز أولاً.');return;}
   const current=rows(),blank=current.length===1&&!current[0].hasAttribute('data-legacy-glass')&&(()=>{const d=rawOf(current[0]);return !d.width&&!d.height&&!d.section&&!d.opening&&!d.outer&&!d.inner;})();
   if(current.length+converted.length-(blank?1:0)>30){setFileStatus('ستنقل هذه العملية أكثر من 30 بندًا. قلّل البنود أولاً.');return;}
   if(blank)current[0].remove();const seen=new Set(measurementRows().map(row=>rawOf(row).serial.trim()));
   for(const {row:d} of converted){if(d.serial&&seen.has(d.serial)&&!d.mark)d.mark='"';if(d.serial)seen.add(d.serial);add(parseQty(d.count)?.kind||'double',d);}
   reject();setFileStatus(`أُضيف ${converted.length} بند إلى المسودة. راجع المقاسات والألوان قبل الإرسال.`);
  };
 }catch(err){if(token===seq&&pane.isConnected)setFileStatus(err.message);}};
 if(savedLines){for(const l of savedLines){
  if(!l.spec){addLegacy(l);continue;}
  const d=l.spec,n={single:1,double:2,triple:3}[d.glazing],srParts=d.serial.match(/^(.*\S) ("+|'|مكرر)$/u);
  add(d.glazing,{serial:srParts?.[1]||d.serial,mark:srParts?.[2]||'',section:d.section||'',width:d.width,height:d.height,count:Array(n).fill(String(l.qty)).join(' + '),opening:d.opening,outer:d.glazing==='single'?'':d.outer,middle:d.middle||'',inner:d.glazing==='single'?d.outer:d.inner,bath:d.room==='bathroom',spacerA:d.spacerA||'',spacerB:d.spacerB||'',u:d.uInsert==='yes'},null,l);
 }}else add();
 const draftValues=()=>measurementRows().map(rawOf).filter(d=>d.width||d.height||d.section||d.outer||d.inner||d.opening).map(d=>{
   const keys=['serial','mark','section','opening','width','height','count','outer','middle','inner','spacerA','spacerB'];const v=Object.fromEntries(keys.flatMap(k=>d[k]?.trim()?[[k,d[k].trim()]]:[]));
   if(parseQty(d.count)?.kind==='single'&&v.inner){v.single=v.inner;delete v.inner;}if(d.bath)v.bath='yes';if(d.u)v.uInsert='yes';return v;
 });
 return {pane,update:paintWarnings,read:getLines,draftValues};
}

// Keep the real select and its existing validation/change handlers. The list only chooses actual enabled options.
const materialFindable='#materials-request-form select:is([data-profile-select],[data-g],[name=profileSupplier],[name=requestSupplier])';
let materialPicker=null,materialPickerSeq=0;
const materialSearchKey=v=>materialNumber(String(v??'')).normalize('NFKD').toLowerCase().replace(/\p{M}|ـ/gu,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/\s+/g,' ').trim();
function closeMaterialPicker(returnFocus=false){const m=materialPicker;if(!m)return;materialPicker=null;m.wrap.remove();m.select.setAttribute('aria-expanded','false');m.select.removeAttribute('aria-controls');if(returnFocus&&m.select.isConnected&&!m.select.disabled)m.select.focus({preventScroll:true});}
function openMaterialPicker(select,typed=''){
 if(select.disabled||!select.isConnected||materialPicker?.select===select)return;
 closeMaterialPicker();const id=`material-search-${++materialPickerSeq}`;
 const label=select.getAttribute('aria-label')||select.labels?.[0]?.childNodes[0]?.textContent?.trim()||'الخامات';
 const wrap=document.createElement('div');wrap.className='material-filter-picker';wrap.dir='rtl';wrap.innerHTML=`<label for="${id}">بحث: ${e(label)}</label><input type="search" id="${id}" placeholder="اكتب جزءًا من الاسم أو الكود" autocomplete="off" role="combobox" aria-expanded="true" aria-autocomplete="list" aria-controls="${id}-list" dir="auto"><div id="${id}-list" role="listbox" aria-label="${e(label)}"></div><p role="status" hidden>لا توجد نتائج مطابقة.</p>`;document.body.append(wrap);
 const input=wrap.querySelector('input'),list=wrap.querySelector('[role=listbox]'),status=wrap.querySelector('p');let results=[],active=-1;
 const place=()=>{if(!select.isConnected||select.disabled){closeMaterialPicker();return;}const r=select.getBoundingClientRect(),v=window.visualViewport,viewLeft=v?.offsetLeft??0,viewTop=v?.offsetTop??0,vw=v?.width??innerWidth,vh=v?.height??innerHeight;const w=Math.min(vw-16,Math.max(r.width,Math.min(286,vw-16))),left=Math.max(viewLeft+8,Math.min(viewLeft+vw-w-8,r.right-w));const after=viewTop+vh-r.bottom-8,before=r.top-viewTop-8;const above=after<200&&before>after;
  wrap.style.width=w+'px';wrap.style.left=left+'px';list.style.maxHeight=Math.max(60,Math.min(242,(above?before:after)-78))+'px';const h=wrap.getBoundingClientRect().height;wrap.style.top=Math.max(viewTop+7,Math.min(viewTop+vh-h-7,above?r.top-h-4:r.bottom+4))+'px';};
 const emphasize=(index,scroll=false)=>{active=index;for(const [i,item] of [...list.children].entries())item.classList.toggle('active',i===index);if(index>=0){const item=list.children[index];input.setAttribute('aria-activedescendant',item.id);if(scroll){if(item.offsetTop<list.scrollTop)list.scrollTop=item.offsetTop;if(item.offsetTop+item.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=item.offsetTop+item.offsetHeight-list.clientHeight;}}else input.removeAttribute('aria-activedescendant');};
 const paint=()=>{const tokens=materialSearchKey(input.value).split(' ').filter(Boolean);results=[...select.options].filter(o=>!o.disabled&&!o.parentElement.disabled&&tokens.every(t=>materialSearchKey(o.label+' '+o.value).includes(t)));list.innerHTML=results.map((o,i)=>`<div id="${id}-result-${i}" role="option" data-option="${i}" aria-selected="${o.selected}">${e(o.label)}</div>`).join('');status.hidden=results.length!==0;const current=results.findIndex(o=>o.selected&&o.value);emphasize(current>=0?current:tokens.length&&results.length?0:-1);place();};
 const pick=i=>{const o=results[i];if(!o||o.disabled||o.parentElement?.disabled||!select.contains(o)||select.disabled)return;const change=select.selectedIndex!==o.index;select.selectedIndex=o.index;closeMaterialPicker(true);if(change){select.dispatchEvent(new Event('input',{bubbles:true}));select.dispatchEvent(new Event('change',{bubbles:true}));}};
 input.oninput=paint;input.onkeydown=ev=>{if(ev.key==='Escape'){ev.stopPropagation();ev.preventDefault();closeMaterialPicker(true);}else if(ev.key==='Tab'){closeMaterialPicker(true);}else if(ev.key==='Enter'){ev.preventDefault();if(active>=0)pick(active);}else if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){ev.preventDefault();if(results.length)emphasize(active<0?(ev.key==='ArrowDown'?0:results.length-1):(active+(ev.key==='ArrowDown'?1:-1)+results.length)%results.length,true);}};
 list.onpointerdown=ev=>{if(ev.pointerType==='mouse')ev.preventDefault();};list.onclick=ev=>{const o=ev.target.closest('[data-option]');if(o)pick(Number(o.dataset.option));};
 materialPicker={wrap,select,place};select.setAttribute('aria-expanded','true');select.setAttribute('aria-controls',id+'-list');input.value=typed;paint();input.focus({preventScroll:true});place();
}
document.addEventListener('pointerdown',ev=>{const select=ev.target.closest?.(materialFindable);if(materialPicker&&!materialPicker.wrap.contains(ev.target)&&materialPicker.select!==select)closeMaterialPicker();if(select&&!select.disabled&&ev.button===0){ev.preventDefault();openMaterialPicker(select);}},true);
document.addEventListener('click',ev=>{const select=ev.target.closest?.(materialFindable);if(select&&!select.disabled){ev.preventDefault();openMaterialPicker(select);}},true);
document.addEventListener('keydown',ev=>{const select=ev.target.closest?.(materialFindable);if(!select||select.disabled||ev.ctrlKey||ev.metaKey||ev.isComposing)return;if(ev.key==='Enter'||ev.key===' '||ev.key==='ArrowDown'||ev.key==='ArrowUp'){ev.preventDefault();openMaterialPicker(select);}else if(!ev.altKey&&ev.key.length===1){ev.preventDefault();openMaterialPicker(select,ev.key);}},true);
document.addEventListener('scroll',ev=>{if(materialPicker&&!materialPicker.wrap.contains(ev.target))materialPicker.place();},true);window.addEventListener('resize',()=>materialPicker?.place());window.visualViewport?.addEventListener('resize',()=>materialPicker?.place());

function requestForm(customer,orderId=focusedOrder,preferredType,editing=null){
 const previousOrder=focusedOrder,previousSubpage=subpage;
 const eligible=editing?[{id:editing.order,code:editing.code}]:(state.requestOrders??[]).filter(o=>(!customer||o.customerId===customer.id)&&(!orderId||o.id===orderId));
 if(!eligible.length){notice=customer?'لا توجد لهذا العميل طلبية مفتوحة تقبل طلب خامات. أضف له طلبية أولاً.':'لا توجد طلبية مفتوحة تقبل طلب خامات. أضف طلبية عميل أولاً أو اطلب من المبيعات تسجيلها.';return render();}
 const accountByOrder=new Map(eligible.map(o=>[o.id,state.actor.role==='management'?(state.orders.find(x=>x.id===o.id)?.customer||customer?.name||''):'']));
 const codes=new Map();eligible.forEach(o=>codes.set(o.code,(codes.get(o.code)||0)+1));
 const fields='<div class="material-request-context request-top-fields">'+formSelect(state.actor.role==='management'&&section==='aluminum'?'كود العميل / الطلبية':'رمز الطلبية','order',eligible.map(o=>[o.id,(codes.get(o.code)>1?o.code+(accountByOrder.get(o.id)?' · '+accountByOrder.get(o.id):'')+' · '+o.id.slice(-6):o.code)]),eligible.length===1?eligible[0].id:'')+(state.actor.role==='management'&&section==='aluminum'?'<label>اسم العميل<input name="requestCustomerName" readonly aria-label="اسم العميل" placeholder="يظهر بعد اختيار الكود" dir="auto"></label>':'')+choice('نوع الخامات','category',supplierTypes().map(k=>[k,`خامات ${types[k]}`]))+'</div><p class="material-qty-status" data-form-qty-status role="status" hidden></p><div data-material-lines></div><button type="button" class="btn" data-add-material>+ إضافة بند خامات</button>';
 const title=editing?'تعديل طلب الخامات':customer?`طلب خامات داخلي · ${customer.name}`:'طلب خامات داخلي',revision=state.revision,draftDivision=section;
 requestPage=true;
 root.innerHTML=`<div class="material-request-shell"><header class="desk-top material-request-top">${brand()}${previewMark()}<button type="button" class="btn po-request-header-back" data-request-back>العودة ${icon('requests')}</button></header><main class="material-request-main" aria-labelledby="material-request-title"><form class="fields material-request-form" id="materials-request-form"><h1 id="material-request-title" tabindex="-1">${e(title)}</h1><p class="material-request-intro">${editing?'عدّل البنود في الطلب الحالي واحفظ. سيبقى قيد المراجعة، ولن يُعاد إلى الفني أو يُنشأ أمر شراء.':(draftDivision==='aluminum'?'اختر نوع الخامات لهذه الطلبية: الألمنيوم، الزجاج، أو الإكسسوارات.':e(types[draftDivision]))+' أضف الأصناف ثم أرسل الطلب للمراجعة.'}</p>${fields}${!editing&&state.actor.owner&&draftDivision==='aluminum'?'<button type="button" class="btn" data-import-po-draft>معاينة ملف بنود</button>':''}<p class="error" role="alert" hidden></p><div class="actions po-request-actions"><button class="btn primary">${editing?'حفظ التعديلات':'إرسال للمراجعة'}</button><button type="button" class="btn" data-request-cancel>إلغاء</button></div></form></main></div>`;
 const f=root.querySelector('#materials-request-form'),bucket=f.querySelector('[data-material-lines]'),kind=f.elements.category,plus=f.querySelector('[data-add-material]'),error=f.querySelector('[role=alert]');
 if(supplierTypes().includes(preferredType))kind.value=preferredType;
 if(editing){kind.disabled=true;f.elements.order.disabled=true;f.classList.add("is-request-edit");}
 const vendors=state.actor.role==='management'?(state.supplierChoices??[]).filter(v=>v.category==='aluminum'):[];
 const bySupplier=vendors.length>0,aluminumRows=new WeakMap();
 const materialRows=()=>[...bucket.querySelectorAll('[data-material-row]')];
 const quantityStatus=f.querySelector('[data-form-qty-status]');
 const focusMaterialStart=(row)=>{if(!row)return;const first=row.dataset.materialCategory==='aluminum'?row.querySelector('[data-profile-select]'):row.querySelector('[name=accessoryType], [data-mat-field=name]');focusQuantityRow(first&&!first.disabled?first:row.querySelector('[data-mat-field=qty]'));};
 let glassEditor=null;
 let supplierId=editing?.category==='aluminum'?editing.supplierId||'':'',defaultColor=editing?.category==='aluminum'?editing.lines.find(l=>l.spec&&l.spec.colorManual!=='yes')?.spec.color||'':'';
 const editingVendor=editing?.supplierId&&!(state.supplierChoices??[]).some(v=>v.id===editing.supplierId&&v.category===editing.category);
 const missingVendor=editingVendor?[[editing.supplierId,'المورد السابق (غير متاح للاختيار من جديد)']]:[];
 const aluminumPanel=document.createElement('section');aluminumPanel.className='glass-entry aluminum-entry';
 aluminumPanel.innerHTML='<div class="glass-entry-head"><span lang="en" dir="ltr">ALUMINUM</span><h2>بنود خامات الألمنيوم</h2></div><div data-al-workshop></div><p id="al-grid-hint" class="al-grid-hint">كل بند في سطر واحد <span>· مرّر الجدول أفقيًا على الشاشة الصغيرة.</span></p><div class="glass-grid-scroll al-grid-scroll" role="region" aria-label="جدول بنود الألمنيوم" aria-describedby="al-grid-hint" tabindex="0"><table class="glass-grid aluminum-grid"><thead><tr><th scope="col">بند</th><th scope="col">نوع البند / القطاع</th><th scope="col">العدد</th><th scope="col">اللون</th><th scope="col">كود البند</th><th scope="col">إجراء</th></tr></thead><tbody></tbody></table></div><p class="material-alert" data-al-hint role="status" hidden></p>';
 const aluminumBody=aluminumPanel.querySelector('tbody'),alHint=aluminumPanel.querySelector('[data-al-hint]');
 const accessoryPanel=document.createElement('section');accessoryPanel.className='glass-entry accessory-entry';
 accessoryPanel.innerHTML='<div class="glass-entry-head"><span lang="en" dir="ltr">ACCESSORIES</span><h2>بنود الإكسسوارات</h2></div><p id="accessory-grid-hint" class="al-grid-hint">كل بند في سطر واحد <span>· مرّر الجدول أفقيًا على الشاشة الصغيرة.</span></p><div class="glass-grid-scroll al-grid-scroll" role="region" aria-label="جدول الإكسسوارات" aria-describedby="accessory-grid-hint" tabindex="0"><table class="glass-grid accessory-grid"><thead><tr><th scope="col">بند</th><th scope="col">نوع الإكسسوار</th><th scope="col">اسم الإكسسوار</th><th scope="col">العدد</th><th scope="col">إجراء</th></tr></thead><tbody></tbody></table></div>';
 const accessoryBody=accessoryPanel.querySelector('tbody');
 const sharedCatalog=()=>{const al=state.materialRules?.aluminum;return bySupplier?(supplierId?catalogItems(supplierId):[]):[...new Map((al?.products??[]).map(p=>[JSON.stringify([poKey(p.code),poKey(p.name)]),p])).values()];};
 const workshop=attachWorkshopSearch(aluminumPanel.querySelector('[data-al-workshop]'),sharedCatalog,{requiresSupplier:()=>bySupplier&&!supplierId});
 const supplierWrap=document.createElement('div');supplierWrap.className='request-shared-fields';
 const topBar=document.createElement('div');topBar.className='request-shared-top';f.querySelector('.material-request-context').append(topBar);topBar.append(supplierWrap);
 const nonAlSelections=editing?.supplierId?{[editing.category]:editing.supplierId}:{};const defaultColorInput=document.createElement('input');defaultColorInput.name='defaultColor';defaultColorInput.maxLength=130;defaultColorInput.setAttribute('list','al-material-colors');defaultColorInput.setAttribute('aria-label','اللون لكل البنود');defaultColorInput.dir='auto';
 const colorWrap=document.createElement('label');colorWrap.textContent='اللون لكل البنود';colorWrap.append(defaultColorInput);topBar.append(colorWrap);
 const supplierField=(name,options,selected)=>{const html=formSelect('المورد لكل البنود',name,options,selected);return editing?html.replace(' required','').replace('<option value="">اختر</option>','<option value="">غير محدد</option>'):html;};
 const aluminumSupplier=document.createElement('div');if(bySupplier||editing?.category==='aluminum'&&missingVendor.length)aluminumSupplier.innerHTML=supplierField('profileSupplier',[...vendors.map(v=>[v.id,v.name]),...missingVendor],supplierId);
 const requestSupplier=()=>kind.value==='aluminum'?supplierId:nonAlSelections[kind.value]||'';
 const eligibleVendors=category=>state.actor.role==='management'?(state.supplierChoices??[]).filter(v=>v.category===category):[];
 const renderSharedFields=()=>{const cat=kind.value;topBar.hidden=!['aluminum','glass','accessory'].includes(cat);if(topBar.hidden){supplierWrap.replaceChildren();return;}colorWrap.hidden=cat!=='aluminum';defaultColorInput.value=defaultColor;
  const options=[...eligibleVendors(cat).map(v=>[v.id,v.name]),...missingVendor];if(!options.length){const hint=document.createElement('p');hint.className='sub';hint.textContent=state.actor.role==='management'?'لا يوجد مورد مسجّل لهذه الخامة. يحدد المورد عند المراجعة.':'يحدّد المورد عند المراجعة حسب صلاحية الإدارة.';supplierWrap.replaceChildren(hint);return;}
  if(cat==='aluminum'){supplierWrap.replaceChildren(aluminumSupplier);return;}
  supplierWrap.innerHTML=supplierField('requestSupplier',options,nonAlSelections[cat]);const pick=supplierWrap.querySelector('select');pick.onchange=()=>{nonAlSelections[cat]=pick.value;};
 };
 defaultColorInput.oninput=()=>{defaultColor=defaultColorInput.value;syncAluminumRows();};
 const supplierControl=aluminumSupplier.querySelector('select');
 if(supplierControl){supplierControl.required=!editing;supplierControl.onchange=()=>{supplierId=supplierControl.value;for(const row of materialRows())aluminumRows.get(row)?.rebind();workshop.reset();syncAluminumRows();};}
 function syncAluminumRows(){
  if(kind.value!=='aluminum')return;
  materialRows().forEach((row,i)=>{
   const {color,manual}=aluminumRows.get(row);
   row.querySelector('[data-al-shared]').hidden=manual.checked;
   if(!manual.checked&&color.value!==defaultColor){color.value=defaultColor;if(i>0)delete color.dataset.manualTyped;}
   color.readOnly=!manual.checked;
   color.setAttribute('aria-label',manual.checked?'اللون الخاص':'اللون العام من أعلى الجدول');color.title=color.getAttribute('aria-label');
   color.removeAttribute('list');
  });
  const notes=[...new Set(materialRows().map(row=>row.querySelector('[data-profile-hint]').textContent).filter(Boolean))];alHint.hidden=!notes.length;alHint.textContent=notes.join(' · ');
 }
 const saveDraftButton=Array.isArray(state.glassDrafts)&&!editing?document.createElement('button'):null;
 if(saveDraftButton){saveDraftButton.type='button';saveDraftButton.className='btn';saveDraftButton.textContent='مراجعة وحفظ كمسودة';saveDraftButton.hidden=true;f.querySelector('.primary').before(saveDraftButton);saveDraftButton.onclick=()=>{
  if(kind.value!=='glass'||!glassEditor)return;const order=f.elements.order.value;
  if(state.glassDrafts.some(d=>d.order===order)){error.textContent='فيه مسودة محفوظة لهذه الطلبية. افتحها من قائمة مسودات الزجاج لتعديلها.';error.hidden=false;return;}
  openGlassDraft(order,{unit:'',supplierId:requestSupplier(),lines:glassEditor.draftValues()});
 };}
 const finish=()=>{requestPage=false;if(!attemptRefresh()){render();void load(true);}};
 const cancel=()=>{if(!busy){closeMaterialPicker();finish();}};f.querySelector('[data-request-cancel]').onclick=cancel;root.querySelector('[data-request-back]').onclick=cancel;
 const importButton=f.querySelector('[data-import-po-draft]');if(importButton)importButton.onclick=()=>importAlDraft({eligible,put:(order,rows)=>{
  f.elements.order.value=order;kind.value='aluminum';switchMaterialCategory();aluminumBody.replaceChildren();lists();defaultColor=rows[0]?.color??'';defaultColorInput.value=defaultColor;for(const raw of rows)add(raw);
 }});
 f.onsubmit=async ev=>{ev.preventDefault();if(busy)return;busy=true;const submit=f.querySelector('.primary');submit.disabled=true;error.hidden=true;
  try{const x=Object.fromEntries(new FormData(f));const cat=kind.value,chosen=requestSupplier();const lines=cat==='glass'?glassEditor.read():materialRows().map(row=>{const vals=Object.fromEntries([...row.querySelectorAll('[data-mat-field]')].filter(v=>!v.disabled).map(v=>[v.dataset.matField,v.type==='checkbox'?(v.checked?'yes':'no'):v.value]));const {name,qty,...spec}=vals;const hasSpec=(cat==='aluminum'&&(!row.dataset.legacyPlain||spec.sku||spec.color||spec.colorManual==='yes')||cat==='accessory'&&spec.accessoryType.trim());return {name,qty,...(row.dataset.originalNote?{note:row.dataset.originalNote}:{}),...(hasSpec?{spec}:{})};});
   const manualColors=cat==='aluminum'?[defaultColor,...[...bucket.querySelectorAll('[name=color]')].filter(v=>v.dataset.manualTyped===v.value).map(v=>v.value)].filter(Boolean):[];
   const supplierPatch=editing?((chosen||null)===(editing.supplierId||null)?{}:{supplierId:chosen||null}):chosen?{supplierId:chosen}:{};
   const command=editing?{type:'editRequest',request:editing.id}:{type:'request',order:x.order,category:cat};
   const next=await api('/api/action',{...command,lines,division:draftDivision,revision,...supplierPatch,...(cat==='aluminum'?{baseColor:defaultColor}:{})});const remembered=rememberManualColors(manualColors);state=next;section=next.division;tab='requests';subpage=editing?previousSubpage:'';focusedOrder=editing?previousOrder:orderId||'';notice=editing?'تم حفظ التعديلات على نفس طلب الخامات.':remembered?'حُفظت العملية وأصبحت متاحة للحسابات المخوّلة.':'حُفظ الطلب؛ لم تُحفظ اقتراحات الألوان في هذا المتصفح.';busy=false;finish();
   if(editing)[...root.querySelectorAll('[data-a=edit-request]')].find(b=>b.dataset.id===editing.id)?.focus({preventScroll:false});
  }catch(err){error.textContent=err.message;error.hidden=false;error.scrollIntoView({block:'nearest'});}finally{busy=false;submit.disabled=false;}
 };
 const add=(raw={})=>{const category=kind.value,al=category==='aluminum',acc=category==='accessory';const group=document.createElement(al||acc?'tr':'fieldset');group.className=al?'aluminum-row':acc?'accessory-row':'material-row';group.dataset.materialRow='';group.dataset.materialCategory=category;if(raw.note)group.dataset.originalNote=raw.note;if(raw.legacyPlain)group.dataset.legacyPlain='1';
 if(al){
  const input=(key,label,seed='',props='')=>`<input name="${key}" data-mat-field="${key}" aria-label="${e(label)}" value="${e(seed)}" ${props}>`;
  group.innerHTML=`<th scope="row" data-material-legend></th><td data-al-col="sector"><div class="al-sector-controls"><select data-profile-select aria-label="القطاع (الكود أو الاسم)" required></select><div data-custom-profile hidden>${input('name','اسم الصنف اليدوي',raw.name??'','placeholder="اسم الصنف" maxlength="130" dir="auto"')}</div></div><span data-profile-hint></span></td><td data-al-col="qty">${input('qty','العدد',raw.qty??'1','required inputmode="decimal" dir="ltr"')}</td><td data-al-col="color"><div class="al-color-controls">${input('color','اللون',raw.color??'','maxlength="180" dir="auto"')}<small data-al-shared>لكل البنود</small><label class="al-color-manual" title="اكتب لونًا مختلفًا لهذا البند"><input type="checkbox" data-mat-field="colorManual" name="colorManual" aria-label="اكتب لونًا مختلفًا لهذا البند"><span>لون مختلف</span></label></div></td><td data-al-col="sku">${input('sku','كود البند',raw.sku??'','maxlength="130" dir="auto" readonly placeholder="—"')}</td><td data-al-col="action"><button type="button" class="btn" data-remove-material title="إزالة البند">إزالة</button></td>`;
  aluminumBody.append(group);
 }else if(acc){
  group.innerHTML='<th scope="row" data-material-legend></th><td><input name="accessoryType" data-mat-field="accessoryType" maxlength="120" aria-label="نوع الإكسسوار" placeholder="مثال: مقبض" dir="auto"></td><td><input name="name" data-mat-field="name" maxlength="120" aria-label="اسم الإكسسوار" required dir="auto"></td><td><input name="qty" data-mat-field="qty" aria-label="العدد" value="1" required inputmode="numeric" dir="ltr"></td><td><button type="button" class="btn" data-remove-material>إزالة</button></td>';
  group.querySelector('[name=name]').value=raw.name??'';group.querySelector('[name=accessoryType]').value=raw.accessoryType??'';group.querySelector('[name=qty]').value=raw.qty??'1';
  accessoryBody.append(group);
 }else{
  group.innerHTML=`<legend data-material-legend></legend><div class="material-grid">${matInput('الصنف','name',raw.name??'','required')+matInput('الكمية','qty',raw.qty??'1','required inputmode="numeric"')}</div><button type="button" class="btn" data-remove-material>إزالة البند</button>`;
  bucket.append(group);
 }
  const get=(k)=>group.querySelector(`[name="${k}"]`);
  if(category==='aluminum'){
   const sku=get('sku'),name=get('name'),color=get('color'),manual=get('colorManual');
   const select=group.querySelector('[data-profile-select]'),custom=group.querySelector('[data-custom-profile]'),hint=group.querySelector('[data-profile-hint]');
   let choices=[],pending={name:raw.name,sku:raw.sku},selectedMode='',pendingMode='import';
   const match=(p,want)=>poKey(p.name)===poKey(want.name)&&(!want.sku||poKey(p.code)===poKey(want.sku));
   const setPick=(value,want={})=>{
    const picked=value!==''&&value!=='manual'?choices[Number(value)]:null;
    custom.hidden=value!=='manual';name.required=!custom.hidden;sku.readOnly=custom.hidden;
    name.value=editing&&picked&&want.name?want.name:picked?.name??(custom.hidden?'':want.name??'');sku.value=editing&&picked&&want.name?(want.sku??''):picked?.code??(custom.hidden?'':want.sku??'');
    selectedMode=value==='manual'?'manual':picked?'catalog':'';
   };
   const wantedCatalogMismatch=(mode,supplied,choice)=>mode==='import'&&supplied&&choice==='manual';
   const paint=(want={},mode='',changed=false)=>{
    choices=sharedCatalog();select.disabled=!editing&&bySupplier&&!supplierId;
    select.innerHTML='<option value="">'+(select.disabled?'اختر المورد أعلى الجدول':'اختر القطاع')+'</option>'+choices.map((p,i)=>`<option value="${i}">${e(p.code?p.code+' / '+p.name:p.name)}</option>`).join('')+'<option value="manual">صنف غير موجود في القائمة (يدوي)</option>';
    const matches=choices.map((p,i)=>want.name&&match(p,want)?i:-1).filter(i=>i!==-1);
    const supplied=!!(want.name||want.sku);
    const choice=select.disabled?'':mode==='manual'?'manual':matches.length===1?String(matches[0]):supplied&&mode==='import'?'manual':'';
    select.value=choice;setPick(choice,want);
    hint.textContent=editing&&changed&&wantedCatalogMismatch(mode,supplied,choice)?'الصنف غير موجود في كتالوج هذا المورد. راجع الاسم والكود قبل الحفظ.':select.disabled?'اختر المورد أعلى الجدول.':changed&&supplied&&mode==='catalog'&&!choice?'القطاع السابق غير مطابق لهذا المورد. اختره من جديد.':bySupplier&&!choices.length?'لا توجد قطاعات مسجّلة لهذا المورد. يمكنك إدخال الصنف يدويًا.':'';
   };
   const initial=!!(pending.name||pending.sku);paint(pending,initial?'import':'');if(!select.disabled)pending={};
   aluminumRows.set(group,{color,manual,rebind(){
    const fromFile=!!(pending.name||pending.sku);
    const want=fromFile?pending:{name:name.value,sku:sku.value},mode=fromFile?pendingMode:selectedMode;
    if(!supplierId&&(fromFile||selectedMode==='manual')){pending=want;pendingMode=mode;}
    paint(want,editing&&want.name&&mode==='catalog'?'import':mode,true);if(!select.disabled)pending={};
   }});
   manual.checked=raw.colorManual==='yes'||raw.color!==undefined&&raw.color!==defaultColor;color.value=manual.checked?(raw.color??''):defaultColor;
   color.oninput=()=>{color.dataset.manualTyped=color.value;};
   manual.onchange=()=>{if(!manual.checked){color.value=defaultColor;delete color.dataset.manualTyped;}syncAluminumRows();if(manual.checked)color.focus();};
   select.onchange=()=>{setPick(select.value);pending={};};
  }
  materialQtyControls(group.querySelector('[data-mat-field=qty]'),{...countOptions(al),label:'عدد البند',status:quantityStatus,advance:()=>{
   if(group.nextElementSibling){focusMaterialStart(group.nextElementSibling);return;}
   if(materialRows().length>=30){quantityHelp(quantityStatus,'الحدّ 30 بندًا. لم يُحفظ الطلب.');return;}
   focusMaterialStart(add());
  }});
  group.querySelector('[data-remove-material]').onclick=()=>{if(materialRows().length>1){group.remove();
   recount();}};recount();return group;
 };
 const recount=()=>{const rows=[...bucket.querySelectorAll('[data-material-row]')];rows.forEach((r,i)=>{r.querySelector('[data-material-legend]').textContent=`بند ${i+1}`;r.querySelector('[data-remove-material]').hidden=rows.length===1;});plus.disabled=rows.length>=30;syncAluminumRows();};
 const lists=()=>{bucket.querySelectorAll('datalist').forEach(el=>el.remove());const options=[...new Set(allColorSuggestions().filter(Boolean))].map(x=>`<option value="${e(x)}"></option>`).join('');bucket.insertAdjacentHTML('afterbegin',`<datalist id="al-material-colors">${options}</datalist>`);};
 const startCategory=()=>{renderSharedFields();const glass=kind.value==='glass';if(saveDraftButton)saveDraftButton.hidden=!glass;plus.hidden=glass;if(importButton)importButton.hidden=kind.value!=='aluminum';f.classList.toggle('has-glass-entry',glass);f.classList.toggle('has-aluminum-entry',kind.value==='aluminum');if(kind.value==='aluminum'){if(aluminumPanel.parentNode!==bucket)bucket.append(aluminumPanel);if(!aluminumBody.rows.length)add();}else if(kind.value==='accessory'){if(accessoryPanel.parentNode!==bucket)bucket.append(accessoryPanel);if(!accessoryBody.rows.length)add();}else if(glass){if(glassEditor)bucket.append(glassEditor.pane);else glassEditor=glassDeskEditor(bucket,editing?.lines);glassEditor.update();}else if(!materialRows().length)add();};
 for(const option of f.elements.order.options){option.dataset.orderCode=eligible.find(o=>o.id===option.value)?.code??'';}
 const updateAccount=()=>{if(f.elements.requestCustomerName)f.elements.requestCustomerName.value=accountByOrder.get(f.elements.order.value)||customer?.name||'';if(kind.value==='glass')glassEditor?.update();};
 f.elements.order.addEventListener('change',updateAccount);updateAccount();
 const categoryDrafts=new Map();let lastMaterialCategory=kind.value;
 function switchMaterialCategory(){
  if(kind.value===lastMaterialCategory)return;
  if(!['aluminum','accessory'].includes(lastMaterialCategory))categoryDrafts.set(lastMaterialCategory,[...bucket.querySelectorAll('[data-material-row]')]);
  bucket.replaceChildren();quantityHelp(quantityStatus,'');lastMaterialCategory=kind.value;lists();
  const draft=categoryDrafts.get(lastMaterialCategory);if(draft?.length)bucket.append(...draft);startCategory();
  if(importButton)importButton.hidden=kind.value!=='aluminum';error.hidden=true;error.textContent='';recount();
 }
 kind.onchange=switchMaterialCategory;plus.onclick=()=>add().scrollIntoView({block:'nearest'});lists();
 if(editing&&kind.value!=='glass'){
  // Attach the correct tbody before recounting/prefilling so the first load does not add a blank item.
  if(kind.value==='aluminum')bucket.append(aluminumPanel);if(kind.value==='accessory')bucket.append(accessoryPanel);
  for(const l of editing.lines)add({...l.spec,name:l.name,qty:String(l.qty),note:l.note,legacyPlain:!l.spec});
 }
 startCategory();f.querySelector('h1').focus({preventScroll:true});
}
function importAlDraft({eligible,put}){
 if(!state.actor.owner||section!=='aluminum')return;
 dlg.innerHTML=`<div class="fields order-details"><h2>معاينة بنود ملف الطلب</h2><p>اختياري: ملف JSON يحوي customerCode وlines، دون أسعار. راجع البنود ثم انقلها إلى طلب خامات جديد. هذا يستبدل البنود غير المحفوظة في المحرر فقط؛ لا يُعدّل طلبًا محفوظًا ولا يُنشئ أمر شراء هنا.</p><label>ملف البنود<input type="file" accept=".json,application/json" data-po-file></label><p role="status"></p><div data-import-review></div><div class="actions"><button type="button" class="btn primary" data-copy-draft disabled>استخدام البنود في المسودة</button><button type="button" class="btn" data-close>إلغاء</button></div></div>`;
 const file=dlg.querySelector('[data-po-file]'),notice=dlg.querySelector('[role=status]'),review=dlg.querySelector('[data-import-review]'),apply=dlg.querySelector('[data-copy-draft]');
 dlg.querySelector('[data-close]').onclick=()=>closeWorkspaceScreen();showWorkspaceScreen();let importRead=0;
 file.onchange=async()=>{const seq=++importRead;apply.disabled=true;apply.onclick=null;review.replaceChildren();notice.textContent='';try{
  const f=file.files[0];if(!f||f.size>24000)throw Error('اختر ملف JSON لا يتجاوز ٢٤ كيلوبايت.');const data=draftLines(JSON.parse(await f.text()));if(seq!==importRead||!review.isConnected||!dlg.open)return;
  const related=data.customerCode?state.orders.filter(x=>poKey(x.code)===poKey(data.customerCode)):[];
  const destinations=o=>[...new Set(state.groups.filter(g=>g.order===o.id&&g.meta?.destination).map(g=>g.meta.destination))];
  const panelText=related.length?`<p>رمز عميل مستخدم في النظام: اختر الطلبية المقصودة بالاسم ومعرّف الطلبية المنفصل.</p><ul>${related.map(o=>`<li>${e(o.code)} · ${e(o.customer)} · ${e(destinations(o).join('، ')||'لا توجد وجهة مسجّلة')}</li>`).join('')}</ul>`:'';
  review.innerHTML=panelText+formSelect('الطلبية المستهدفة','draftOrder',eligible.map(o=>[o.id,`${o.code} · ${state.orders.find(x=>x.id===o.id)?.customer??''}${o.id?` · ${o.id.slice(-6)}`:''}`]))+`<ol class="po-line-list">${data.lines.map(l=>{const haveSku=!!l.sku&&catalogItems().some(p=>poKey(p.code)===poKey(l.sku)&&(!l.name||poKey(p.name)===poKey(l.name)));const haveColor=!!l.color&&allColorSuggestions().some(c=>poKey(c)===poKey(l.color));const n=materialNumber(l.qty);const flags=[!haveSku?'راجع كود الصنف':'',!haveColor?'راجع اللون':'',!/^\d+(?:\.\d{1,3})?$/.test(n)||+n<=0?'راجع الكمية':''].filter(Boolean);return `<li><strong>${e(l.name||'الاسم غير مسجّل')}</strong> · <bdi>${e(l.sku||'—')} / ${e(l.qty||'—')}</bdi> · ${e(l.color||'اللون غير مسجّل')}${flags.length?`<p>${e(flags.join('، '))}</p>`:''}</li>`;}).join('')}</ol><p>المورد والوجهة يُحددان عند إنشاء أمر الشراء الداخلي بعد المراجعة، وليس من الملف.</p>`;
  notice.textContent=`${data.lines.length} بندًا. لن تُرسل المسودة قبل تأكيدك في محرر الطلب.`;const target=review.querySelector('[name=draftOrder]');target.onchange=()=>{apply.disabled=!target.value;};apply.onclick=()=>{if(!target.value)return;const order=target.value;closeWorkspaceScreen();put(order,data.lines);};
 }catch(err){if(seq===importRead)notice.textContent=err instanceof SyntaxError?'الملف ليس JSON صالحًا.':err.message;}};
}

function materialRequestAction(label,full,kind,id){return `<button class="btn" type="button" title="${e(full)}" aria-label="${e(full)}" data-a="${e(kind)}" data-id="${e(id)}">${e(label)}</button>`;}
const GLASS_DRAFT_LIMIT=100;
const GLASS_DRAFT_FIELDS={serial:120,mark:9,section:100,opening:70,width:16,height:16,count:32,outer:70,middle:70,inner:70,single:70,bath:3,spacerA:12,spacerB:12,uInsert:3,thickness:35};
function glassDraftText(s,limit){return typeof s==='string'&&s.length<=limit&&!/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(s);}
function glassDraftObject(o,allowed){return o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(x=>allowed.includes(x));}
function glassDraftPayload(v){
 return glassDraftObject(v,['unit','supplierId','lines'])&&['','cm','mm'].includes(v.unit)&&glassDraftText(v.supplierId,140)&&Array.isArray(v.lines)&&v.lines.length<=GLASS_DRAFT_LIMIT&&v.lines.every(l=>glassDraftObject(l,Object.keys(GLASS_DRAFT_FIELDS))&&Object.entries(l).every(([k,t])=>glassDraftText(t,GLASS_DRAFT_FIELDS[k]))&&Object.values(l).some(Boolean)&&(!l.bath||l.bath==='yes')&&(!l.uInsert||l.uInsert==='yes'));
}
function glassDraftArchive(list,orders){
 const seen=new Set();return Array.isArray(list)&&list.length<=250&&list.every(d=>{
  if(!glassDraftObject(d,['order','updated','unit','supplierId','lines'])||!glassDraftText(d.order,140)||seen.has(d.order)||!orders.some(o=>o.product==='aluminum'&&o.id===d.order)||typeof d.updated!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d.updated)||!glassDraftPayload({unit:d.unit,supplierId:d.supplierId,lines:d.lines}))return false;
  seen.add(d.order);return true;
 });
}

async function glassPreparePhoto(file){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>20*1024*1024)throw Error('اختار JPG أو PNG أو WebP، لحد 20 ميجابايت للصورة الواحدة. لو الصورة HEIC افتحها وصدّرها JPG أولًا.');
 const bitmap=await createImageBitmap(file).catch(()=>null);
 if(!bitmap||!bitmap.width||!bitmap.height||bitmap.width*bitmap.height>50e6){bitmap?.close();throw Error('تعذّرت قراءة الصورة أو أبعادها كبيرة. جرّب قصّ الورقة أو خذ صورة جديدة.');}
 try{
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  for(const [edge,quality] of [[2600,.91],[2600,.82],[2200,.84],[1900,.8]]){
   const scale=Math.min(1,edge/Math.max(bitmap.width,bitmap.height));canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',quality));if(blob?.type==='image/jpeg'&&blob.size<=650*1024)return blob;
  }
 }finally{bitmap.close();}
 throw Error('تعذّر حفظ نسخة واضحة بالحجم المسموح. قصّ الورقة على صورتين بدل ضغطها أكثر.');
}
// Accept only a labeled table and complete rows. Do not infer unlabeled column order or units.
const chars=s=>s.normalize('NFKC').replace(/[٠-٩۰-۹]/gu,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)<1776?1632:1776))).replace(/[\u066b]/gu,'.').replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/gu,'');
function parseMeasuredTable(raw){
 if(typeof raw!=='string'||raw.length>5000)throw Error('حجم نتيجة القراءة غير صالح.');
 const s=chars(raw).trim().replace(/<think>\s*<\/think>/giu,' ').replace(/\s+/gu,' ').trim();
 const m=s.match(/^(حمامات|حمام|سحب|ثوابت|مفصلي|سكاي لايت)?\s*((?:(?:رقم\s+النافذة|العدد|W|H)\s+){4})([\d.\s+]+)$/u);
 if(!m)throw Error('أسماء الأعمدة أو ترتيبها غير واضح. راجع الصورة وأدخل القيم يدويًا.');
 const labels=m[2].trim().match(/رقم\s+النافذة|العدد|W|H/gu), columns=labels.map(k=>({'العدد':'count',W:'width',H:'height'})[k]??'serial');
 if(new Set(columns).size!==4)throw Error('عناوين الأعمدة مكررة أو ناقصة.');
 const items=m[3].trim().replace(/\s*\+\s*/gu,'+').split(/\s+/u);
 if(items.length<4||items.length>400||items.length%4)throw Error('صفّ غير كامل. راجع عدد الصفوف في الصورة.');
 const valid={serial:/^\d{1,6}$/u,width:/^\d{1,5}(?:\.\d{1,3})?$/u,height:/^\d{1,5}(?:\.\d{1,3})?$/u,count:/^\d{1,3}(?:\+\d{1,3}){0,2}$/u};
 const rows=[];
 for(let i=0;i<items.length;i+=4){
  const row={};for(let j=0;j<4;j++){const key=columns[j],v=items[i+j];if(!valid[key].test(v)||v.split('+').some(x=>!(Number(x)>0)))throw Error('قيمة غير واضحة في الصف '+(i/4+1)+'.');row[key]=v;}
  rows.push(row);
 }
 return {group:m[1]??'',rows,unit:'',reviewRequired:true};
}

const ocrKeys={serial:'رقم البند',width:'العرض W',height:'الارتفاع H',count:'العدد كما في الصورة'};
const ocrRules={serial:/^\d{1,6}$/u,width:/^\d{1,5}(?:\.\d{1,3})?$/u,height:/^\d{1,5}(?:\.\d{1,3})?$/u,count:/^\d{1,3}(?:\+\d{1,3}){0,2}$/u};
const ocrKey=r=>[r.serial??'',Number(r.width||0),Number(r.height||0),String(r.count??'').replace(/\s/gu,'')].join('|');
function glassLocalOcrReview(order,row){
 if(!state?.userAdmin||section!=='aluminum'||row?.order_id!==order)return;
 const target=state.orders.find(r=>r.id===order);if(!target)return;
 const imgUrl='/api/glass-measurements/image?'+new URLSearchParams({id:row.id});
 root.innerHTML=`<div class="material-request-shell glass-saved-draft-shell"><header class="desk-top material-request-top">${brand()}${previewMark()}<button type="button" class="btn" data-ocr-back>عودة إلى الصور</button></header><main class="material-request-main" id="glass-ocr-review"><section class="glass-draft-panel"><h1 tabindex="-1">مراجعة قراءة المقاسات</h1><p>الطلبية <bdi>${e(target.code)}</bdi> · صورة ${row.seq+1} من الدفعة</p><p>تُجرى القراءة خارج إدارة المصنع باستخدام قارئ Nuqta على جهاز محلي. لا تقرأ هذه الصفحة الصورة تلقائيًا ولا ترسلها لأي خدمة.</p></section><div class="glass-ocr-layout"><section class="glass-draft-panel"><h2>الصورة الأصلية</h2><img data-ocr-image alt="صورة المقاسات من الدفعة المختارة" src="${e(imgUrl)}"><p role="status" data-ocr-image-status>جارٍ فتح الصورة…</p><a href="${e(imgUrl)}" class="btn" download="glass-measurement-${row.seq+1}.jpg">تنزيل الصورة للقارئ المحلي</a></section><section class="glass-draft-panel"><h2>اقتراحات قابلة للتعديل</h2><label>ملف النص الناتج من القراءة المحلية<input type="file" accept=".txt,text/plain" data-ocr-file></label><p>لن تُفترض الوحدة أو السبيسر أو نوع الزجاج. تُمنع إضافة نفس المقاس والعدد للبند نفسه مرتين.</p><p data-ocr-status role="status">اختر ملف النص، ثم طابق كل بند تختاره مع الصورة.</p><table data-ocr-table hidden><thead><tr>${Object.values(ocrKeys).map(k=>`<th scope="col">${e(k)}</th>`).join('')}<th scope="col">استخدام البند</th></tr></thead><tbody></tbody></table><label class="glass-ocr-check"><input type="checkbox" data-ocr-confirm>تحققت من رقم الطلبية والبنود المختارة أمام الصورة.</label><button type="button" class="btn primary" data-ocr-use disabled>إضافة المختار إلى المسودة دون حفظ</button><p class="sub">ستنتقل إلى جدول المسودة. لا يُحفظ شيء إلا بالضغط على زر الحفظ في المسودة، ولا ترسل هذه الخطوة شيئًا للمورد.</p></section></div></main></div>`;
 const pane=root.querySelector('#glass-ocr-review'),tb=pane.querySelector('tbody'),table=pane.querySelector('table'),checker=pane.querySelector('[data-ocr-confirm]'),use=pane.querySelector('[data-ocr-use]'),image=pane.querySelector('[data-ocr-image]');
 let tok=0,ready=false,working=false;
 const status=(text,err=false)=>{const n=pane.querySelector('[data-ocr-status]');n.textContent=text;n.classList.toggle('error',err);};
 const list=()=>[...tb.rows].filter(tr=>tr.querySelector('[data-ocr-pick]').checked).map(tr=>Object.fromEntries([...tr.querySelectorAll('[data-ocr-field]')].map(input=>[input.dataset.ocrField,chars(input.value).trim().replace(/\s*\+\s*/gu,'+')])));
 const valid=rows=>rows.length&&rows.every(r=>Object.entries(r).every(([k,v])=>ocrRules[k].test(v)&&v.split('+').every(x=>Number(x)>0)))&&new Set(rows.map(ocrKey)).size===rows.length;
 const update=()=>{use.disabled=working||!ready||!checker.checked||!valid(list());};
 const edited=()=>{checker.checked=false;if(pane.querySelector('[data-ocr-status]').classList.contains('error'))status('راجع البنود المختارة أمام الصورة.');update();};
 const showImage=(ok)=>{ready=ok;pane.querySelector('[data-ocr-image-status]').textContent=ok?'':'تعذّر فتح الصورة. ارجع للقائمة وأعد المحاولة.';update();};
 image.onload=()=>showImage(true);image.onerror=()=>showImage(false);if(image.complete)showImage(image.naturalWidth>0);
 root.querySelector('[data-ocr-back]').onclick=()=>{if(!working){tok++;openGlassPhotoInbox();}};checker.onchange=update;
 pane.querySelector('[data-ocr-file]').onchange=async ev=>{
  const n=++tok,file=ev.target.files[0];tb.replaceChildren();table.hidden=true;checker.checked=false;update();if(!file)return;
  try{
   if(file.size>12000)throw Error('ملف القراءة أكبر من الحد.');const raw=await file.text();if(n!==tok||!pane.isConnected)return;
   const d=parseMeasuredTable(raw);d.rows.forEach((r,i)=>{const tr=tb.insertRow(),pick=document.createElement('input');pick.type='checkbox';pick.dataset.ocrPick='1';pick.setAttribute('aria-label','استخدام البند في السطر '+(i+1));pick.onchange=edited;
    for(const [k,label] of Object.entries(ocrKeys)){const val=document.createElement('input');val.type='text';val.dir='ltr';val.value=r[k];val.maxLength=24;val.dataset.ocrField=k;val.setAttribute('aria-label',`${label}، السطر ${i+1}`);val.oninput=()=>{pick.checked=false;edited();};const col=tr.insertCell();col.dataset.ocrLabel=label;col.append(val);}
    const col=tr.insertCell();col.dataset.ocrLabel='استخدام البند';col.append(pick);
   });table.hidden=false;status(`${d.rows.length} بند مقترح. صحح الخطأ واختر فقط البنود المطابقة.`);
  }catch(ex){if(n===tok&&pane.isConnected)status(ex.message,true);}
 };
 use.onclick=async()=>{
  const proposed=list();if(working||!ready||!checker.checked||!valid(proposed))return;working=true;update();
  try{
   const latest=await api('/api/workspace?division=aluminum');if(!pane.isConnected)return;
   if(!latest.userAdmin||!Array.isArray(latest.glassDrafts))throw Error('الجلسة لم تعد تملك صلاحية مراجعة الصور.');
   const prior=latest.glassDrafts.find(d=>d.order===order);
   if(!prior&&!latest.requestOrders?.some(r=>r.id===order))throw Error('الطلبية لم تعد متاحة للمسودة.');
   if(prior?.unit)throw Error('المسودة لها وحدة مسجلة، والقراءة لم تتحقق من الوحدة. راجع الوحدة وأضف البنود يدويًا.');
   const duplicates=new Set((prior?.lines??[]).map(ocrKey));
   if(proposed.some(r=>duplicates.has(ocrKey(r))))throw Error('يوجد بند مختار بنفس الرقم والمقاس والعدد في المسودة. ألغِ اختياره لتمنع التكرار.');
   if((prior?.lines.length??0)+proposed.length>GLASS_DRAFT_LIMIT)throw Error('إضافة البنود تتجاوز الحد الأقصى للمسودة.');
   state=latest;openGlassDraft(order,null,proposed);
  }catch(ex){if(pane.isConnected)status(ex.message,true);}finally{working=false;update();}
 };
 pane.querySelector('h1').focus({preventScroll:true});window.scrollTo(0,0);
}

function openGlassPhotoInbox(){
 if(!Array.isArray(state.glassDrafts)||section!=='aluminum'||busy)return;
 requestPage=true;
 const orders=new Map(state.orders.map(o=>[o.id,o]));
 const eligible=(state.requestOrders??[]).map(o=>[o.id,o.code]);
 const duplicates=new Map();eligible.forEach(([,c])=>duplicates.set(c,(duplicates.get(c)||0)+1));
 const orderLabel=(id,code)=>duplicates.get(code)>1?`${code} · ${orders.get(id)?.customer??''} · ${id.slice(-6)}`:code;
 const photoUrl=(path,params)=>'/api/glass-measurements/'+path+(params?'?'+new URLSearchParams(params):'');
 root.innerHTML=`<div class="material-request-shell glass-saved-draft-shell"><header class="desk-top material-request-top">${brand()}${previewMark()}<button type="button" class="btn" data-photo-back>عودة للزجاج</button></header><main class="material-request-main" id="glass-photo-inbox"><section class="glass-draft-panel"><h1 tabindex="-1">صور مقاسات الزجاج</h1><p class="glass-ocr-intro">بعد تجهيز النص بقارئ Nuqta المحلي، افتح «مراجعة النص المحلي» بجوار الصورة لمقارنة المقاسات قبل إضافتها إلى المسودة. لا توجد قراءة أو حفظ تلقائي.</p><p>ارفع صور أوراق المقاسات واربطها برمز الطلبية. الصور خاصة بمدير النظام ولا تُرسل للمورد أو لأي خدمة قراءة خارجية.</p><form class="fields" id="glass-photo-form">${formSelect('رمز الطلبية','order',eligible.map(([id,code])=>[id,orderLabel(id,code)]))}<label>صور المقاسات (حتى 4 صور لكل دفعة)<input type="file" name="photos" accept="image/jpeg,image/png,image/webp" multiple></label><p class="sub">JPG أو PNG أو WebP. راجع وضوح الأرقام في المعاينة قبل الحفظ.</p><div class="glass-photo-thumbset" data-photo-staging></div><p class="error" role="alert" data-photo-error hidden></p><p class="sub" role="status" data-photo-status></p><div class="actions"><button class="btn primary" type="submit" disabled>حفظ الصور للنسخ إلى المسودة</button></div></form></section><section class="glass-draft-panel" aria-labelledby="glass-inbox-title"><h2 id="glass-inbox-title">دفعات الصور المحفوظة</h2><p>الصور لا تتحول إلى بنود تلقائيًا. بعد الرفع بلّغ مساعدك برمز الطلبية في المحادثة، من غير ما تبعت الصور مرة تانية. البنود الناتجة تظل مسودة للمراجعة عندك.</p><div data-photo-rows role="region" aria-label="دفعات صور المقاسات"></div></section></main></div>`;
 const panel=root.querySelector('#glass-photo-inbox'),f=panel.querySelector('form'),input=f.elements.photos,stage=panel.querySelector('[data-photo-staging]'),rows=panel.querySelector('[data-photo-rows]'),save=f.querySelector('[type=submit]'),error=f.querySelector('[data-photo-error]'),status=f.querySelector('[data-photo-status]');
 let staged=[],blobs=[],seq=0,batch='',lock=false;
 const clear=()=>{for(const url of blobs)URL.revokeObjectURL(url);blobs=[];staged=[];stage.replaceChildren();save.disabled=true;};
 const err=(s='')=>{error.textContent=s;error.hidden=!s;};
 const back=()=>{if(lock)return;seq++;clear();requestPage=false;goToTab('requests',{anchor:'glass',focus:true});if(!attemptRefresh())void load(true);};
 root.querySelector('[data-photo-back]').onclick=back;
 async function response(resource,params,data){const res=await fetch(photoUrl(resource,params),{method:'POST',headers:{'X-CSRF-Token':state.csrf},...(data?{body:data}:{}),cache:'no-store'});const out=await res.json();if(!res.ok)throw Error(out.error||'تعذّر حفظ الإجراء.');return out;}
 const groups=imgRows=>{const map=new Map();for(const p of imgRows){if(!map.has(p.batch_id))map.set(p.batch_id,[]);map.get(p.batch_id).push(p);}return [...map.values()];};
 function putGallery(photoRows){
  const active=document.activeElement;const open=new Set([...rows.querySelectorAll('details[data-batch][open]')].map(x=>x.dataset.batch));
  rows.innerHTML=photoRows.length?groups(photoRows).map(set=>{
   const p=set[0],o=orders.get(p.order_id),hasDraft=state.glassDrafts.find(d=>d.order===p.order_id),canStart=eligible.some(([id])=>id===p.order_id),allDone=set.every(x=>x.done_ms!=null),code=o?orderLabel(o.id,o.code):'غير متاحة';
   const time=new Intl.DateTimeFormat('ar-SA-u-ca-gregory',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Riyadh'}).format(new Date(p.created_ms));
   return `<details class="glass-photo-batch" data-batch="${e(p.batch_id)}"${open.has(p.batch_id)?' open':''}><summary><strong>الطلبية <bdi>${e(code)}</bdi></strong><span>${set.length} صورة · ${allDone?'تم إدخال الدفعة في المسودة':'بانتظار إدخال المقاسات'}</span><time>${e(time)}</time></summary><div class="glass-photo-thumbset">${set.map((x,i)=>{const url=photoUrl('image',{id:x.id});return `<figure><details><summary>معاينة الصورة ${i+1}</summary><img loading="lazy" src="${e(url)}" alt="ورقة المقاسات ${i+1}"></details><a class="btn" href="${e(url)}" download="glass-measurement-${i+1}.jpg">تنزيل الصورة ${i+1}</a>${hasDraft||canStart?`<button type="button" class="btn" data-photo-ocr="${e(x.id)}">مراجعة النص المحلي ${i+1}</button>`:''}</figure>`;}).join('')}</div><div class="actions">${(hasDraft||canStart)?`<button type="button" class="btn" data-photo-open-draft>${hasDraft?'فتح المسودة وتعديلها':'بدء مسودة لهذه الطلبية'}</button>`:''}${!allDone&&hasDraft?.lines.length?'<button type="button" class="btn" data-photo-done>تسجيل إدخال هذه الدفعة في المسودة</button>':''}<button type="button" class="btn" data-photo-delete>حذف دفعة الصور</button><button type="button" class="btn" data-photo-confirm-delete hidden>تأكيد حذف الصور فقط</button></div><p class="error" role="alert" hidden></p></details>`;
  }).join(''):'<p class="sub">لا توجد صور مقاسات مرفوعة.</p>';
  for(const d of rows.querySelectorAll('details[data-batch]')){
   const order=photoRows.find(p=>p.batch_id===d.dataset.batch).order_id;
   const alert=d.querySelector('[role=alert]');const confirm=d.querySelector('[data-photo-confirm-delete]');d.querySelector('[data-photo-delete]').onclick=()=>{confirm.hidden=!confirm.hidden;};
   d.querySelectorAll('[data-photo-ocr]').forEach(b=>b.onclick=()=>{if(!lock){const file=photoRows.find(x=>x.id===b.dataset.photoOcr&&x.order_id===order&&x.batch_id===d.dataset.batch);if(!file)return;seq++;clear();glassLocalOcrReview(order,file);}});
   const draft=d.querySelector('[data-photo-open-draft]');if(draft)draft.onclick=()=>{if(!lock){seq++;clear();openGlassDraft(order);}};
   const change=async(resource,button)=>{if(lock)return;lock=true;button.disabled=true;alert.hidden=true;try{await response(resource,{batch:d.dataset.batch});await refresh();}catch(ex){alert.hidden=false;alert.textContent=ex.message;}finally{button.disabled=false;lock=false;}};
   confirm.onclick=()=>void change('remove',confirm);
   const done=d.querySelector('[data-photo-done]');if(done)done.onclick=()=>void change('complete',done);
  }
  if(active&&active.dataset?.batch)rows.querySelectorAll('details[data-batch]').forEach(d=>{if(d.dataset.batch===active.dataset.batch)d.querySelector('summary').focus();});
 }
 async function refresh(){try{const {rows:photos}=await api(photoUrl('inbox'));if(panel.isConnected)putGallery(photos);}catch(ex){if(panel.isConnected){rows.textContent='تعذّر تحميل دفتر الصور. '+ex.message;}}}
 input.onchange=async()=>{const n=++seq;clear();err();status.textContent='';const files=[...input.files];if(!files.length)return;
  if(files.length>4){err('اختار 4 صور أو أقل لكل دفعة.');return;}
  status.textContent='جارٍ تجهيز الصور على الجهاز…';
  try{const result=[];for(const p of files){result.push(await glassPreparePhoto(p));if(seq!==n)return;}
   staged=result;batch=crypto.randomUUID();staged.forEach((blob,i)=>{const path=URL.createObjectURL(blob);blobs.push(path);const figure=document.createElement('figure');figure.innerHTML=`<details><summary>معاينة الصورة ${i+1}</summary><img alt="معاينة ورقة المقاسات ${i+1}"></details>`;figure.querySelector('img').src=path;stage.append(figure);});
   save.disabled=false;status.textContent=`${staged.length} صورة جاهزة للحفظ. لم تُرفع بعد.`;
  }catch(ex){if(seq===n){status.textContent='';err(ex.message);}}
 };
 f.onsubmit=async ev=>{ev.preventDefault();if(lock||!staged.length||!f.elements.order.value)return;
  lock=true;err();const order=f.elements.order.value,code=f.elements.order.selectedOptions[0].textContent;save.disabled=true;input.disabled=true;f.elements.order.disabled=true;status.textContent='جارٍ حفظ الصور داخل إدارة المصنع…';
  try{const form=new FormData();staged.forEach(p=>form.append('photo',p,'measurement.jpg'));const result=await response('upload',{order,batch},form);
   status.textContent=`اتحفظت ${result.count} صورة للطلبية ${code}. لسه المقاسات ما اتدخلتش. بلّغ مساعدك برمز الطلبية في المحادثة.`;input.value='';clear();await refresh();
  }catch(ex){err(ex.message);status.textContent='';save.disabled=false;}finally{lock=false;input.disabled=false;f.elements.order.disabled=false;}
 };
 panel.querySelector('h1').focus({preventScroll:true});void refresh();
}

function glassDraftPanel(){
 if(!Array.isArray(state.glassDrafts)||subpage!=='glass')return '';
 const drafts=state.glassDrafts.filter(d=>!focusedOrder||focusedOrder===d.order);
 return `<section class="glass-draft-panel" aria-labelledby="glass-draft-list-title"><div class="actions" style="justify-content:space-between"><div><strong id="glass-draft-list-title">مسودات الزجاج المحفوظة</strong><div class="sub">خاصة بمدير النظام، ولا تدخل المراجعة أو أوامر الشراء.</div></div><div class="actions">${button('صور المقاسات','glass-photo-inbox')}${button('+ مسودة زجاج','glass-draft-new')}</div></div><div>${drafts.length?drafts.map(d=>{const o=state.orders.find(x=>x.id===d.order);return item(`الطلبية ${o?.code??''}`,`مسودة · ${d.lines.length} بندًا${d.unit?'':' · وحدة المقاس غير مؤكدة'}`,button('فتح وتعديل','glass-draft-open',d.order));}).join(''):'<p class="sub">لا توجد مسودات محفوظة هنا.</p>'}</div></section>`;
}
function openGlassDraft(order='',seedDraft=null,reviewRows=null){
 if(!Array.isArray(state.glassDrafts)||section!=='aluminum'||busy)return;
 const existing=seedDraft?null:state.glassDrafts.find(d=>d.order===order);
 const initial=existing??seedDraft??{unit:'',supplierId:'',lines:[]};
 const revision=state.revision;
 const eligible=(state.requestOrders??[]).filter(o=>o.id===order&&existing||!state.glassDrafts.some(d=>d.order===o.id));
 if(existing&&!eligible.some(o=>o.id===order)){const o=state.orders.find(v=>v.id===order);if(o)eligible.unshift(o);}
 const fileFeedback='اختياري: استورد ملف بيانات مسودة معدًّا سابقًا. الاستيراد يملأ الجدول فقط؛ لا يُحفظ إلا بالزر.';
 const map={serial:'رقم البند (SR)',mark:'علامة التكرار',section:'القسم',opening:'نوع البند',width:'العرض',height:'الطول',count:'العدد / الطبقات',outer:'الخارجية (مبدئيًا)',middle:'الوسطى',inner:'الداخلية',single:'الزجاج المفرد',bath:'حمام',spacerA:'السبيسر (مم)',spacerB:'السبيسر الثاني (مم)',uInsert:'U-INSERT',thickness:'السماكة (مم)'};
 const layers=[['clear','شفاف (Clear)'],['frosted','مثلج (Frosted)'],['sandblast','مرمل (Sandblast)'],...glassDeskCoatings.map(v=>[v,v])];
 const types=Object.entries({...state.materialRules?.glass?.openings,structure:'ستركشر',structureSash:'درفة استراكشر',door:'باب دبل جلاس'});
 const supplier=(state.supplierChoices??[]).filter(v=>v.category==='glass').map(v=>[v.id,v.name]);
 if(initial.supplierId&&!supplier.some(([k])=>k===initial.supplierId))supplier.push([initial.supplierId,'المورد السابق (لم يعد متاحًا)']);
 const select=(options,val,attrs='')=>`<select ${attrs}><option value="">غير محدد</option>${[...options,...(val&&!options.some(([k])=>k===val)?[[val,val]]:[])].map(([k,t])=>`<option value="${e(k)}"${k===val?' selected':''}>${e(t)}</option>`).join('')}</select>`;
 requestPage=true;
 root.innerHTML=`<div class="material-request-shell glass-saved-draft-shell"><header class="desk-top material-request-top">${brand()}${previewMark()}<button type="button" class="btn" data-draft-back>عودة للزجاج</button></header><main class="material-request-main"><form class="fields material-request-form" id="glass-saved-draft-form"><h1 tabindex="-1">${existing?'تعديل مسودة الزجاج':'مسودة زجاج جديدة'}</h1><p class="sub">المسودة للحفظ والمراجعة عندك فقط. لا تُرسل للمراجعة ولا تنشئ أمر شراء. اترك البيانات غير المؤكدة فارغة.</p><div class="material-request-context request-top-fields">${formSelect('رمز الطلبية','order',eligible.map(o=>[o.id,o.code]),order)}<label>وحدة العرض والطول${select([['cm','سم'],['mm','مم']],initial.unit,'name="unit"')}</label><label>المورد (اختياري)${select(supplier,initial.supplierId,'name="supplierId"')}</label></div>${`<details><summary>استيراد بيانات مسودة</summary><p class="sub">${fileFeedback}</p><label>ملف بيانات المسودة (JSON)<input type="file" data-draft-file accept=".json,application/json"></label><button class="btn" type="button" data-draft-apply hidden>${existing?'إضافة البنود إلى المسودة الحالية':'استخدام بيانات الملف في الجدول'}</button><p class="sub" data-draft-file-status role="status"></p></details>`}<div class="actions"><button type="button" class="btn" data-draft-add>+ إضافة بند</button><span class="sub" data-draft-count></span></div><div class="glass-grid-scroll" style="max-height:none" tabindex="0" role="region" aria-label="جدول مقاسات المسودة؛ اسحب أفقيًا لعرض بقية الأعمدة"><table class="glass-grid" style="min-width:1480px"><thead><tr>${Object.values(map).map(v=>`<th scope="col">${e(v)}</th>`).join('')}<th scope="col">حذف</th></tr></thead><tbody></tbody></table></div><p class="error" role="alert" hidden></p><div class="actions"><button type="submit" class="btn primary">حفظ كمسودة</button>${existing?'<button type="button" class="btn" data-draft-delete>حذف المسودة</button><button type="button" class="btn" data-draft-delete-yes hidden>تأكيد حذف المسودة</button>':''}</div></form></main></div>`;
 const f=root.querySelector('#glass-saved-draft-form'),tb=f.querySelector('tbody'),error=f.querySelector('[role=alert]'),saving=f.querySelector('button[type=submit]'),count=f.querySelector('[data-draft-count]'),addButton=f.querySelector('[data-draft-add]');
 if(existing||reviewRows)f.elements.order.disabled=true;
 if(reviewRows){const help=document.createElement('p');help.setAttribute('role','status');help.textContent='أُضيفت البنود التي راجعتها إلى الجدول فقط. لم تُحفظ المسودة بعد. أكد وحدة المقاسات قبل الاعتماد.';f.querySelector('h1').after(help);}
 const draftRows=()=>[...tb.rows].map(tr=>Object.fromEntries([...tr.querySelectorAll('[data-df]')].map(v=>[v.dataset.df,v.type==='checkbox'?(v.checked?'yes':''):v.value.trim()]).filter(([,v])=>v))).filter(r=>Object.keys(r).length);
 const recount=()=>{count.textContent=`${tb.rows.length} بندًا من ${GLASS_DRAFT_LIMIT}`;addButton.disabled=tb.rows.length>=GLASS_DRAFT_LIMIT;};
 const append=(row={})=>{
  const tr=document.createElement('tr');
  tr.innerHTML=Object.entries(map).map(([k,label])=>{const a=`data-df="${k}" aria-label="${e(label)}"`,v=row[k]??'',opts=k==='opening'?types:['outer','middle','inner','single'].includes(k)?layers:null;
   return `<td data-col="${e(label)}">${opts?select(opts,v,a):['bath','uInsert'].includes(k)?`<input type="checkbox" ${a}${v==='yes'?' checked':''}>`:`<input ${a} value="${e(v)}" maxlength="${GLASS_DRAFT_FIELDS[k]}"${['serial','mark','width','height','count','spacerA','spacerB','thickness'].includes(k)?' dir="ltr"':''}${['width','height','spacerA','spacerB','thickness'].includes(k)?' inputmode="decimal"':''}>`}</td>`;
  }).join('')+'<td><button type="button" class="btn" data-draft-row-delete aria-label="حذف البند">حذف</button></td>';
  tb.append(tr);tr.querySelector('button').onclick=()=>{tr.remove();if(!tb.rows.length)append();recount();};return tr;
 };
 const fill=rows=>{tb.replaceChildren();(rows.length?rows:[{}]).forEach(append);recount();};fill(reviewRows?[...initial.lines,...reviewRows]:initial.lines);
 addButton.onclick=()=>{if(tb.rows.length<GLASS_DRAFT_LIMIT){append().querySelector('input').focus();recount();}};
 const back=()=>{if(busy)return;requestPage=false;goToTab('requests',{anchor:'glass',focus:true});if(!attemptRefresh())void load(true);};
 root.querySelector('[data-draft-back]').onclick=back;
 const normalizeCode=t=>materialNumber(t).trim().normalize('NFC');
 const file=f.querySelector('[data-draft-file]');if(file&&reviewRows)file.closest('details').hidden=true;if(file&&!reviewRows){
  const status=f.querySelector('[data-draft-file-status]'),apply=f.querySelector('[data-draft-apply]');let seq=0;
  file.onchange=async()=>{const tok=++seq;apply.hidden=true;apply.onclick=null;status.textContent='';try{
   const picked=file.files[0];if(!picked)return;if(picked.size>24576)throw Error('ملف المسودة أكبر من الحد.');
   const d=JSON.parse(await picked.text());if(tok!==seq||!f.isConnected)return;
   if(!glassDraftObject(d,['orderCode','unit','supplierId','lines'])||!glassDraftText(d.orderCode,40)||!glassDraftPayload({unit:d.unit,supplierId:d.supplierId,lines:d.lines}))throw Error('الملف لا يطابق نموذج بيانات مسودة الزجاج.');
   const matches=eligible.filter(o=>normalizeCode(o.code)===normalizeCode(d.orderCode));if(matches.length!==1)throw Error('رمز الطلبية في الملف غير متاح أو مكرر. لم تُستورد البنود.');
   if(f.elements.order.value&&f.elements.order.value!==matches[0].id)throw Error('رمز الطلبية في الملف لا يطابق الطلبية المختارة.');
   if(existing&&f.elements.unit.value!==d.unit)throw Error('وحدة الملف لا تطابق المسودة. راجع الوحدة قبل إضافة بنود معروفة أو غير مؤكّدة.');
   status.textContent=`الطلبية ${d.orderCode} · ${d.lines.length} بندًا. بعد اعتماد المعاينة أدناه اضغط حفظ كمسودة.`;apply.hidden=false;
   apply.onclick=()=>{if(f.elements.order.value&&f.elements.order.value!==matches[0].id){status.textContent='رمز الطلبية لا يطابق الاختيار الحالي.';return;}const prior=existing?draftRows():[];if(existing&&f.elements.unit.value!==d.unit){status.textContent='وحدة الملف لا تطابق المسودة الحالية.';return;}if(prior.length+d.lines.length>GLASS_DRAFT_LIMIT){status.textContent='إضافة الملف تتجاوز الحد الأقصى (100 بند).';return;}f.elements.order.value=matches[0].id;if(!existing){f.elements.unit.value=d.unit;f.elements.supplierId.value=d.supplierId;}fill([...prior,...d.lines]);f.elements.order.disabled=true;apply.hidden=true;status.textContent=`تمت تعبئة ${d.lines.length} بندًا للطلبية ${d.orderCode}. لم تُحفظ المسودة بعد.`;};
  }catch(err){status.textContent=err instanceof SyntaxError?'تعذرت قراءة ملف JSON.':err.message;}};
 }
 async function write(data){if(busy)return;busy=true;saving.disabled=true;error.hidden=true;
  try{const next=await api('/api/action',{...data,division:'aluminum',revision});state=next;const message=data.type==='removeGlassDraft'?'حُذفت المسودة فقط.':'تم حفظ مسودة الزجاج. لم تُرسل للمراجعة.';busy=false;back();notice=message;render();}
  catch(err){error.textContent=err.message;error.hidden=false;error.scrollIntoView({block:'nearest'});}
  finally{busy=false;saving.disabled=false;}
 }
 f.onsubmit=ev=>{ev.preventDefault();const order=f.elements.order.value;if(!order)return;void write({type:'saveGlassDraft',order,edit:!!existing,unit:f.elements.unit.value,supplierId:f.elements.supplierId.value,lines:draftRows()});};
 if(existing){const del=f.querySelector('[data-draft-delete]'),yes=f.querySelector('[data-draft-delete-yes]');del.onclick=()=>{yes.hidden=!yes.hidden;};yes.onclick=()=>void write({type:'removeGlassDraft',order});}
 f.querySelector('h1').focus({preventScroll:true});
}

function materialRequestList(){
 const rows=filteredOrderRows(state.requests).filter(r=>!materialAnchor()||r.category===subpage);
 if(!rows.length)return '<div class="empty">لا توجد طلبات خامات في هذه القائمة.</div>';
 const management=state.actor.role==='management',groups=new Set((state.groups??[]).map(g=>g.id));
 const badgeFor=r=>r.status==='converted'?'أمر شراء داخلي':labels[r.status];
 return '<p class="request-list-swipe">مرّر القائمة أفقيًا لرؤية كل الأزرار.</p><div class="request-list-scroll" tabindex="0" role="region" aria-label="قائمة طلبات الخامات المختصرة"><ul class="request-flat-list">'+rows.map(r=>{
  const pdf=pdfMaterial(r.category)?materialRequestAction('تنزيل PDF','تنزيل طلب الخامات PDF','request-pdf',r.id):'';
  const lines=materialRequestAction('البنود','عرض بنود طلب الخامات','request-lines',r.id);
  const operations=management&&r.status==='submitted'?materialRequestAction('إنشاء أمر شراء داخلي','إنشاء أمر شراء داخلي','convert',r.id)+(r.editable?materialRequestAction('تعديل','تعديل طلب الخامات','edit-request',r.id):'')+materialRequestAction('إعادة للفني','إعادة الطلب إلى الفني','return',r.id):management&&r.status==='converted'&&groups.has(r.poId)?materialRequestAction('فتح أمر الشراء','فتح أمر الشراء المرتبط','request-linked-po',r.id):'';
  const kind=r.lines.length===1?'بند واحد':r.lines.length===2?'بندان':r.lines.length<=10?r.lines.length+' بنود':r.lines.length+' بندًا';
  return `<li class="request-flat-row" data-mat-compact="${e(r.id)}" data-request-status="${e(r.status)}"><strong class="request-flat-code" title="رمز الطلبية"><bdi>${e(r.code||'غير محدد')}</bdi></strong><div class="request-flat-summary"><strong>${e(types[r.category])}</strong><time datetime="${e(r.created)}"><bdi>${e(r.created)}</bdi></time><span class="request-flat-count">${e(kind)}</span><span class="request-flat-status" title="${e(labels[r.status])}">${e(badgeFor(r))}</span>${r.poRef&&management?'<span class="request-flat-ref">مرجع: <bdi>'+e(r.poRef)+'</bdi></span>':''}</div><div class="request-flat-actions" role="group" aria-label="إجراءات طلب الخامات">${pdf}${operations}${lines}</div></li>`;
 }).join('')+'</ul></div>';
}
function materialRequestDetails(id){
 const r=state.requests.find(x=>x.id===id);if(!r)return;
 dlg.innerHTML=`<section class="fields order-details request-lines-page"><h2>بنود طلب الخامات</h2><p><strong><bdi>${e(r.code)}</bdi> · ${e(types[r.category])}</strong> · <bdi>${e(r.created)}</bdi> · ${e(labels[r.status])}</p>${r.submitter?`<p>مقدّم الطلب: ${e(r.submitter)}</p>`:''}${r.requestSupplier?`<p>المورد: ${e(r.requestSupplier)}</p>`:''}${r.poRef?`<p>مرجع أمر الشراء: <bdi>${e(r.poRef)}</bdi></p>`:''}${r.reason?`<p class="material-alert">سبب الإعادة: ${e(r.reason)}</p>`:''}<ol class="po-line-list">${r.lines.map(l=>`<li>${materialDisplay(r.category,l)}</li>`).join('')}</ol><div class="actions">${pdfMaterial(r.category)?'<button type="button" class="btn" data-request-detail-pdf>تنزيل طلب الخامات PDF</button>':''}<button type="button" class="btn" data-close>الرجوع إلى طلبات الخامات</button></div></section>`;
 dlg.querySelector('[data-close]').onclick=()=>closeWorkspaceScreen();const pdf=dlg.querySelector('[data-request-detail-pdf]');if(pdf)pdf.onclick=()=>downloadMaterialRecord(pdf,r);showWorkspaceScreen();
}
function openRequestPurchase(id){
 if(state.actor.role!=='management'||tab!=='requests')return;
 const r=state.requests.find(x=>x.id===id&&x.status==='converted'&&x.poId);
 const g=r&&state.groups.find(v=>v.id===r.poId&&v.order===r.order&&v.category===r.category);
 if(!g){notice='أمر الشراء المرتبط لم يعد متاحًا.';render();return;}
 const back={requestId:id,groupId:g.id,order:focusedOrder,anchor:subpage,scroll:root.querySelector('main')?.scrollTop||0};
 openPurchase.add(g.id);goToTab('purchase',{order:g.order,linkedRequest:back,focus:true});
}
function backFromRequestPurchase(){
 const back=purchaseFromRequest;if(!back)return;
 goToTab('requests',{anchor:back.anchor,order:back.order});const main=root.querySelector('main');if(main)main.scrollTop=back.scroll;
 [...root.querySelectorAll('[data-a=request-linked-po]')].find(b=>b.dataset.id===back.requestId)?.focus({preventScroll:true});
}
function convertMaterialRequest(id){
 const req=state.requests.find(x=>x.id===id);if(!req)return;
 const options=(state.supplierChoices??[]).filter(x=>x.category===req.category).map(x=>[x.id,x.name]);
 if(!options.length){notice=`لا يوجد مورد مصنّف لفئة ${types[req.category]}. ${state.actor.owner?'أضفه أو صنّف موردًا من الإعدادات أولًا.':'اطلب من مدير النظام إضافة مورد لهذه الفئة.'}`;return render();}
 const order=state.orders.find(o=>o.id===req.order),al=req.category==='aluminum';
 const itemList=`<ol class="po-line-list">${req.lines.map((l,i)=>`<li>${materialDisplay(req.category,l)}${al?`<label>سعر الوحدة (ريال، داخلي)<input name="price-${i}" inputmode="decimal" placeholder="غير مسجل"></label>`:''}</li>`).join('')}</ol>`;
 const fields=`<p>فئة التوريد: ${e(types[req.category])}${al?` · رمز العميل والطلبية <bdi>${e(order?.code??req.code)}</bdi>`:''}</p>`+(options.some(([key])=>key===req.supplierId)?'<p>المورد: <strong>'+e(options.find(([key])=>key===req.supplierId)[1])+'</strong></p><input type="hidden" name="supplierId" value="'+e(req.supplierId)+'">':formSelect('المورد','supplierId',options))+(al?`<label>وجهة التوريد<input name="destination" list="po-destinations" value="المصنع" required></label><button type="button" class="btn" data-use-destination hidden></button><datalist id="po-destinations">${(state.materialRules?.aluminum?.destinations??[]).map(x=>`<option value="${e(x)}"></option>`).join('')}</datalist>`+field('تاريخ الأمر','date','date',today())+optionField('الاستلام المتوقع','expected','date')+field('ضريبة القيمة المضافة ٪','vat','text','15')+field('الدهان لكل بند (ريال)','painting','text','30')+optionField('ملاحظات أمر الشراء','note'):field('مرجع أمر الشراء','ref'))+itemList;
 dialog('إنشاء أمر شراء داخلي',fields,x=>({type:'convertRequest',request:id,supplierId:x.supplierId,...(al?{poMeta:Object.fromEntries(['date','expected','destination','vat','painting','note'].map(k=>[k,x[k]])),prices:req.lines.map((_,i)=>x[`price-${i}`]??'')}:{ref:x.ref})}),'إنشاء الأمر');
 if(al){const f=dlg.querySelector('form'),supplier=f.elements.supplierId;const hint=f.querySelector('[data-use-destination]');let previous='';supplier.onchange=()=>{const route=state.supplierChoices.find(v=>v.id===supplier.value),dest=route?.destinationHint;hint.hidden=!dest;hint.textContent=dest?`استخدام وجهة المورد: ${dest}`:'';hint.onclick=()=>{if(dest)f.elements.destination.value=dest;};const vendors=state.materialRules?.aluminum?.vendors??[],products=vendors.find(v=>v.id===supplier.value)?.products??[];for(const [i,l] of req.lines.entries()){
  const found=products.filter(p=>p.name.toLowerCase()===l.name.toLowerCase()&&(!l.spec?.sku||p.code.toLowerCase()===l.spec.sku.toLowerCase()));const input=f.elements[`price-${i}`];if(input.dataset.edited&&previous===supplier.value)continue;input.value=found.length===1&&found[0].price!==null?(found[0].price/100).toFixed(2):'';delete input.dataset.edited;input.oninput=()=>{input.dataset.edited='1';};
 }previous=supplier.value;};if(supplier.value)supplier.onchange();}
}
function purchasePanel(t){
 const groupId=purchaseFromRequest?.groupId;
 const groups=filteredOrderRows(state.groups);const matches=groupId?groups.filter(g=>g.id===groupId):groups.filter(g=>[g.code,g.customer,g.meta?.destination,g.supplier].some(v=>poKey(v).includes(poKey(purchaseSearch))));
 const finder=groupId?`<div class="request-po-back">${button('الرجوع إلى طلبات الخامات','request-close-po')}</div>`:`<label class="po-list-search">بحث برمز العميل أو وجهة التوريد<input id="po-list-search" type="search" value="${e(purchaseSearch)}" autocomplete="off"></label>`;
 return panel(groupId?'أمر الشراء المرتبط':t,finder+(matches.length?matches.map(g=>{
  const status=g.revisionPending?'نسخة معدّلة بانتظار إعادة الإرسال':g.ordered?(g.lines.every(l=>!l.remaining)?'تم الاستلام':g.lines.some(l=>l.received>0)?'استلام جزئي':'طُلب من المورد'):'أمر شراء داخلي';
  const lines=`<ol class="po-line-list">${g.lines.map(l=>`<li>${materialDisplay(g.category,l)}<div class="sub">المستلم ${e(l.received)} · المرتجع ${e(l.returned)} · المتبقي ${e(l.remaining)}</div><div class="actions">${g.ordered&&!g.revisionPending&&l.remaining>0?button('تسجيل الاستلام','po-receive',l.id):''}${g.ordered&&l.received>l.returned?button('تسجيل مرتجع','po-return',l.id):''}</div>${opsReplacementMarkup(l)}</li>`).join('')}</ol>`;
  const revisionControls=(g.revisionBlock?'':button('تعديل أمر الشراء','po-revise',g.id))+(g.revisions>1?button('سجل التعديلات','po-history',g.id):'')+(g.revisionPending?button('تسجيل إرسال النسخة المعدّلة','po-revision-sent',g.id):'')+(g.revisions>1&&['accessory','wpc'].includes(g.category)?button('تنزيل أمر الشراء المعدّل','po-revision-pdf',g.id):'');
  const buttons=revisionControls+(['aluminum','glass'].includes(g.category)?button('خيارات PDF','po-pdf',g.id)+button('تنزيل بنود Excel بلا أسعار','po-xlsx',g.id)+button('مشاركة نسخة المورد','po-share',g.id):'')+(g.category==='glass'?button('تنزيل نسخة داخلية PDF','glass-work-pdf',g.id):'')+(g.ordered?'':button('تأكيد إرسال الطلب إلى المورد','mark',g.id));
  return `<details class="record po-compact" data-po-group="${e(g.id)}" ${openPurchase.has(g.id)?'open':''}><summary><span><strong><bdi>${e(g.code)}</bdi> · ${e(g.customer)}</strong><small>${e(types[g.category])} · ${e(g.supplier)}${groupId||g.category!=='aluminum'?` · مرجع: <bdi>${e(g.ref)}</bdi>`:''}</small></span>${g.meta?.destination?badge(g.meta.destination):''}${badge(status)}${g.category==='aluminum'&&g.lines.every(l=>l.unitPrice!==null&&l.unitPrice!==undefined)?`<small>داخلي: ${e(currency(g.lines.reduce((a,l)=>a+l.estimate,0)))}</small>`:''}<span class="po-open-label">التفاصيل</span></summary><div class="po-compact-body">${g.late?'<p class="material-alert">تأخر الاستلام 7 أيام أو أكثر.</p>':''}${g.meta?`<p>تاريخ الأمر <bdi>${e(g.meta.date)}</bdi>${g.meta.expected?` · الاستلام المتوقع <bdi>${e(g.meta.expected)}</bdi>`:''}</p>`:''}${lines}${g.revisionBlock?`<p class="sub">${e(g.revisionBlock)}</p>`:''}<div class="actions po-purchase-actions">${buttons}</div></div></details>`;
 }).join(''):`<div class="empty">${groupId?'أمر الشراء المرتبط لم يعد متاحًا.':groups.length?'لا توجد أوامر تطابق البحث.':'لا توجد أوامر شراء بعد. أنشئ أمر شراء داخلي من «طلبات الخامات».'}</div>`));
}
function movementDialog(kind,id){
 const g=state.groups.find(v=>v.lines.some(l=>l.id===id)),l=g?.lines.find(v=>v.id===id);if(!g||!l)return;
 const ret=kind==='po-return',why=ret?choice('سبب المرتجع','reason',(['aluminum'].includes(g.category)?state.materialRules?.aluminum?.returnReasons??[]:['عيب في الصنف','المقاس مختلف','أخرى']).map(v=>[v,v])):'';
 dialog(ret?'تسجيل مرتجع':'تسجيل الاستلام',`<p>${e(l.name)}. ${ret?'المتاح للإرجاع '+e(l.received-l.returned):'المتبقي '+e(l.remaining)}</p>`+field('الكمية','qty','text')+why,x=>({type:ret?'return':'receive',order:g.order,po:id,...x}));
}
function showInternalPO(id){
 const g=state.groups.find(x=>x.id===id&&x.category==='aluminum');if(!g)return;
 const totals=g.lines.reduce((a,l)=>a+l.estimate,0);const incomplete=g.lines.some(l=>l.unitPrice===null||l.unitPrice===undefined);
 dlg.innerHTML=`<div class="fields order-details"><h2>أمر شراء · داخلي بالأسعار</h2><p>رمز العميل والطلبية: <bdi>${e(g.code)}</bdi> · ${e(g.supplier)}</p>${g.meta?`<p>الضريبة ${e(g.meta.vat/100)}٪ · دهان كل بند ${e(currency(g.meta.painting))}</p>`:''}<ol class="po-line-list">${g.lines.map(l=>`<li>${materialDisplay(g.category,l)}<p>${l.unitPrice===null||l.unitPrice===undefined?'السعر غير مسجّل':`${e(currency(l.unitPrice))} للوحدة · إجمالي البند ${e(currency(l.estimate))}`}</p></li>`).join('')}</ol><p>${incomplete?'إجمالي البنود المسعّرة فقط (الحساب غير مكتمل)':'إجمالي أمر الشراء'}: ${e(currency(totals))}</p><button type="button" class="btn" data-close>إغلاق</button></div>`;
 dlg.querySelector('[data-close]').onclick=()=>closeWorkspaceScreen();showWorkspaceScreen();
}
const alCatalogVendors=()=>state.materialRules?.aluminum?.vendors??[];
const hasAlCatalog=()=>section==='aluminum'&&(state.materialRules?.aluminum?.products?.length??0)>0;
const vendorName=id=>state.supplierChoices?.find(s=>s.id===id)?.name??state.settings?.suppliers?.find(s=>s.id===id)?.name??'مورد الألمنيوم';
const catalogLabel=()=> 'عرض قائمة الخامات';
function catalogItems(vendorId=''){
 if(state.actor.role==='management')return alCatalogVendors().filter(v=>!vendorId||v.id===vendorId).flatMap(v=>v.products.map(({name,code,spec,colors},index)=>({name,code,spec,colors,index,vendorId:v.id,supplier:vendorName(v.id)})));
 if(vendorId)return [];
 return (state.materialRules?.aluminum?.products??[]).map(({name,code})=>({name,code}));
}
const productFacts=x=>`<dl class="po-facts"><div><dt>الكود</dt><dd><bdi>${e(x.code||'غير مسجّل')}</bdi></dd></div><div><dt>المواصفات المسجّلة</dt><dd>${e(x.spec||'غير محددة')}</dd></div><div><dt>الألوان المسجّلة</dt><dd>${x.colors?.length?x.colors.map(c=>`<span class="po-chip"><bdi>${e(c)}</bdi></span>`).join(''):'الألوان غير محددة'}</dd></div></dl>`;
const personalColorKey=()=>`nozom:al-suggestions:v1:${encodeURIComponent(state.actor.id)}`;
function personalColors(){try{const p=JSON.parse(localStorage.getItem(personalColorKey())||'{}');return {colors:uniqueColors(Array.isArray(p?.colors)?p.colors:[]),pins:uniqueColors(Array.isArray(p?.pins)?p.pins:[],25)};}catch{return {colors:[],pins:[]};}}
function savePersonalColors(p){try{localStorage.setItem(personalColorKey(),JSON.stringify(p));return true;}catch{return false;}}
const allColorSuggestions=()=>{const p=personalColors();return uniqueColors([...p.pins,...p.colors,...state.materialRules?.aluminum?.colors??[]]);};
function rememberManualColors(values){const p=personalColors(),known=new Set([...p.pins,...p.colors,...state.materialRules?.aluminum?.colors??[]].map(poKey));const fresh=uniqueColors(values).filter(c=>!known.has(poKey(c)));return !fresh.length||savePersonalColors({...p,colors:uniqueColors([...fresh,...p.colors])});}
function attachCatalog(host,items,onPick,{vendorId='',colorsTab=false,onEdit}={}){
 const privileged=state.actor.role==='management',vendors=(state.supplierChoices??[]).filter(v=>v.category==='aluminum'),supplierFirst=privileged;
 host.innerHTML=`<div class="catalog-browser po-catalog"><div class="po-catalog-tabs" ${colorsTab?'':'hidden'}><button type="button" class="btn" data-pane="products" aria-pressed="true">الأصناف</button><button type="button" class="btn" data-pane="colors" aria-pressed="false">الألوان والاقتراحات</button></div><div data-products-pane class="fields">
 ${supplierFirst?formSelect('المورد','catalogSupplier',vendors.map(v=>[v.id,vendorName(v.id)]),vendorId).replace(' required',''):''}
 <div data-product-controls ${supplierFirst&&!vendorId?'hidden':''}><label class="po-review" ${!privileged?'hidden':''}><input type="checkbox" data-review-products> للمراجعة فقط</label><div class="po-catalog-search"><label>بحث بالاسم أو كود القطاع<input type="search" data-catalog-query placeholder="اكتب اسمًا أو كودًا" autocomplete="off"></label><label>القطاع (الكود / الاسم)<select data-product-dropdown></select></label></div><p role="status" data-catalog-result></p><div data-catalog-workshop></div><section data-product-detail hidden></section></div><p data-select-supplier ${supplierFirst&&!vendorId?'':'hidden'}>اختر المورد أولًا لعرض أصنافه فقط.</p></div>
 <section data-colors-pane class="fields" hidden><p>اقتراحات للاستخدام، وليست ألوانًا متاحة لدى مورد. تثبيت الألوان خاص بحسابك في هذا المتصفح.</p><label>بحث في الألوان<input type="search" data-color-query autocomplete="off"></label><label class="po-review"><input type="checkbox" data-color-review> مراجعة الألوان المحتمل تكرارها</label><div class="po-color-cloud" data-color-items></div><div class="po-color-add"><label>إضافة لون لاقتراحاتي<input type="text" maxlength="120" data-color-add></label><button type="button" class="btn" data-color-pin>إضافة وتثبيت</button></div><p role="status" data-color-status></p></section></div>`;
 const q=host.querySelector('[data-catalog-query]'),status=host.querySelector('[data-catalog-result]'),dropdown=host.querySelector('[data-product-dropdown]'),detail=host.querySelector('[data-product-detail]'),supplier=host.querySelector('[name=catalogSupplier]'),review=host.querySelector('[data-review-products]');
 const scoped=()=>supplierFirst?catalogItems(supplier?.value||'').filter(x=>x.vendorId===supplier?.value):items;
 const workshop=attachWorkshopSearch(host.querySelector('[data-catalog-workshop]'),scoped,{requiresSupplier:()=>supplierFirst&&!supplier?.value});
 const paint=()=>{const rows=scoped(),dups=new Set(duplicateCodes(rows)),term=poKey(q.value),flag=x=>privileged&&(!x.code||dups.has(poKey(x.code)));
  const matches=rows.filter(x=>(!review.checked||flag(x))&&[x.code,x.name].some(k=>poKey(k).includes(term)));status.textContent=matches.length?`${matches.length} من ${rows.length} صنفًا`:rows.length?'لا توجد أصناف تطابق البحث.':'لا توجد أصناف مسجّلة.';
  dropdown.innerHTML='<option value="">اختر القطاع</option>'+matches.map((p,i)=>`<option value="${i}">${e(p.code?p.code+' / '+p.name:p.name)}${flag(p)?' · للمراجعة':''}</option>`).join('');
  detail.hidden=true;detail.replaceChildren();dropdown.disabled=!matches.length;
  dropdown.onchange=()=>{const product=dropdown.value!==''?matches[Number(dropdown.value)]:null;detail.hidden=!product;if(!product){detail.replaceChildren();return;}
   detail.innerHTML=`<h2>${e(product.name)}</h2>${privileged?productFacts(product):`<p><bdi>${e(product.code||'الكود غير مسجّل')}</bdi></p>`}<div class="actions">${onPick?'<button class="btn primary" type="button" data-apply-product>استخدام الصنف</button>':''}${onEdit?'<button class="btn" type="button" data-edit-product>تعديل المواصفات والألوان</button>':''}</div>`;
   if(onPick)detail.querySelector('[data-apply-product]').onclick=()=>onPick(product);if(onEdit)detail.querySelector('[data-edit-product]').onclick=()=>onEdit(product);
  };
 };
 q.oninput=paint;q.onkeydown=ev=>{if(ev.key==='Enter')ev.preventDefault();};review.onchange=paint;
 if(supplier)supplier.onchange=()=>{host.querySelector('[data-product-controls]').hidden=!supplier.value;host.querySelector('[data-select-supplier]').hidden=!!supplier.value;q.value='';review.checked=false;workshop.reset();paint();};
 const cq=host.querySelector('[data-color-query]'),cr=host.querySelector('[data-color-review]'),bucket=host.querySelector('[data-color-items]'),colorStatus=host.querySelector('[data-color-status]');
 const paintColors=()=>{const p=personalColors(),global=state.materialRules?.aluminum?.colors??[],repeats=new Set(colorReview(global)),list=cr.checked?global.filter(c=>repeats.has(poKey(c))):allColorSuggestions();const matches=list.filter(c=>poKey(c).includes(poKey(cq.value)));bucket.innerHTML=matches.length?matches.map((c,i)=>`<button type="button" class="btn po-chip" data-color-index="${i}" aria-pressed="${p.pins.some(v=>poKey(v)===poKey(c))}"><bdi>${e(c)}</bdi></button>`).join(''):'<p>لا توجد ألوان مطابقة.</p>';
  for(const btn of bucket.querySelectorAll('button'))btn.onclick=()=>{const c=matches[Number(btn.dataset.colorIndex)],key=poKey(c),previous=personalColors(),pinned=previous.pins.some(v=>poKey(v)===key);if(!pinned&&previous.pins.length>=25){colorStatus.textContent='الحد ٢٥ لونًا مثبتًا.';return;}const next={...previous,pins:pinned?previous.pins.filter(v=>poKey(v)!==key):[...previous.pins,c]};colorStatus.textContent=savePersonalColors(next)?pinned?'أُلغي التثبيت.':'ثُبّت اللون في اقتراحاتك.':'تعذّر حفظ الاقتراحات في هذا المتصفح.';paintColors();};
 };
 const add=host.querySelector('[data-color-add]');host.querySelector('[data-color-pin]').onclick=()=>{const v=cleanColor(add.value),p=personalColors(),key=poKey(v);if(!v||p.pins.length>=25&&!p.pins.some(c=>poKey(c)===key)){colorStatus.textContent='أدخل لونًا صالحًا؛ الحد ٢٥ لونًا مثبتًا.';return;}const next={colors:uniqueColors([v,...p.colors]),pins:uniqueColors([...p.pins,v],25)};const ok=savePersonalColors(next);colorStatus.textContent=ok?'حُفظ وثُبّت في اقتراحاتك.':'تعذّر حفظ الاقتراحات.';if(ok)add.value='';paintColors();};
 cq.oninput=paintColors;cr.onchange=paintColors;for(const b of host.querySelectorAll('[data-pane]'))b.onclick=()=>{const showColors=b.dataset.pane==='colors';host.querySelector('[data-products-pane]').hidden=showColors;host.querySelector('[data-colors-pane]').hidden=!showColors;for(const x of host.querySelectorAll('[data-pane]'))x.setAttribute('aria-pressed',String(x===b));if(showColors)paintColors();};
 paint();
}
function browseAlCatalog(vendorId){
 if(section!=='aluminum'||vendorId&&!(state.actor.role==='management'&&state.supplierChoices?.some(s=>s.id===vendorId&&s.category==='aluminum')))return;
 const title=vendorId?`خامات المورد: ${vendorName(vendorId)}`:'قائمة خامات الألمنيوم';
 dlg.innerHTML=`<div class="fields order-details catalog-dialog"><h2>${e(title)}</h2><div data-catalog-host></div></div>`;
 showWorkspaceScreen();attachCatalog(dlg.querySelector('[data-catalog-host]'),catalogItems(vendorId),null,{vendorId,colorsTab:true,onEdit:state.actor.owner?(product)=>openChildScreen(()=>editCatalogProduct(product)):null});
}
function editCatalogProduct(product){
 if(!state.actor.owner)return;
 const fields=`<p>${e(product.supplier)} · ${e(product.name)} · <bdi>${e(product.code||'لا يوجد كود')}</bdi></p><label>مواصفات الصنف<input name="spec" maxlength="240" value="${e(product.spec)}"></label><label>الألوان المسجّلة (لون في كل سطر)<textarea name="colors" rows="5">${e(product.colors?.join('\n'))}</textarea></label><p>لا تُغيّر المواصفات المخزنة هنا أي طلبية قديمة، ولا تعني توافر مخزون حالي.</p>`;
 dialog('تعديل مواصفات الصنف وألوانه',fields,x=>({type:'setAlProductMetadata',supplierId:product.vendorId,index:product.index,spec:x.spec,colors:uniqueColors(x.colors.split('\n'),26)}),'حفظ المواصفات والألوان');
}
function supplierMaterials(id){
 const supplier=(state.supplierChoices??[]).find(v=>v.id===id&&['aluminum','glass','accessory','wpc'].includes(v.category));if(!state.actor.owner||!supplier)return;
 let revision=state.revision,rows=[],readToken=0,working=false,scanAbort=null,scanURL=null;
 const pull=()=>structuredClone((supplier.category==='aluminum'?state.materialRules?.aluminum?.vendors:state.supplierCatalogs)?.find(v=>v.id===id)?.products??[]);rows=pull();
 dlg.innerHTML=`<section class="fields catalog-owner" aria-label="خامات المورد"><header><p>${e(types[supplier.category])}</p><h2>خامات المورد: ${e(supplier.name)}</h2><p>تغييرات الكتالوج لا تعدّل الطلبات أو الفواتير القديمة.</p></header><label>بحث بالاسم أو الكود<input data-vendor-query type="search" autocomplete="off"></label><div class="vendor-tools"><button type="button" class="btn primary" data-vendor-add>+ إضافة صنف يدويًا</button><button type="button" class="btn" data-vendor-pdf>استيراد فاتورة PDF</button><button type="button" class="btn" data-vendor-scan>قراءة فاتورة مصوّرة</button><input type="file" data-vendor-scan-file accept=".pdf,.jpg,.jpeg,.png" hidden><button type="button" class="btn" data-vendor-excel>استيراد Excel</button><button type="button" class="btn" data-vendor-template>تحميل قالب Excel</button><input type="file" data-vendor-file hidden></div><p data-vendor-note role="status" class="sub"></p><section class="vendor-preview" data-vendor-preview hidden></section><div class="vendor-table-wrap" tabindex="0" role="region" aria-label="جدول خامات المورد"><table class="vendor-table"><thead><tr><th scope="col">كود الصنف</th><th scope="col">اسم الصنف</th><th scope="col">المواصفات</th><th scope="col">إجراء</th></tr></thead><tbody data-vendor-rows></tbody></table></div><button type="button" class="btn" data-close>رجوع للموردين</button></section>`;
 const root=dlg.querySelector('.catalog-owner'),q=root.querySelector('[data-vendor-query]'),preview=root.querySelector('[data-vendor-preview]'),status=root.querySelector('[data-vendor-note]'),table=root.querySelector('tbody'),file=root.querySelector('[data-vendor-file]');
 const duplicates=(product,skip=-1)=>rows.some((r,i)=>i!==skip&&((poKey(product.code)&&poKey(r.code)===poKey(product.code))||poKey(r.name)===poKey(product.name)));
 const paint=()=>{const term=poKey(q.value),matches=rows.map((r,i)=>({r,i})).filter(({r})=>[r.name,r.code,r.spec].some(v=>poKey(v).includes(term)));
  table.innerHTML=matches.length?matches.map(({r,i})=>`<tr><td class="vendor-code" data-caption="الكود"><bdi>${e(r.code||'—')}</bdi></td><td class="vendor-name"><strong>${e(r.name)}</strong></td><td class="vendor-spec" data-caption="المواصفات">${e(r.spec||'—')}</td><td class="vendor-operations"><div class="vendor-row-tools"><button type="button" class="btn" data-vendor-edit="${i}">تعديل</button><button type="button" class="btn danger" data-vendor-remove="${i}">حذف</button></div></td></tr>`).join(''):`<tr><td class="vendor-empty" colspan="4">${rows.length?'لا توجد أصناف مطابقة.':'لا توجد أصناف مسجّلة لهذا المورد.'}</td></tr>`;
 };
 const clear=()=>{readToken++;if(scanAbort){scanAbort.abort();scanAbort=null;}if(scanURL){URL.revokeObjectURL(scanURL);scanURL=null;}preview.oninput=null;preview.onchange=null;preview.hidden=true;preview.replaceChildren();};
 dlg.addEventListener('close',clear,{once:true});
 const show=html=>{preview.innerHTML=html;preview.hidden=false;preview.scrollIntoView({block:'nearest'});preview.querySelector('[data-vendor-cancel]').onclick=()=>{if(!working)clear();};};
 const openEditor=(index=-1)=>{if(working)return;clear();const r=rows[index];show(`<h3>${r?'تعديل الصنف':'إضافة صنف يدويًا'}</h3><form class="vendor-product-form"><div class="vendor-edit-fields"><label>كود الصنف<input name="code" maxlength="120" dir="auto" value="${e(r?.code||'')}"></label><label>اسم الصنف<input required name="name" maxlength="120" dir="auto" value="${e(r?.name||'')}"></label><label>المواصفات<input name="spec" maxlength="240" dir="auto" value="${e(r?.spec||'')}"></label>${supplier.category==='aluminum'?`<label>الألوان (كل لون في سطر)<textarea name="colors" rows="2">${e(r?.colors?.join('\n')||'')}</textarea></label>`:''}</div><div class="vendor-tools"><button class="btn primary" data-vendor-commit>حفظ الصنف</button><button type="button" class="btn" data-vendor-cancel>إلغاء</button></div></form>`);
  preview.querySelector('form').onsubmit=ev=>{ev.preventDefault();const values=Object.fromEntries(new FormData(ev.target)),product={...(r??{price:null}),code:values.code.trim().normalize('NFC'),name:values.name.trim().normalize('NFC')};const spec=values.spec.trim().normalize('NFC');if(spec)product.spec=spec;else delete product.spec;
   if(values.colors!==undefined){const colors=uniqueColors(values.colors.split('\n'),26);if(colors.length>25){status.textContent='الحد 25 لونًا للصنف.';return;}if(colors.length)product.colors=colors;else delete product.colors;}
   if(!product.name||duplicates(product,index)){status.textContent='اسم الصنف أو كوده موجود بالفعل؛ اختره للتعديل بدل إضافته.';return;}void commit(index<0?{kind:'add',products:[product]}:{kind:'replace',index,products:[product]});};
 };
 const commit=async patch=>{if(working)return;working=true;busy=true;const btn=preview.querySelector('[data-vendor-commit]');btn.disabled=true;status.textContent='جارٍ الحفظ…';try{const next=await api('/api/action?batch=supplier-catalog',{type:'supplierCatalogUpdate',supplierId:id,patch,division:section,revision});state=next;revision=next.revision;rows=pull();clear();paint();render();status.textContent='تم تحديث خامات هذا المورد فقط.';}catch(err){status.textContent=err.message;btn.disabled=false;}finally{working=false;busy=false;}};
 q.oninput=paint;root.querySelector('[data-vendor-add]').onclick=()=>openEditor();root.querySelector('[data-close]').onclick=()=>{if(!working){++readToken;closeWorkspaceScreen();}};
 table.onclick=ev=>{if(working)return;const edit=ev.target.closest('[data-vendor-edit]'),remove=ev.target.closest('[data-vendor-remove]');if(edit){openEditor(Number(edit.dataset.vendorEdit));return;}if(!remove)return;clear();const index=Number(remove.dataset.vendorRemove),r=rows[index];if(!r)return;show(`<h3>تأكيد حذف الصنف</h3><p>سيُزال «${e(r.name)}»${r.code?' ('+e(r.code)+')':''} من كتالوج ${e(supplier.name)} فقط.</p><div class="vendor-tools"><button type="button" class="btn primary" data-vendor-commit>حذف من الكتالوج</button><button type="button" class="btn" data-vendor-cancel>إلغاء</button></div>`);preview.querySelector('[data-vendor-commit]').onclick=()=>commit({kind:'remove',index});};
 const local=()=>import('/supplier-catalog-import.mjs');root.querySelector('[data-vendor-template]').onclick=async()=>{try{await (await local()).template();}catch(err){status.textContent=err.message;}};
 for(const [attr,accept] of [['pdf','.pdf,application/pdf'],['excel','.xlsx,.xls']])root.querySelector(`[data-vendor-${attr}]`).onclick=()=>{if(!working){file.value='';file.accept=accept;file.click();}};
 file.onchange=async()=>{if(working||!file.files[0])return;clear();const token=readToken;status.textContent='جارٍ قراءة الملف على هذا الجهاز…';try{
  const parsed=await (await local()).catalogPreview(file.files[0]);if(token!==readToken||!preview.isConnected||!dlg.open)return;const names=new Set(),codes=new Set();let ignored=0;const candidates=[];
  for(const row of parsed.rows){const name=poKey(row.name),code=poKey(row.code);if(duplicates(row)||names.has(name)||(code&&codes.has(code))){ignored++;continue;}names.add(name);if(code)codes.add(code);candidates.push(row);}
  const explanation=`${candidates.length} جديد · ${ignored} مكرر لن يُغيّر · ${parsed.skipped} صف غير قابل للقراءة. الكميات والأسعار من الفاتورة لا تُحفظ.`;
  show(`<h3>مراجعة استيراد ${e(parsed.format)} إلى ${e(supplier.name)}</h3><p>${e(explanation)}</p>${candidates.length?`<ul class="vendor-review-list">${candidates.map((r,i)=>`<li><label><input type="checkbox" data-vendor-pick="${i}" checked><span><bdi>${e(r.name)}</bdi>${r.code?' · <bdi>'+e(r.code)+'</bdi>':''}${r.spec?' · <bdi>'+e(r.spec)+'</bdi>':''}</span></label></li>`).join('')}</ul>`:''}<div class="vendor-tools"><button type="button" class="btn primary" data-vendor-commit ${candidates.length?'':'disabled'}>إضافة المحدد إلى الكتالوج</button><button type="button" class="btn" data-vendor-cancel>إلغاء</button></div>`);
  const save=preview.querySelector('[data-vendor-commit]'),selected=()=>[...preview.querySelectorAll('[data-vendor-pick]:checked')].map(b=>candidates[Number(b.dataset.vendorPick)]);preview.onchange=()=>{save.disabled=!selected().length;};save.onclick=()=>{const rows=selected();if(rows.length)void commit({kind:'add',products:rows});};status.textContent='لن يضاف شيء قبل تأكيدك.';
 }catch(err){if(token===readToken&&preview.isConnected)status.textContent=err.message;}};
 const scanButton=root.querySelector('[data-vendor-scan]');
 const scanFile=root.querySelector('[data-vendor-scan-file]');
 const scanPreview=async invoice=>{
  ++readToken;clear();const token=readToken,controller=new AbortController();scanAbort=controller;
  show('<h3>قراءة فاتورة مصوّرة</h3><p data-scan-progress role="status">جارٍ تجهيز الملف على جهازك…</p><button type="button" class="btn" data-vendor-cancel>إلغاء القراءة</button>');
  const isCurrent=()=>token===readToken&&preview.isConnected&&dlg.open;
  const progress=preview.querySelector('[data-scan-progress]');status.textContent='الملف لا يُرفع. لن يضاف شيء إلى الكتالوج قبل مراجعتك.';
  try{
   const src=await import('/supplier-ocr/scan-invoice.mjs');if(!isCurrent())return;
   const found=await src.scanInvoice(invoice,{signal:controller.signal,onProgress:(n,total)=>{if(isCurrent())progress.textContent=n?`جارٍ قراءة الصفحة ${n} من ${total}…`:'جارٍ تحميل أداة القراءة على الجهاز…';}});
   if(!isCurrent())return;scanAbort=null;
   if(!found.rows.length){clear();status.textContent='لم أجد جدولًا واضحًا فيه كود واسم للصنف. جرّب صورة أوضح للجدول أو استخدم استيراد Excel.';return;}
   const repeats=found.rows.filter(r=>duplicates(r)).length;
   show(`<h3>مراجعة الفاتورة المصوّرة · ${e(supplier.name)}</h3><p>قارن كل كود واسم بالصورة. صحّح القراءة، ثم اختر ما تريد إضافته. الكميات والأسعار لا تُستورد، والأصناف القديمة لا تتغيّر.</p><p class="sub">${found.rows.length} مقترح · ${repeats} مطابق للكتالوج قبل المراجعة · ${found.skipped} صف لم يُستخرج${found.unread?` · ${found.unread} صفحة بلا جدول معروف`:''}</p><div class="vendor-scan-grid"><div class="vendor-scan-source"><label>صفحة الفاتورة<select data-scan-page>${found.sources.map((_,i)=>`<option value="${i}">صفحة ${i+1}</option>`).join('')}</select></label><button class="btn vendor-scan-zoom" type="button" data-scan-zoom aria-pressed="false">تكبير الفاتورة</button><div class="vendor-scan-viewport" data-scan-viewport role="region" aria-label="الصفحة المصوّرة" tabindex="0"><img data-scan-source alt="صورة الفاتورة للمقارنة"></div></div><div><ol class="vendor-scan-review">${found.rows.map((r,i)=>`<li data-scan-row><header><label><input type="checkbox" data-scan-pick="${i}"> اختيار الصنف ${i+1}</label><button class="btn" type="button" data-scan-ref="${r.page-1}">عرض صفحة ${r.page}</button></header><div class="vendor-scan-fields"><label>الكود<input data-scan-code maxlength="120" autocomplete="off" dir="ltr" value="${e(r.code)}"></label><label>الاسم<input data-scan-name maxlength="120" autocomplete="off" dir="auto" value="${e(r.name)}"></label><label>المواصفات<input data-scan-spec maxlength="240" autocomplete="off" dir="auto" value="${e(r.spec)}"></label></div><p class="sub" data-scan-detail></p></li>`).join('')}</ol></div></div><p class="sub" data-scan-count role="status"></p><div class="vendor-tools"><button type="button" class="btn primary" data-vendor-commit disabled>إضافة الأصناف المحددة</button><button type="button" class="btn" data-vendor-cancel>إلغاء</button></div>`);
   const page=preview.querySelector('[data-scan-page]'),source=preview.querySelector('[data-scan-source]'),zoom=preview.querySelector('[data-scan-zoom]'),viewport=preview.querySelector('[data-scan-viewport]');
   zoom.onclick=()=>{const enlarged=viewport.classList.toggle('enlarged');zoom.setAttribute('aria-pressed',String(enlarged));zoom.textContent=enlarged?'عرض الفاتورة كاملة':'تكبير الفاتورة';};
   const setImage=()=>{if(scanURL)URL.revokeObjectURL(scanURL);scanURL=URL.createObjectURL(found.sources[Number(page.value)]);source.src=scanURL;};page.onchange=setImage;setImage();
   for(const b of preview.querySelectorAll('[data-scan-ref]'))b.onclick=()=>{page.value=b.dataset.scanRef;setImage();source.scrollIntoView({block:'nearest'});};
   const save=preview.querySelector('[data-vendor-commit]'),count=preview.querySelector('[data-scan-count]');
   const inputs=[...preview.querySelectorAll('[data-scan-row]')];
   const review=()=>{
    const selected=[],names=new Set(),codes=new Set();let invalid=0;
    for(const [index,li] of inputs.entries()){
     const pick=li.querySelector('[data-scan-pick]'),detail=li.querySelector('[data-scan-detail]');
     const product={code:li.querySelector('[data-scan-code]').value.trim().normalize('NFC'),name:li.querySelector('[data-scan-name]').value.trim().normalize('NFC'),spec:li.querySelector('[data-scan-spec]').value.trim().normalize('NFC'),price:null};if(!product.spec)delete product.spec;
     const name=poKey(product.name),code=poKey(product.code);
     const error=!code||!name||!/[\p{L}]/u.test(product.name)?'اكتب الكود والاسم قبل الإضافة.':duplicates(product)?'موجود في كتالوج هذا المورد. لن يتغيّر.':pick.checked&&(names.has(name)||codes.has(code))?'مكرر ضمن الأصناف المختارة. ألغِ اختياره أو صحّحه.':'';
     detail.textContent=error||(found.rows[index].needsAttention?'القراءة غير مؤكدة. طابق الكود والاسم بالصورة.':'');
     if(!pick.checked)continue;
     if(error){invalid++;continue;}names.add(name);codes.add(code);selected.push(product);
    }
    save.disabled=working||invalid>0||selected.length===0;count.textContent=invalid?`راجع ${invalid} من الاختيارات قبل الحفظ.`:selected.length?`سيُضاف ${selected.length} صنف إلى كتالوج هذا المورد فقط.`:'لم تختر أي صنف بعد.';return {selected,invalid};
   };
   preview.oninput=review;preview.onchange=review;save.onclick=()=>{const {selected,invalid}=review();if(!invalid&&selected.length)void commit({kind:'add',products:selected});};review();status.textContent='انتهت القراءة على الجهاز. لم تُحفظ الفاتورة ولم يُضف أي صنف.';
  }catch(err){if(isCurrent()&&!controller.signal.aborted){clear();status.textContent=err?.message||'تعذّر قراءة الفاتورة. استخدم Excel أو جرّب صورة أوضح.';}}
 };
 scanButton.onclick=()=>{if(!working){scanFile.value='';scanFile.click();}};
 scanFile.onchange=()=>{if(!working&&scanFile.files[0])void scanPreview(scanFile.files[0]);};
 paint();showWorkspaceScreen();
}

function catalogPanel(){
 const a=state.materialRules?.aluminum??{}, vendors=a.vendors??[];
 return panel('كتالوج خامات الألمنيوم',item(`${vendors.reduce((n,v)=>n+v.products.length,0)} صنفًا`,`${(a.colors??[]).length} ألوان. الكتالوج والأسعار مربوطان بكل مورد، والأسعار داخلية فقط.`,button('استيراد كتالوج خامات الألمنيوم','al-catalog'))+vendors.map(v=>item((state.supplierChoices??[]).find(s=>s.id===v.id)?.name??'مورد الألمنيوم',`${v.products.length} صنفًا`,button('عرض الخامات','al-browse',v.id))).join(''));
}
function editAlSupplierRouting(id){
 const v=state.actor.owner&&section==='aluminum'?state.settings.suppliers.find(v=>v.id===id&&v.category==='aluminum'):null;if(!v)return;
 dialog('واتساب ووجهة التوريد',`<p>${e(v.name)}. سجّل رقمًا مؤكّدًا فقط. لا يتغيّر أي أمر شراء سابق عند حفظ اقتراح وجهة.</p>`+optionField('رقم واتساب بالصيغة الدولية','phone','tel',v.phone)+optionField('اقتراح وجهة التوريد','destinationHint','text',v.destinationHint),x=>({type:'setAlSupplierRouting',supplierId:id,...x}),'حفظ بيانات التوريد');
}
function catalogDialog(){
 if(!state.actor.owner)return;
 const options=(state.supplierChoices??[]).filter(v=>v.category==='aluminum').map(v=>[v.id,v.name]);
 dialog('استيراد كتالوج خامات الألمنيوم',formSelect('المورد الحالي','supplierId',options)+'<label>ملف الكتالوج المجهّز (JSON)<input id="al-catalog-file" type="file" accept=".json,application/json"></label><button type="button" class="btn" data-catalog-preview>معاينة الكتالوج</button><p role="status" data-catalog-state></p><textarea name="catalog" required hidden></textarea>',x=>({type:'importAlCatalog',supplierId:x.supplierId,...JSON.parse(x.catalog)}),'حفظ الكتالوج');
 const f=dlg.querySelector('form'),file=f.querySelector('#al-catalog-file'),text=f.elements.catalog,notice=f.querySelector('[data-catalog-state]'),commit=f.querySelector('.primary');commit.disabled=true;
 file.onchange=()=>{text.value='';commit.disabled=true;notice.textContent='اضغط على المعاينة.';};
 f.querySelector('[data-catalog-preview]').onclick=async()=>{try{const raw=file.files[0];if(!raw||raw.size>21000)throw Error();const c=JSON.parse(await raw.text());if(!c||Object.keys(c).sort().join(',')!=='colors,destinations,products'||!Array.isArray(c.products)||!Array.isArray(c.colors)||!Array.isArray(c.destinations)||!c.products.length)throw Error();text.value=JSON.stringify(c);notice.textContent=`${c.products.length} صنفًا، ${c.colors.length} ألوان، و${c.destinations.length} وجهات. لا تُستورد أوامر قديمة.`;commit.disabled=false;}catch{text.value='';commit.disabled=true;notice.textContent='ملف غير صالح. لم تتغير البيانات.';}};
}

function supplierPOView(group,identity){
 return {code:group.code,customer:group.customer,supplier:group.supplier,destination:group.meta?.destination??'',date:group.meta?.date??'',identity:{name:identity?.name??'نظم أمان',phone:identity?.phone??'',cr:identity?.cr??'',tax:identity?.tax??'',logo:identity?.logo??''},rows:group.lines.map(({name,qty,spec})=>[spec?.sku??'',name,String(qty),spec?.color??''])};
}
function poePdf(images){
 const bytes=new TextEncoder(),chunks=[],offset=[0];let position=0;
 const put=x=>{const b=typeof x==='string'?bytes.encode(x):x;chunks.push(b);position+=b.length;};
 const obj=(i,fn)=>{offset[i]=position;put(`${i} 0 obj\n`);fn();put('\nendobj\n');};
 put('%PDF-1.4\n');obj(1,()=>put('<< /Type /Catalog /Pages 2 0 R >>'));
 obj(2,()=>put(`<< /Type /Pages /Count ${images.length} /Kids [${images.map((_,i)=>`${3+i*3} 0 R`).join(' ')}] >>`));
 images.forEach((image,i)=>{const p=3+i*3;
  obj(p,()=>put(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /P ${p+1} 0 R >> >> /Contents ${p+2} 0 R >>`));
  obj(p+1,()=>{put(`<< /Type /XObject /Subtype /Image /Width 1190 /Height 1684 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.length} >>\nstream\n`);put(image);put('\nendstream');});
  obj(p+2,()=>{const text='q\n595 0 0 842 0 0 cm\n/P Do\nQ';put(`<< /Length ${text.length} >>\nstream\n${text}\nendstream`);});
 });const xref=position,size=offset.length;
 put(`xref\n0 ${size}\n0000000000 65535 f \n`);for(let i=1;i<size;i++)put(`${String(offset[i]).padStart(10,'0')} 00000 n \n`);
 put(`trailer\n<< /Size ${size} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);return new Blob(chunks,{type:'application/pdf'});
}
const materialPDFThemes=Object.freeze({
 aluminum:{name:'الألمنيوم',en:'ALUMINUM',bar:'#75818c',band:'#d8dfe5',header:'#e2e7ec',pale:'#f1f4f6',line:'#b4bec7',ink:'#23303b',muted:'#52616b'},
 glass:{name:'الزجاج',en:'GLASS',bar:'#3886b3',band:'#cbe7f7',header:'#dceefa',pale:'#f0f8fd',line:'#a7c6da',ink:'#123954',muted:'#45687f'},
 accessory:{name:'الإكسسوارات',en:'ACCESSORIES',bar:'#388175',band:'#d7ede6',header:'#e3f2ed',pale:'#f2f8f6',line:'#afc9bf',ink:'#203e3c',muted:'#496863'},
 wpc:{name:'أبواب WPC',en:'WPC',bar:'#877b63',band:'#ebe4d6',header:'#f1ece0',pale:'#f8f5ef',line:'#cec4ad',ink:'#392f23',muted:'#665d4c'}
});
const glassPDFLabel=v=>({clear:'شفاف (Clear)',frosted:'مثلج (Frosted)',sandblast:'مرمل (Sandblast)'}[v]||v||'');
const isolatePdf=x=>'\u2068'+String(x)+'\u2069';
function printMaterialRows(category,lines,{supplierCopy=false}={}){
 const entries=[],groups=new Map(),totals={single:0,double:0,triple:0};
 if(category==='aluminum')return {summary:'',cols:['الكود','الصنف','الكمية','اللون'],widths:[90,224,66,147],entries:lines.map(l=>({cells:[l.spec?.sku||'—',l.name,String(l.qty),l.spec?.color||'—']}))};
 if(category==='accessory')return {summary:'',cols:['النوع','الصنف','العدد','ملاحظات'],widths:[107,170,55,195],entries:lines.map(l=>({cells:[l.spec?.accessoryType||'—',l.name,String(l.qty),l.note||'—']}))};
 if(category==='wpc')return {summary:'',cols:['الصنف','العدد','ملاحظات'],widths:[228,67,232],entries:lines.map(l=>({cells:[l.name,String(l.qty),l.note||'—']}))};
 const m=state.materialRules?.glass;
 for(const line of lines){
  const s=line.spec??{},mode=s.glazing,kind={single:'مفرد',double:'مزدوج',triple:'ثلاثي'}[mode],mult=mode==='double'?2:mode==='triple'?3:1;
  if(!kind){const older=Array.isArray(s.layers)?s.layers.join(' + '):s.layers||'';entries.push({cells:[s.serial||'—',supplierCopy?'—':s.dimensions||'—','—','—',String(line.qty),(supplierCopy?[s.dimensions?'المقاس المسجّل: '+s.dimensions:'',older]:[line.name,older]).filter(Boolean).join('\n'),s.spacer||'—','—']});continue;}
  const spaces=[s.spacerA,mode==='triple'?s.spacerB:''].filter(Boolean).join(' + ');
  const canonical=spaces.split(' + ').filter(Boolean).map(n=>Number(materialNumber(n))===22?'20':String(Number(materialNumber(n))||n)).join(' + ');
  const layers=[s.outer,s.middle,s.inner].filter(Boolean).map(glassPDFLabel);
  const layerNames=mode==='double'?['خارجي','داخلي']:mode==='triple'?['خارجي','وسط','داخلي']:[];
  const described=layers.map((layer,i)=>layerNames[i]?`${layerNames[i]} ${isolatePdf(layer)}`:layer);
  const title=`${kind}: ${described.join(' + ')}${canonical?' | سبيسر '+isolatePdf(canonical):''}`;
  const key=JSON.stringify([mode,layers,canonical]);if(!groups.has(key)){groups.set(key,[]);entries.push({group:title,lines:groups.get(key)});}
  if(totals[mode]!==undefined)totals[mode]+=Number(line.qty)||0;
  const toCm=n=>{if(!n)return '—';const amount=Number(materialNumber(n));return s.dimensionUnit==='mm'?String(Number((amount/10).toFixed(3))):String(amount||n);};
  const parts=[...described,m?.openings?.[s.opening],s.room==='bathroom'?'حمام':'',line.warning?'تنبيه: مثلج أكبر من 250 سم':null];
  groups.get(key).push({cells:[s.serial||'—',toCm(s.width),toCm(s.height),s.section||'—',Array(mult).fill(String(line.qty)).join(' + '),parts.filter(Boolean).join('\n'),canonical||'—',s.uInsert==='yes'?'نعم':'—']});
 }
 const totalText=Object.entries(totals).filter(([,n])=>n).map(([k,n])=>`${isolatePdf(n)} ${k==='single'?'قطعة مفردة':k==='double'?'وحدة مزدوجة':'وحدة ثلاثية'}`).join(' | ');
 return {summary:totalText?`الإجمالي: ${totalText}`:'',cols:['رقم النافذة','العرض (سم)','الارتفاع (سم)','القسم','العدد','الوصف','سبيسر (مم)','U-INSERT'],widths:[52,54,54,62,55,137,60,53],entries};
}
const poIdentityContacts=(identity={})=>[identity.phone&&`Tel: ${identity.phone}`,identity.cr&&`CR: ${identity.cr}`,identity.tax&&`VAT No: ${identity.tax}`].filter(Boolean).join('   |   ');
async function renderMaterialPDF({category,title,lines,code,created,status,party,ref,supplierCopy=false,purchaseOrder=false,customerCode,customerName,revisionLabel}){
 const theme=materialPDFThemes[category];if(!theme||!lines?.length)throw Error('لا توجد بنود للطباعة.');
 await Promise.all([document.fonts.load('700 14px Cairo','طلب خامات الألمنيوم الزجاج'),document.fonts.load('400 11px Cairo','المقاسات بالسنتيمتر')]);
 const brand=state.poIdentity?.name??'نظم أمان',contacts=purchaseOrder&&category==='glass'?poIdentityContacts(state.poIdentity):'',src=state.branding?.logo;let logo=null;if(src){const img=new Image();img.src=src;try{await img.decode();logo=img;}catch{}}
 const {summary,cols,widths,entries}=printMaterialRows(category,lines,{supplierCopy}),left=34,w=527,pages=[];let p,y;
 const xs=widths.map((_,j)=>left+widths.slice(0,j).reduce((a,b)=>a+b,0));
 const rect=(c,x,y,a,b,color,stroke)=>{c.fillStyle=color;c.fillRect(x,y,a,b);if(stroke){c.strokeStyle=stroke;c.lineWidth=.6;c.strokeRect(x,y,a,b);}};
 const font=(c,size,weight=500)=>{c.font=`${weight} ${size}px Cairo, Arial`;};
 function text(c,s,x,y,limit,size=11,weight=500,align='right',ink=theme.ink){const value=String(s??'');font(c,size,weight);while(size>8&&c.measureText(value).width>limit)font(c,size-=.4,weight);c.textAlign=align;c.direction=/[\u0600-\u06ff]/.test(value)?'rtl':'ltr';c.fillStyle=ink;c.fillText(value,x,y,limit);}
 function wrap(c,s,w){const out=[];for(const part of String(s??'').split('\n')){let line='';for(const word of part.split(/\s+/)){const together=line?line+' '+word:word;if(c.measureText(together).width<=w)line=together;else if(c.measureText(word).width>w){if(line)out.push(line);line='';for(const ch of word){if(line&&c.measureText(line+ch).width>w){out.push(line);line='';}line+=ch;}}else{if(line)out.push(line);line=word;}}out.push(line);}return out;}
 function page(){const cv=document.createElement('canvas');cv.width=1190;cv.height=1684;const c=cv.getContext('2d');c.scale(2,2);rect(c,0,0,595,842,'#fff');
  rect(c,left,27,w,45,theme.band);rect(c,left,27,w,5,theme.bar);
  if(logo){const size=Math.min(68/logo.naturalWidth,29/logo.naturalHeight);c.drawImage(logo,left+9,38,logo.naturalWidth*size,logo.naturalHeight*size);}
  text(c,theme.en,left+123,56,105,12,800,'left');text(c,theme.name,548,57,200,18,800);
  text(c,brand,559,contacts?89:94,350,12,750);if(contacts)text(c,contacts,559,106,420,9,500,'right',theme.muted);if(supplierCopy)text(c,title,297.5,contacts?130:125,505,21,800,'center');else text(c,title,559,contacts?130:125,505,21,800);
  const customerIdentity=[customerCode,customerName].filter(Boolean).map(isolatePdf).join(' · ');
  const fields=supplierCopy?[['العميل',customerIdentity],['المورد',party]].filter(([,value])=>value):[['رمز الطلبية',code],['التاريخ',created],['الحالة',status],['المورد',party],['مرجع أمر الشراء',ref]].filter(([,value])=>value);if(fields.length){const cell=w/fields.length;fields.forEach(([label,v],i)=>{const x=left+(fields.length-i-1)*cell;rect(c,x,142,cell,48,theme.pale,theme.line);text(c,label,x+cell-8,159,cell-16,9,650,'right',theme.muted);text(c,v,x+cell-8,179,cell-16,11,750);});}
  if(revisionLabel)text(c,revisionLabel,297.5,201,500,9,750,'center',theme.ink);
  rect(c,left,206,w,27,theme.header,theme.line);cols.forEach((col,j)=>text(c,col,xs[j]+widths[j]/2,224,widths[j]-7,9,800,'center'));p={c,cv};pages.push(p);y=233;
 }
 function group(title){rect(p.c,left,y,w,24,theme.band,theme.line);text(p.c,title,left+w-9,y+16,w-18,10,750);y+=24;}
 function paint(row,continuation){let c=p.c;font(c,10,550);const rs=row.cells.map((v,j)=>wrap(c,v,widths[j]-11));const height=Math.max(28,...rs.map(lines=>lines.length*14+10));if(y+height>772&&y>257){page();if(continuation)group(continuation+' (تابع)');c=p.c;}
  rs.forEach((lines,j)=>{rect(c,xs[j],y,widths[j],height,Math.floor(y/27)%2===0?theme.pale:'#fff',theme.line);lines.forEach((v,k)=>text(c,v,xs[j]+widths[j]/2,y+17+14*k,widths[j]-8,10,j===0?750:500,'center'));});y+=height;
 }
 page();for(const item of entries){if(item.group){if(y>700)page();group(item.group);for(const row of item.lines)paint(row,item.group);}else paint(item);}
 if(summary){if(y+33>779)page();rect(p.c,left,y+9,w,27,theme.pale,theme.line);text(p.c,summary,548,y+27,w-18,10,800);}
 return poePdf(pages.map(({c,cv},i)=>{rect(c,left,792,w,2,theme.bar);if(!supplierCopy)text(c,'نسخة للقراءة والطباعة',559,812,260,9,650,'right',theme.muted);text(c,`${i+1} / ${pages.length}`,left,812,100,9,650,'left',theme.muted);return Uint8Array.from(atob(cv.toDataURL('image/jpeg',.95).split(',')[1]),v=>v.charCodeAt(0));}));
}
const pdfMaterial=(cat)=>Object.hasOwn(materialPDFThemes,cat);
async function downloadMaterialRecord(button,record,options={}){
 if(!record||!pdfMaterial(record.category)||button.disabled)return;
 button.disabled=true;const old=button.textContent;button.textContent='جارٍ تجهيز PDF…';
 try{const blob=await renderMaterialPDF({category:record.category,title:options.title||'طلب خامات داخلي',lines:record.lines,code:record.code,created:record.created,status:options.status??labels[record.status],party:options.party||record.requestSupplier,ref:options.ref||record.poRef,purchaseOrder:options.purchaseOrder===true});exportBlob(blob,`${options.fileTitle||'طلب خامات'} ${materialPDFThemes[record.category].name}${record.code?' '+record.code:''}.pdf`);}
 catch(error){console.error('Material PDF rendering failed:',error);button.textContent='لم يجهز PDF. أعد المحاولة.';button.disabled=false;return;}button.textContent=old;button.disabled=false;
}

async function paintSupplierPO(p){
 await Promise.all([document.fonts.load('700 13px Cairo','أمر شراء'),document.fonts.load('400 12px Cairo','أنواع قطاعات ألمنيوم')]);let logo=null;
 if(p.identity.logo){const img=new Image();img.src=p.identity.logo;try{await img.decode();logo=img;}catch{}}
 const theme=materialPDFThemes.aluminum,margin=36,teal=theme.band,navy=theme.ink,gray=theme.muted,borders=theme.line;
 const widths=p.internal?[78,177,44,80,70,74]:[98,244,58,123];const xs=widths.map((_,i)=>margin+widths.slice(0,i).reduce((a,b)=>a+b,0));const pages=[];let index=0;
 function page(){const cv=document.createElement('canvas');cv.width=1190;cv.height=1684;const c=cv.getContext('2d');c.scale(2,2);c.fillStyle='white';c.fillRect(0,0,595,842);return {cv,c};}
 const font=(c,weight,size)=>{c.font=`${weight} ${size}px Cairo, Arial`;};
 function text(c,v,x,y,size=11,weight=400,align='left',color=navy){font(c,weight,size);c.textAlign=align;c.fillStyle=color;c.direction=/[\u0600-\u06ff]/.test(String(v))?'rtl':'ltr';c.fillText(String(v),x,y);}
 function box(c,x,y,w,h,fill,stroke){if(fill){c.fillStyle=fill;c.fillRect(x,y,w,h);}if(stroke){c.strokeStyle=stroke;c.lineWidth=.7;c.strokeRect(x,y,w,h);}}
 function wrap(c,value,max){const input=String(value??'').trim()||' ',out=[];let line='';for(const word of input.split(/\s+/)){
  if(c.measureText(word).width>max){if(line){out.push(line);line='';}let fragment='';for(const ch of word){if(fragment&&c.measureText(fragment+ch).width>max){out.push(fragment);fragment='';}fragment+=ch;}line=fragment;}
  else if(line&&c.measureText(line+' '+word).width>max){out.push(line);line=word;}else line=line?line+' '+word:word;
 }if(line||!out.length)out.push(line);return out;}
 function fit(c,v,x,y,width,size,weight=400,align='left',color=navy){font(c,weight,size);while(size>7&&c.measureText(String(v)).width>width){size-=.5;font(c,weight,size);}text(c,v,x,y,size,weight,align,color);}
 function header(c){box(c,0,0,595,9,theme.bar);box(c,36,101,126,27,theme.band);fit(c,'الألمنيوم  /  ALUMINUM',99,120,114,9,800,'center');if(logo){const s=Math.min(82/logo.naturalWidth,52/logo.naturalHeight);c.drawImage(logo,36,28,logo.naturalWidth*s,logo.naturalHeight*s);}
  fit(c,p.identity.name,559,41,400,16,800,'right');const contacts=poIdentityContacts(p.identity);if(contacts)fit(c,contacts,559,62,420,9,500,'right',gray);
  text(c,p.internal?'أمر شراء داخلي · غير مخصص للمورد':'أمر شراء / PURCHASE ORDER',297.5,89,19,800,'center');box(c,217,101,161,27,teal);fit(c,`CODE  ${p.code}`,297.5,120,150,12,800,'center','#082d33');
  const cells=[['FROM',p.identity.name],['SUPPLIER',p.supplier],['SEND TO',p.destination],['CUSTOMER',p.customer],['DATE',p.date]].filter(x=>x[1]);const w=523/cells.length;
  cells.forEach(([label,value],i)=>{const x=margin+i*w;box(c,x,143,w,50,theme.pale,borders);text(c,label,x+7,157,8,800,'left',gray);fit(c,value,x+w/2,176,w-12,10,750,'center');});
  if(p.revisionLabel)fit(c,p.revisionLabel,297.5,202,500,9,750,'center',navy);
  box(c,margin,207,523,31,teal);(p.internal?['CODE','PRODUCT NAME','QTY','COLOR','UNIT SAR','LINE SAR']:['CODE','PRODUCT NAME','QTY','COLOR']).forEach((v,i)=>text(c,v,xs[i]+(i===1?8:widths[i]/2),228,10,800,i===1?'left':'center','#082d33'));
 }
 do{const a=page(),c=a.c;header(c);let y=238;
  while(index<p.rows.length){font(c,500,11);const row=p.rows[index].map((v,j)=>wrap(c,v,widths[j]-16));const h=Math.max(31,...row.map(q=>q.length*16+12));if(y+h>783&&y>238)break;
   box(c,margin,y,523,h,index%2===0?theme.pale:'#ffffff',borders);
   row.forEach((lines,j)=>{if(j>0)box(c,xs[j],y,.1,h,null,borders);lines.forEach((v,k)=>{const ltr=!/[\u0600-\u06ff]/.test(v),x=j===1?(ltr?xs[j]+8:xs[j]+widths[j]-8):xs[j]+widths[j]/2;
    text(c,v,x,y+18+k*16,11,j===2?750:500,j===1?(ltr?'left':'right'):'center');});});y+=h;index++;
  }pages.push(a);
 }while(index<p.rows.length);
 return pages.map(({c,cv},i)=>{box(c,margin,804,523,.8,borders);fit(c,p.internal?p.summary:p.identity.name,559,819,420,9,650,'right',gray);text(c,`Page ${i+1} / ${pages.length}`,margin,819,8,500,'left',gray);return Uint8Array.from(atob(cv.toDataURL('image/jpeg',.91).split(',')[1]),v=>v.charCodeAt(0));});
}
const activeDownloadPO=id=>state?.actor.role==='management'?state.groups.find(v=>v.id===id&&['aluminum','glass'].includes(v.category)):undefined;
function exportBlob(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name.replace(/[<>:"/\\|?*\u0000-\u001f]/g,' ').trim();document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),20000);}
const glassSupplierPdfName=g=>{const code=String(g.code??'').replace(/[<>:"/\\|?*\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,' ').trim();return code?'glass order ('+code+').pdf':'glass order.pdf';};
const poName=(g,ext,internal=false)=>g.category==='glass'&&ext==='pdf'&&!internal?glassSupplierPdfName(g):g.category==='glass'?`Nozom-Glass-Supplier-${String(g.ref||'').replace(/[^A-Za-z0-9_-]+/g,'-').slice(0,80)||'PO'}.${ext}`:`${internal?'أمر داخلي':'أمر شراء'} ${g.code}.${ext}`;
async function downloadPOExcel(b,id){
 const g=activeDownloadPO(id);if(!g||b.disabled)return;
 b.disabled=true;const old=b.textContent;
 try{
  const data=g.category==='glass'?glassSupplierRows(glassSupplierLines(g)):null;
  const {plainExcel}=await import('/glass-import.mjs');
  const blob=data?await plainExcel(data.cols,data.entries.flatMap(ent=>ent.lines??[ent]).map(row=>row.cells),'بنود الزجاج'):await plainExcel(['CODE','PRODUCT NAME','QTY','COLOR'],supplierPOView(g,state.poIdentity).rows);
  exportBlob(blob,poName(g,'xlsx'));b.textContent=old;
 }catch(ex){b.textContent=ex.message===glassSupplierUnavailable?'المقاسات ناقصة. راجع البنود.':'تعذّر تنزيل Excel. أعد المحاولة.';}
 finally{b.disabled=false;}
}
async function makePOPDF(g,internal=false){
 const safe=supplierPOView(g,state.poIdentity);if(!internal&&g.revisions>1)safe.revisionLabel=purchaseRevisionCopy(g);if(internal){safe.internal=true;const asSar=n=>Number.isSafeInteger(n)?(n/100).toFixed(2):'';safe.rows=safe.rows.map((row,i)=>{const l=g.lines[i];return [...row,asSar(l.unitPrice),l.unitPrice==null?'':asSar(l.estimate)];});const total=g.lines.reduce((n,l)=>n+l.estimate,0);safe.summary=`${g.lines.some(l=>l.unitPrice==null)?'إجمالي المسعّر فقط':'الإجمالي الداخلي'}: ${asSar(total)} SAR`;}
 return poePdf(await paintSupplierPO(safe));
}
function pdfChoice(id){const g=activeDownloadPO(id);if(!g)return;if(g.category==='glass')return glassPdfChoice(g);dlg.innerHTML=`<div class="fields order-details"><h2>خيارات PDF لأمر الشراء</h2><button type="button" class="btn primary" data-print="supplier">تنزيل نسخة المورد بلا أسعار</button><button type="button" class="btn" data-print="internal">تنزيل نسخة داخلية بالأسعار</button><button type="button" class="btn" data-preview-internal>عرض التسعير الداخلي</button><p role="status"></p><button type="button" class="btn" data-close>إغلاق</button></div>`;
 dlg.querySelector('[data-close]').onclick=()=>closeWorkspaceScreen();dlg.querySelector('[data-preview-internal]').onclick=()=>openChildScreen(()=>showInternalPO(id));for(const b of dlg.querySelectorAll('[data-print]'))b.onclick=async()=>{b.disabled=true;try{const internal=b.dataset.print==='internal';exportBlob(await makePOPDF(g,internal),poName(g,'pdf',internal));}catch{const msg=b.closest('.fields')?.querySelector('[role=status]');if(msg)msg.textContent='تعذّر إعداد PDF. لم يُرسل شيء.';}finally{b.disabled=false;}};showWorkspaceScreen();}
function shareSupplierPO(id){const g=activeDownloadPO(id);if(!g)return;const glass=g.category==='glass';if(glass&&!glassSupplierReady(g))return glassPdfChoice(g);const safe=glass?{supplier:g.supplier,destination:g.meta?.destination??''}:supplierPOView(g,state.poIdentity),route=state.supplierChoices?.find(v=>v.id===g.supplierId&&v.category===g.category);dlg.innerHTML=`<div class="fields order-details"><h2>مراجعة نسخة المورد</h2><p>المورد: ${e(safe.supplier)}<br>الوجهة: ${e(safe.destination||'غير محددة')}<br>رقم واتساب المسجّل: <bdi>${e(route?.phone||'غير مسجّل لهذا الأمر')}</bdi></p>${formSelect('الرقم الذي ستتحقق منه عند المشاركة','shareTarget',[...(route?.phone?[['recorded',`الرقم المسجّل: ${route.phone}`]]:[]),['manual','اختيار جهة اتصال يدويًا']]).replace(' required','')}<p>${glass?'ملف الزجاج فيه كود العميل واسمه، واسم المورد، وبنود الزجاج. ':''}المرفق نسخة PDF بلا أسعار. يمكنك اختيار واتساب من قائمة المشاركة إن كان متاحًا، أو تنزيل الملف وإرفاقه بنفسك. لا يُعد هذا إرسالًا ولا يغيّر حالة الأمر.</p><label class="po-review"><input type="checkbox" data-share-confirm> تحققت من المورد وأريد نسخة بلا أسعار</label><p role="status"></p><div class="actions"><button type="button" class="btn primary" data-share-generate disabled>إعداد المرفق</button><button type="button" class="btn" data-close>إغلاق</button></div></div>`;
 const confirm=dlg.querySelector('[data-share-confirm]'),b=dlg.querySelector('[data-share-generate]'),status=dlg.querySelector('[role=status]');const target=dlg.querySelector('[name=shareTarget]');let file;const sync=()=>{b.disabled=!confirm.checked||!target.value;};confirm.onchange=target.onchange=sync;b.onclick=async()=>{if(!confirm.checked||!target.value)return;if(file&&navigator.canShare?.({files:[file]})){try{await navigator.share({files:[file]});}catch(err){if(err.name!=='AbortError')exportBlob(file,file.name);}return;}b.disabled=true;try{file=new File([await(glass?makeGlassSupplierPDF(g):makePOPDF(g))],poName(g,'pdf'),{type:'application/pdf'});if(navigator.canShare?.({files:[file]})){b.textContent='فتح خيارات المشاركة';status.textContent='المرفق جاهز. اختر واتساب والجهة بنفسك.';}else{exportBlob(file,file.name);status.textContent='نُزّل الملف؛ يمكنك إرفاقه يدويًا.';}}catch{status.textContent='تعذّر إعداد المرفق. لم يُرسل شيء.';}finally{sync();}};dlg.querySelector('[data-close]').onclick=()=>closeWorkspaceScreen();showWorkspaceScreen();}

// Only managers get this first version while audience and product content are undecided.
const catalogPanels={
 windows:{tone:'windows',art:'<rect x="3" y="4" width="26" height="22" rx="2" fill="currentColor" opacity=".12"/><path d="M17 5v20H5V5z" fill="white" opacity=".9"/><path d="M3 25V6a2 2 0 0 1 2-2h22a2 2 0 0 1 2 2v19M2 27h28M17 4v22M4 15h13M21 13l4-4m-4 8 5-5M19 18v3"/>'},
 doors:{tone:'doors',art:'<path d="M10 28V10a6 6 0 0 1 12 0v18z" fill="currentColor" opacity=".13"/><path d="M7 28V10a9 9 0 1 1 18 0v18M3 28h26M10 28V10a6 6 0 0 1 12 0v18M18 17h2"/><path d="M14 8h4v6h-4zM14 21h4v4h-4z" stroke-width="1.4"/>'},
 wpc:{tone:'wpc',art:'<rect x="7" y="3" width="18" height="25" rx="2" fill="currentColor" opacity=".12"/><path d="M7 28V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v23M4 29h24M10 7l11 4M10 11l11 4M10 15l11 4M10 19l11 4M10 23l11 4"/><path d="M19 16h3" stroke="white" stroke-width="3.5"/><path d="M19 16h3"/>'},
 custom:{tone:'custom',art:'<path d="M3 11l13-7 13 7-13 7z" fill="currentColor" opacity=".14"/><path d="M3 11l13-7 13 7v13l-13 6-13-6V11zm0 0 13 7 13-7M16 18v12M9 8l13 7"/>'}
};
const catalogPanelMark=k=>{const {tone,art}=Object.hasOwn(catalogPanels,k)?catalogPanels[k]:catalogPanels.custom;return `<span class="nz-catalog-icon" data-panel-icon="${tone}" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false">${art}</svg></span>`;};
const catalogSection=(v)=>`<button type="button" class="nz-catalog-card" data-tab="catalog" data-subpage="${e(v.id)}">${catalogPanelMark(v.id)}<span class="nz-catalog-name">${e(v.name)}</span><span class="nz-catalog-arrow" aria-hidden="true">‹</span></button>`;
function catalogPage(){const list=state.productCatalog??[],selected=catalogTarget();if(selected)return catalogFolder(selected);return `<section class="nz-catalog" aria-labelledby="nz-catalog-sections"><div class="nz-catalog-head"><div><h2 id="nz-catalog-sections">أقسام الكتالوج</h2><p>اختار قسم عشان تشوف المنتجات.</p></div>${button('+ إضافة قسم','catalog-add')}</div>${catalogBackupActions()}<div class="nz-catalog-grid">${list.map(catalogSection).join('')}</div></section>`;}
function addCatalogSection(){if(!state.actor.owner)return;dlg.innerHTML=`<form class="fields nz-catalog-form"><h1>إضافة قسم للكتالوج</h1><p>اكتب اسم القسم زي ما تحب يظهر في الكتالوج.</p><label>اسم القسم<input name="name" required maxlength="60" autocomplete="off" placeholder="مثلاً: الواجهات"></label><p class="error" role="alert" hidden></p><div class="actions"><button class="btn primary" type="submit">حفظ القسم</button><button class="btn" type="button" data-close>إلغاء</button></div></form>`;const form=dlg.querySelector('form');form.querySelector('[data-close]').onclick=closeWorkspaceScreen;form.onsubmit=async ev=>{ev.preventDefault();if(busy)return;const name=form.elements.name.value.trim().replace(/\s+/gu,' '),err=form.querySelector('[role=alert]'),submit=form.querySelector('[type=submit]');if(!name){err.textContent='اكتب اسم القسم.';err.hidden=false;return;}busy=true;submit.disabled=true;err.hidden=true;try{state=await api('/api/action',{type:'addProductCatalogSection',division:section,revision:state.revision,name});notice='تمت إضافة القسم للكتالوج.';closeForCommit();render();}catch(ex){err.textContent=ex.message;err.hidden=false;}finally{busy=false;submit.disabled=false;}};showWorkspaceScreen();}

const glassSupplierUnavailable='راجع مقاسات الزجاج والطبقات في البنود الناقصة قبل ما تجهّز نسخة للمورد. النسخة الداخلية لسه متاحة.';
const glassLast=Object.freeze({serial:'',section:'',width:'',height:'',dimensionUnit:'',glazing:'',opening:'',room:'',outer:'',middle:'',inner:'',spacerA:'',spacerB:'',uInsert:'',dimensions:'',layers:'',spacer:''});
const technicalGlass=s=>Object.fromEntries(Object.keys(glassLast).filter(k=>Object.hasOwn(s??{},k)).map(k=>[k,s[k]]));
function glassSupplierReady(g){return !!g?.supplier&&g.lines?.length>0&&g.lines.every(l=>{
 const s=l.spec??{};
 if(!Number.isSafeInteger(l.qty)||l.qty<1)return false;
 if(['single','double','triple'].includes(s.glazing))return !!(s.serial&&Number(s.width)>0&&Number(s.height)>0&&['cm','mm'].includes(s.dimensionUnit)&&s.outer&&(s.glazing==='single'||s.inner&&Number(s.spacerA)>0)&&(s.glazing!=='triple'||s.middle&&Number(s.spacerB)>0));
 return !!(typeof s.dimensions==='string'&&s.dimensions.trim()&&(typeof s.layers==='string'&&s.layers.trim()||Array.isArray(s.layers)&&s.layers.some(Boolean)));
});}
function glassSupplierLines(g){
 if(!glassSupplierReady(g))throw Error(glassSupplierUnavailable);
 return g.lines.map(l=>({qty:l.qty,spec:technicalGlass(l.spec),warning:l.warning===true}));
}
function glassSupplierData(g){
 // Only the linked customer's code/name, selected supplier, and technical lines go in this PDF.
 return {customerCode:g.code,customerName:g.customer,party:g.supplier,lines:glassSupplierLines(g)};
}
function glassSupplierRows(lines){return printMaterialRows('glass',lines,{supplierCopy:true});}
function makeGlassSupplierPDF(g){const external=glassSupplierData(g);return renderMaterialPDF({category:'glass',title:'أمر شراء زجاج',supplierCopy:true,purchaseOrder:true,revisionLabel:g.revisions>1?purchaseRevisionCopy(g):'',...external});}
function glassInternalPdf(b,g){return downloadMaterialRecord(b,g,{title:'أمر شراء زجاج · نسخة داخلية',fileTitle:'أمر شراء داخلي',purchaseOrder:true,party:g?.supplier,ref:g?.ref,status:g?.ordered?'طُلب من المورد':'أمر شراء داخلي'});}
function showGlassInternalPO(g){
 dlg.innerHTML=`<section class="fields order-details"><h2>أمر شراء زجاج · نسخة داخلية</h2><p><bdi>${e(g.code)}</bdi> · ${e(g.customer)} · ${e(g.supplier)} · <bdi>${e(g.ref)}</bdi></p><ol class="po-line-list">${g.lines.map(l=>`<li>${materialDisplay('glass',l)}</li>`).join('')}</ol><div class="actions"><button class="btn primary" type="button" data-glass-internal-download>تنزيل نسخة داخلية PDF</button><button class="btn" type="button" data-close>إغلاق</button></div></section>`;
 const b=dlg.querySelector('[data-glass-internal-download]');b.onclick=()=>glassInternalPdf(b,g);dlg.querySelector('[data-close]').onclick=()=>closeWorkspaceScreen();showWorkspaceScreen();
}
function glassPdfChoice(g){
 const ok=glassSupplierReady(g);
 dlg.innerHTML=`<section class="fields order-details glass-supplier-tools"><h2>خيارات PDF لأمر شراء الزجاج</h2><p>المورد: <strong>${e(g.supplier)}</strong> · مرجع الأمر: <bdi>${e(g.ref)}</bdi></p>${ok?'<p>نسخة المورد فيها كود العميل واسمه، واسم المورد، وبنود الزجاج والمقاسات. من غير أسعار أو ملاحظات داخلية. التنزيل ما بيبعتش الملف.</p>':`<p class="material-alert">${e(glassSupplierUnavailable)}</p>`}<div class="glass-supplier-choices"><button type="button" class="btn primary" data-print="supplier" ${ok?'':'disabled'}>تنزيل نسخة المورد بلا أسعار</button><button type="button" class="btn" data-print="internal">تنزيل نسخة داخلية PDF</button><button type="button" class="btn" data-preview-internal>عرض النسخة الداخلية</button></div><p role="status"></p><button type="button" class="btn" data-close>إغلاق</button></section>`;
 const supplier=dlg.querySelector('[data-print=supplier]'),inside=dlg.querySelector('[data-print=internal]'),status=dlg.querySelector('[role=status]');
 dlg.querySelector('[data-close]').onclick=()=>closeWorkspaceScreen();dlg.querySelector('[data-preview-internal]').onclick=()=>openChildScreen(()=>showGlassInternalPO(g));
 supplier.onclick=async()=>{if(!ok||supplier.disabled)return;supplier.disabled=true;status.textContent='جارٍ تجهيز PDF…';try{exportBlob(await makeGlassSupplierPDF(g),poName(g,'pdf'));status.textContent='اتجهزت نسخة المورد للتنزيل. لم يُرسل شيء.';}catch{status.textContent='تعذّر إعداد PDF. لم يُرسل شيء.';}finally{supplier.disabled=false;}};
 inside.onclick=()=>glassInternalPdf(inside,g);showWorkspaceScreen();
}

const purchaseRevisionCopy=g=>`نسخة معدّلة ${g.revisions>1?'رقم '+g.revisions:''} · تحلّ محل النسخة السابقة`;
function purchaseRevisionForm(id){
 const g=state.groups.find(v=>v.id===id);if(!g||g.revisionBlock||state.actor.role!=='management')return;
 const item=(key,label,value,options='')=>`<label>${e(label)}<input name="${key}" value="${e(value)}" ${options}></label>`;
 const lines=g.lines.map((l,i)=>{const s=l.spec??{};return `<fieldset class="po-revision-line" data-revision-line><legend>البند ${i+1} · <bdi>${e(g.category==='glass'?s.serial:l.name)}</bdi></legend><div class="po-revision-grid">${g.category==='glass'?item('width','العرض',s.width,'inputmode="decimal" required')+item('height','الارتفاع',s.height,'inputmode="decimal" required')+formSelect('الوحدة','dimensionUnit',[['cm','سم'],['mm','مم']],s.dimensionUnit):item('name','اسم الصنف',l.name,'maxlength="180" required')}${item('qty','الكمية',l.qty,l.estimate||l.unitPrice!=null?'readonly':'inputmode="decimal" required')}${g.category==='aluminum'?item('sku','كود القطاع',s.sku,'maxlength="130"')+item('color','اللون',s.color,'maxlength="130"'):g.category==='accessory'?item('accessoryType','نوع الإكسسوار',s.accessoryType,'maxlength="120"'):''}</div></fieldset>`;}).join('');
 const revision=state.revision,division=section;
 dlg.innerHTML=`<form class="fields po-revision-form"><h2>تعديل أمر شراء ${e(types[g.category])}</h2><p><bdi>${e(g.code)}</bdi> · ${e(g.customer)} · ${e(g.supplier)}</p><p>هتفضل النسخة ${g.revisions} في سجلّ التعديلات. الحفظ يجهّز نسخة ${g.revisions+1} وما يرسلش حاجة.</p>${g.ordered?'<p class="material-alert">الأمر مسجّل كمطلوب من المورد. راجع النسخة الجديدة، وابعتها بنفسك بدل السابقة، وبعدها سجّل إنك أرسلتها.</p>':''}${lines}${item('reason','سبب التعديل','','required maxlength="120"')}<p class="error" role="alert" hidden></p><div class="actions"><button type="submit" class="btn primary">حفظ نسخة معدّلة</button><button type="button" data-close class="btn">إلغاء</button></div></form>`;
 const f=dlg.querySelector('form');f.querySelector('[data-close]').onclick=closeWorkspaceScreen;f.onsubmit=async ev=>{
  ev.preventDefault();if(busy)return;busy=true;const b=f.querySelector('.primary'),err=f.querySelector('[role=alert]');b.disabled=true;err.hidden=true;
  const v=[...f.querySelectorAll('[data-revision-line]')].map((row,i)=>Object.fromEntries([['id',g.lines[i].id],...[...row.querySelectorAll('input,select')].map(x=>[x.name,x.value])]));
  try{state=await api('/api/action',{type:'revisePurchase',division,order:g.order,group:g.id,revision,number:g.revisions,lines:v,reason:f.elements.reason.value});notice='اتحفظت النسخة المعدّلة. ما اتبعتش حاجة للمورد.';openPurchase.add(g.id);closeForCommit();}
  catch(error){err.textContent=error.message;err.hidden=false;err.scrollIntoView({block:'nearest'});}finally{busy=false;b.disabled=false;}
 };showWorkspaceScreen();
}
function purchaseRevisionHistory(id){
 const g=state.groups.find(v=>v.id===id);if(!g?.history?.length||state.actor.role!=='management')return;
 dlg.innerHTML=`<section class="fields po-revision-form"><h2>سجل تعديلات أمر الشراء</h2><p>النسخة الحالية: ${g.revisions} · ${e(g.supplier)}</p><p>البنود المحفوظة هنا للمراجعة، وليست نسخة للإرسال.</p>${[...g.history].reverse().map(r=>`<details class="record po-history-item"><summary>النسخة السابقة ${r.number-1} · تم تعديلها <bdi>${e(r.date)}</bdi></summary><p>${e(r.reason)}</p><p><bdi>${e(r.code)}</bdi> · ${e(r.customer)} · ${e(r.supplier)}</p><ol>${r.lines.map(l=>'<li>'+materialDisplay(g.category,l)+'</li>').join('')}</ol></details>`).join('')}<button type="button" class="btn" data-close>العودة</button></section>`;dlg.querySelector('[data-close]').onclick=closeWorkspaceScreen;showWorkspaceScreen();
}
function confirmPurchaseRevision(id){
 const g=state.groups.find(v=>v.id===id);if(!g?.revisionPending)return;
 dialog('تسجيل إرسال النسخة المعدّلة','<p>استخدم ده بعد ما تكون بعتّ النسخة للمورد بنفسك. الزر ما بيرسلش ملف.</p><label><input type="checkbox" required name="confirmed"> أرسلت النسخة المعدّلة للمورد</label>',x=>({type:'confirmRevisionResent',order:g.order,group:g.id,confirmed:x.confirmed==='on'}),'تسجيل الإرسال');
}
async function genericRevisionPdf(b,id){
 const g=state.groups.find(v=>v.id===id);if(!g||g.revisions<2||!['accessory','wpc'].includes(g.category)||state.actor.role!=='management'||b.disabled)return;
 b.disabled=true;try{const lines=g.lines.map(l=>({name:l.name,qty:l.qty,spec:g.category==='accessory'?{accessoryType:l.spec?.accessoryType}:undefined}));exportBlob(await renderMaterialPDF({category:g.category,title:'أمر شراء '+types[g.category],supplierCopy:true,party:g.supplier,revisionLabel:purchaseRevisionCopy(g),lines}),`purchase revision (${g.ref}).pdf`);}catch{b.textContent='لم يجهز الملف. أعد المحاولة.';}finally{b.disabled=false;}
}

const catalogTarget=()=>{
 const [parent,category='']=subpage.split('/'),v=state.productCatalog?.find(x=>x.id===parent);
 if(!v)return null;
 const sub=(state.productCatalogSubcategories??[]).filter(x=>x.parent===parent),child=sub.find(x=>x.id===category);
 return {v,sub,child,category:child?.id??'',key:parent+(child?'/'+child.id:'')};
};
const catalogPath=(leaf,t,more={})=>'/api/catalog/'+leaf+'?'+new URLSearchParams({section:t.v.id,...(t.category?{category:t.category}:{}),...more});
let catalogGallery=null;
const catalogNav=(title,key)=>`<button type="button" class="btn nz-catalog-back" data-tab="catalog"${key?` data-subpage="${e(key)}"`:''}>${e(title)}</button>`;
function catalogFolder(t){
 const title=t.child?.name??t.v.name,g=catalogGallery?.key===t.key?catalogGallery:null;
 const photos=g?.photos??[],heading=t.child?'الصور':'صور القسم';
 const gallery=!g||g.pending?'<p class="nz-cat-message" role="status">جارٍ تحميل الصور…</p>':g.error?`<p class="nz-cat-message" role="alert">${e(g.error)}</p>${button('إعادة التحميل','catalog-reload')}`:photos.length?`<div class="nz-cat-photos">${photos.map((p,i)=>{const src=e(catalogPath('photo',t,{id:p.id}));return `<a href="${src}" target="_blank" rel="noopener" aria-label="فتح صورة ${i+1} من ${e(title)}"><img src="${src}" loading="lazy" decoding="async" alt="${e(title)}، صورة ${i+1}"></a>`;}).join('')}</div>`:`<div class="nz-cat-message">${catalogPanelMark(t.v.id)}<p>مفيش صور ${t.child?'في التصنيف ده':'في القسم ده'} لسه.</p></div>`;
 return `<section class="nz-catalog nz-cat-folder" aria-labelledby="catalog-folder-title"><div class="nz-cat-crumb">${catalogNav('أقسام الكتالوج','')}${t.child?catalogNav(t.v.name,t.v.id):''}</div><header class="nz-catalog-head nz-cat-folder-head"><div><p>${t.child?e(t.v.name):'كتالوج نظم أمان'}</p><h2 id="catalog-folder-title">${e(title)}</h2></div><div class="nz-cat-actions">${!t.child?button('+ إضافة تصنيف فرعي','catalog-category-add'):''}${button('+ إضافة صور','catalog-photo-add')}</div></header>${!t.child?`<section class="nz-cat-subgroup" aria-labelledby="catalog-sub-heading"><h3 id="catalog-sub-heading">التصنيفات الفرعية</h3>${t.sub.length?`<div class="nz-catalog-grid">${t.sub.map(c=>`<button type="button" class="nz-catalog-card" data-tab="catalog" data-subpage="${e(t.v.id+'/'+c.id)}">${catalogPanelMark('custom')}<span class="nz-catalog-name">${e(c.name)}</span><span class="nz-catalog-arrow" aria-hidden="true">‹</span></button>`).join('')}</div>`:'<p>مفيش تصنيفات فرعية لسه.</p>'}</section>`:''}<section class="nz-cat-photoarea" aria-label="${heading}"><h3>${heading}</h3>${gallery}</section></section>`;
}
async function loadCatalogGallery(){
 if(tab!=='catalog'||!state?.actor.owner)return;
 const target=catalogTarget();if(!target)return;
 const marker={};catalogGallery={key:target.key,marker,photos:null,pending:true};render();
 try{const data=await api(catalogPath('photos',target));if(catalogGallery?.marker===marker)catalogGallery={key:target.key,photos:data.photos};}
 catch(ex){if(catalogGallery?.marker===marker)catalogGallery={key:target.key,error:ex.message};}
 if(state?.actor.owner&&tab==='catalog'&&catalogTarget()?.key===target.key&&catalogGallery?.marker!==marker)render();
}
function addCatalogSubcategory(){
 const t=catalogTarget();if(!t||t.child||!state.actor.owner)return;
 const revision=state.revision;
 dlg.innerHTML=`<form class="fields nz-catalog-form nz-cat-edit"><p class="nz-cat-kicker">${e(t.v.name)}</p><h1>إضافة تصنيف فرعي</h1><p>التصنيف الجديد هيظهر داخل «${e(t.v.name)}».</p><label>اسم التصنيف<input name="name" required maxlength="60" autocomplete="off"></label><p class="error" role="alert" hidden></p><div class="actions"><button class="btn primary" type="submit">حفظ التصنيف</button><button class="btn" type="button" data-close>إلغاء</button></div></form>`;
 const f=dlg.querySelector('form'),err=f.querySelector('[role=alert]'),save=f.querySelector('[type=submit]');
 f.querySelector('[data-close]').onclick=()=>{if(!busy)closeWorkspaceScreen();};
 f.onsubmit=async ev=>{ev.preventDefault();if(busy)return;const name=f.elements.name.value.trim().replace(/\s+/gu,' ');if(!name){err.textContent='اكتب اسم التصنيف.';err.hidden=false;return;}busy=true;save.disabled=true;err.hidden=true;
  try{state=await api('/api/action',{type:'addProductCatalogSubcategory',division:section,revision,parent:t.v.id,name});notice='تمت إضافة التصنيف.';closeForCommit();render();}
  catch(ex){err.textContent=ex.message;err.hidden=false;}
  finally{busy=false;save.disabled=false;}
 };
 showWorkspaceScreen();
}
async function catalogPreparePhoto(f){
 if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>12*1024*1024)throw Error('اختار صور JPG أو PNG أو WebP، لحد ١٢ ميجابايت للصورة الواحدة.');
 const bitmap=await createImageBitmap(f).catch(()=>null);
 if(!bitmap||!bitmap.width||!bitmap.height||bitmap.width*bitmap.height>36e6){bitmap?.close();throw Error('صورة مش قابلة للفتح أو أبعادها كبيرة جدًا. اختار نسخة أصغر.');}
 try{
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  for(const [edge,quality] of [[1600,.86],[1600,.72],[1280,.72],[960,.66],[720,.62]]){
   const scale=Math.min(1,edge/Math.max(bitmap.width,bitmap.height));canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(bitmap,0,0,canvas.width,canvas.height);
   const blob=await new Promise(ok=>canvas.toBlob(ok,'image/jpeg',quality));if(blob?.type==='image/jpeg'&&blob.size<=300*1024)return blob;
  }
 }finally{bitmap.close();}
 throw Error('الصورة كبيرة بعد التصغير. اختار نسخة أصغر.');
}
function addCatalogPhotos(){
 const t=catalogTarget();if(!t||!state.actor.owner)return;
 const name=t.child?t.v.name+' / '+t.child.name:t.v.name;
 dlg.innerHTML=`<form class="fields nz-catalog-form nz-cat-edit"><p class="nz-cat-kicker">${e(name)}</p><h1>إضافة صور</h1><p>اختار الصور من جهازك. الصور هتتحفظ داخل «${e(name)}» وتظهر لمدير النظام فقط.</p><label class="nz-cat-file">اختار الصور من جهازك<input name="images" type="file" accept="image/jpeg,image/png,image/webp" multiple aria-describedby="catalog-photo-help"></label><p id="catalog-photo-help">تقدر تختار لحد ٤ صور في المرة؛ JPG أو PNG أو WebP، لحد ١٢ ميجابايت للصورة قبل التصغير.</p><div class="nz-cat-staging" aria-label="معاينة الصور"></div><p class="nz-cat-status" role="status" aria-live="polite"></p><p class="error" role="alert" hidden></p><div class="actions"><button class="btn primary" type="submit" disabled>رفع الصور</button><button class="btn" type="button" data-close>إلغاء</button></div></form>`;
 const f=dlg.querySelector('form'),input=f.elements.images,err=f.querySelector('[role=alert]'),status=f.querySelector('[role=status]'),save=f.querySelector('[type=submit]'),preview=f.querySelector('.nz-cat-staging');
 let picked=[],urls=[],token=0,batch='';
 const clear=()=>{for(const u of urls)URL.revokeObjectURL(u);urls=[];preview.replaceChildren();};
 const error=(s='')=>{err.textContent=s;err.hidden=!s;};
 dlg.addEventListener('close',()=>{token++;clear();},{once:true});
 f.querySelector('[data-close]').onclick=()=>{if(!busy)closeWorkspaceScreen();};
 input.onchange=async()=>{
  const n=++token,files=[...input.files];picked=[];clear();save.disabled=true;error();status.textContent='';
  if(!files.length)return;
  if(files.length>4){error('اختار ٤ صور أو أقل في المرة.');return;}
  status.textContent='جارٍ تجهيز الصور…';
  try{
   const staged=[];for(const file of files){staged.push(await catalogPreparePhoto(file));if(n!==token)return;}
   batch=crypto.randomUUID();picked=staged;for(const [i,b] of picked.entries()){const img=document.createElement('img');img.alt=`معاينة الصورة ${i+1}`;img.src=URL.createObjectURL(b);urls.push(img.src);preview.append(img);}
   save.disabled=false;status.textContent='الصور جاهزة للرفع.';
  }catch(ex){if(n===token){status.textContent='';error(ex.message);}}
 };
 f.onsubmit=async ev=>{
  ev.preventDefault();if(busy||!picked.length)return;busy=true;save.disabled=true;input.disabled=true;error();status.textContent='جارٍ رفع الصور…';
  try{
   const body=new FormData();for(const b of picked)body.append('photo',b,'catalog.jpg');
   const r=await fetch(catalogPath('photos',t,{batch}),{method:'POST',cache:'no-store',headers:{'X-CSRF-Token':state.csrf},body});const result=await r.json();if(!r.ok)throw Error(result.error||'تعذّر رفع الصور.');
   notice='تم حفظ الصور في الكتالوج.';catalogGallery=null;closeForCommit();void loadCatalogGallery();
  }catch(ex){status.textContent='';error(ex.message||'تعذّر رفع الصور. حاول تاني.');}
  finally{busy=false;input.disabled=false;save.disabled=false;}
 };
 showWorkspaceScreen();
}

function catalogBackupActions(){return `<div class="nz-cat-backup-actions" aria-label="نسخ الكتالوج">${button('تنزيل نسخة الكتالوج','catalog-backup-download')}${button('اختبار استعادة الكتالوج','catalog-backup-verify')}</div>`;}
async function collectCatalogArchive({loader,progress=()=>{}}){
 const manifest=loader.checkCatArchiveManifest(await api('/api/catalog/backup-manifest'));
 const photos=new Array(manifest.photos.length);
 let cursor=0,done=0;
 const read=async()=>{while(cursor<photos.length){const i=cursor++,p=manifest.photos[i];const res=await fetch(catalogPath('photo',{v:{id:p.section},category:p.category},{id:p.id}),{cache:'no-store'});if(!res.ok||res.headers.get('content-type')!=='image/jpeg')throw Error('تعذّر تنزيل صورة من الكتالوج. حاول تاني.');const bytes=new Uint8Array(await res.arrayBuffer());if(bytes.length!==p.size)throw Error('الكتالوج اتغيّر أثناء النسخ. حاول تاني.');photos[i]=bytes;progress(++done,photos.length);}};
 await Promise.all(Array.from({length:Math.min(3,photos.length)},read));return {manifest,photos};
}
function catalogBackupScreen(restore){
 if(!state?.actor.owner)return;
 dlg.innerHTML=`<form class="fields nz-catalog-form nz-cat-edit"><p class="nz-cat-kicker">كتالوج نظم أمان</p><h1>${restore?'اختبار استعادة الكتالوج':'تنزيل نسخة الكتالوج'}</h1><p>${restore?'افتح النسخة في معاينة على جهازك للتأكد من الصور ومكان كل صورة. الاختبار ما بيغيّرش الكتالوج على السيرفر.':'احفظ نسخة مشفّرة من الأقسام والتصنيفات والصور وروابطها مع بعض. ما فيهاش طلبيات أو بيانات عملاء.'}</p>${restore?'<label class="nz-cat-file">ملف نسخة الكتالوج<input name="file" type="file" accept=".nozom-catalog,application/octet-stream" required></label>':''}<label>عبارة حماية النسخة<input name="phrase" type="password" required maxlength="128" ${restore?'autocomplete="off"':'minlength="12" autocomplete="new-password"'}></label>${!restore?'<label>أعد كتابة عبارة الحماية<input name="repeat" type="password" required minlength="12" maxlength="128" autocomplete="new-password"></label><p>احتفظ بالعبارة في مكان منفصل. من غيرها مش هتقدر تفتح النسخة.</p>':''}<p class="nz-cat-status" role="status" aria-live="polite"></p><p class="error" role="alert" hidden></p><div class="actions"><button class="btn primary" type="submit">${restore?'افتح النسخة في معاينة':'نزّل النسخة المشفّرة'}</button><button class="btn" type="button" data-close>إلغاء</button></div></form>`;
 const f=dlg.querySelector('form'),save=f.querySelector('[type=submit]'),err=f.querySelector('[role=alert]'),status=f.querySelector('[role=status]');
 f.querySelector('[data-close]').onclick=()=>{if(!busy)closeWorkspaceScreen();};
 f.onsubmit=async ev=>{
  ev.preventDefault();if(busy)return;const phrase=f.elements.phrase.value;err.hidden=true;status.textContent='';
  if(!restore&&phrase!==f.elements.repeat.value){err.textContent='العبارتين مش متطابقتين.';err.hidden=false;return;}
  busy=true;save.disabled=true;
  try{
   const loader=await import('/catalog-archive.mjs?v='+encodeURIComponent(BUILD??''));
   if(restore){
    const file=f.elements.file.files[0];if(!file||file.size>loader.MAX_CATALOG_ARCHIVE)throw Error('اختار ملف نسخة كتالوج ضمن الحجم المسموح.');
    status.textContent='جارٍ فتح النسخة على جهازك…';
    const result=await loader.openCatalogArchive(await file.arrayBuffer(),phrase);f.reset();catalogRestorePreview(result);
   }else{
    status.textContent='جارٍ تجهيز نسخة الكتالوج…';
    const {manifest,photos}=await collectCatalogArchive({loader,progress:(i,n)=>{status.textContent=`جارٍ قراءة الصور: ${i} من ${n}`;}});
    status.textContent='جارٍ تشفير النسخة…';
    const file=await loader.createCatalogArchive(manifest,photos,phrase);
    const u=URL.createObjectURL(file),a=document.createElement('a');a.href=u;a.download=`nozom-catalog-${today()}.nozom-catalog`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),45000);
    f.reset();status.textContent='تم تجهيز النسخة المشفّرة للتنزيل.';
   }
  }catch(ex){status.textContent='';err.textContent=ex.message;err.hidden=false;}
  finally{busy=false;save.disabled=false;}
 };
 showWorkspaceScreen();
}
function catalogRestorePreview({manifest:m,photos}){
 const count=new Intl.NumberFormat('ar-SA');
 const groups=m.sections.flatMap(s=>[{section:s.id,category:'',name:s.name},...m.subcategories.filter(c=>c.parent===s.id).map(c=>({section:s.id,category:c.id,name:s.name+' / '+c.name}))]);
 dlg.innerHTML=`<section class="fields nz-catalog-form nz-cat-edit nz-cat-restored"><p class="nz-cat-kicker">نسخة مشفّرة · معاينة على جهازك</p><h1>معاينة الكتالوج المستعاد</h1><p role="status">الأقسام الرئيسية: ${count.format(m.sections.length)} · التصنيفات الفرعية: ${count.format(m.subcategories.length)} · الصور: ${count.format(m.photos.length)}.</p><p>ما اتغيرش أي شيء على السيرفر.</p><label>اختار القسم أو التصنيف<select name="catalog-restore-folder">${groups.map((g,i)=>`<option value="${i}">${e(g.name)}</option>`).join('')}</select></label><div data-restore-images></div><div class="actions"><button class="btn" type="button" data-close>رجوع للكتالوج</button></div></section>`;
 const select=dlg.querySelector('select'),out=dlg.querySelector('[data-restore-images]');let urls=[];
 const clear=()=>{for(const link of urls)URL.revokeObjectURL(link);urls=[];};
 const renderFolder=()=>{
  clear();out.replaceChildren();const g=groups[Number(select.value)],grid=document.createElement('div');grid.className='nz-cat-photos';
  for(const [i,p] of m.photos.entries())if(p.section===g.section&&p.category===g.category){const el=document.createElement('a'),img=document.createElement('img');const src=URL.createObjectURL(new Blob([photos[i]],{type:'image/jpeg'}));urls.push(src);el.href=src;el.target='_blank';el.rel='noopener';img.alt=`${g.name}، صورة ${urls.length}`;img.loading='lazy';img.src=src;el.append(img);grid.append(el);}
  if(urls.length)out.append(grid);else{const empty=document.createElement('p');empty.className='nz-cat-message';empty.textContent='مفيش صور في المكان ده في النسخة.';out.append(empty);}
 };
 const first=m.photos[0];if(first){const n=groups.findIndex(g=>g.section===first.section&&g.category===first.category);if(n>=0)select.value=String(n);}
 select.onchange=renderFolder;renderFolder();dlg.addEventListener('close',clear,{once:true});dlg.querySelector('[data-close]').onclick=()=>closeWorkspaceScreen();showWorkspaceScreen();
}
