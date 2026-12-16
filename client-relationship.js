/* Descarte Ideal — Relacionamento com clientes (CRM) */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=v=>(Number(v)||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
let activities=[],persisted=[],contracts=[],contractPersisted=[];
const TYPE='crm_activities';
const today=()=>new Date().toISOString().slice(0,10);
function inject(){
 const sidebar=document.querySelector('.sidebar');
 if(sidebar&&!$('crmNav')){
  const nav=[...sidebar.querySelectorAll('.nav')].find(n=>n.querySelector('button'));
  if(nav)nav.insertAdjacentHTML('beforeend','<button id="crmNav" onclick="go(\'relacionamento\')">♡ &nbsp; Relacionamento</button>');
 }
 const main=document.querySelector('main.main');
 if(main&&!$('relacionamento'))main.insertAdjacentHTML('beforeend',`
 <section id="relacionamento" class="page">
  <div class="section-head"><div><div class="eyebrow">CRM · PÓS-VENDA E FIDELIZAÇÃO</div><h2>Relacionamento com clientes</h2><p class="muted">Registre contatos, acompanhe pendências e organize os próximos passos comerciais.</p></div><button class="btn secondary" onclick="crmReload()">↻ Atualizar</button></div>
  <div class="grid">
   <div class="card metric"><div class="label">Interações registradas</div><div class="value" id="crmTotal">0</div></div>
   <div class="card metric"><div class="label">Follow-ups para hoje</div><div class="value" id="crmToday">0</div></div>
   <div class="card metric"><div class="label">Follow-ups atrasados</div><div class="value" id="crmLate">0</div></div>
   <div class="card metric"><div class="label">Próximos 7 dias</div><div class="value" id="crmWeek">0</div></div>
  </div>
  <div class="two section">
   <div class="card"><div class="section-head"><h2 id="crmFormTitle">Registrar interação</h2><button class="smallbtn" onclick="crmReset()">Limpar</button></div>
    <form id="crmForm"><input type="hidden" id="crmId">
     <div class="formgrid">
      <div class="field full"><label>Cliente ou prospect *</label><select id="crmParty" required><option value="">Selecione</option></select></div>
      <div class="field"><label>Tipo de contato</label><select id="crmKind"><option>Ligação</option><option>WhatsApp</option><option>E-mail</option><option>Reunião</option><option>Visita técnica</option><option>Outro</option></select></div>
      <div class="field"><label>Data do contato *</label><input id="crmDate" type="date" required></div>
      <div class="field full"><label>Resumo do contato *</label><textarea id="crmSummary" required placeholder="O que foi conversado? Necessidades, dúvidas, acordos..."></textarea></div>
      <div class="field"><label>Próxima ação</label><input id="crmNext" placeholder="Ex.: Enviar orçamento"></div>
      <div class="field"><label>Data do follow-up</label><input id="crmDue" type="date"></div>
      <div class="field"><label>Responsável</label><input id="crmOwner" placeholder="Responsável pelo atendimento"></div>
      <div class="field"><label>Status</label><select id="crmStatus"><option value="open">Pendente</option><option value="done">Concluído</option><option value="cancelled">Cancelado</option></select></div>
     </div><div class="form-actions"><button class="btn" type="submit">Salvar interação</button></div>
    </form>
   </div>
   <div class="card"><div class="section-head"><h2>Agenda de follow-up</h2><select id="crmFilter" class="search"><option value="all">Todos</option><option value="today">Hoje</option><option value="late">Atrasados</option><option value="week">Próximos 7 dias</option><option value="open">Pendentes</option><option value="done">Concluídos</option></select></div>
    <div class="table-wrap"><table class="table"><thead><tr><th>Data</th><th>Cliente</th><th>Próxima ação</th><th>Status</th><th>Ações</th></tr></thead><tbody id="crmTable"></tbody></table></div>
   </div>
  </div>
  <div class="card section"><div class="section-head"><h2>Histórico de relacionamento</h2><input id="crmSearch" class="search" placeholder="Buscar cliente ou conteúdo..."></div>
   <div class="table-wrap"><table class="table"><thead><tr><th>Data</th><th>Cliente</th><th>Contato</th><th>Resumo</th><th>Responsável</th><th>Ações</th></tr></thead><tbody id="crmHistory"></tbody></table></div>
  </div>
  <div class="card section"><div class="section-head"><div><div class="eyebrow">GESTÃO DE OPORTUNIDADES</div><h2>Funil comercial</h2><p class="muted">Acompanhe a evolução dos prospects e propostas sem duplicar registros.</p></div></div><div id="crmPipeline" class="grid"></div></div>
  <div class="two section">
   <div class="card"><div class="section-head"><div><div class="eyebrow">GESTÃO DE CONTRATOS</div><h2 id="crmContractTitle">Cadastrar contrato</h2></div><button class="smallbtn" type="button" onclick="crmContractReset()">Limpar</button></div>
    <form id="crmContractForm"><input type="hidden" id="crmContractId"><div class="formgrid">
     <div class="field full"><label>Cliente *</label><select id="crmContractClient" required><option value="">Selecione</option></select></div>
     <div class="field"><label>Número do contrato *</label><input id="crmContractNumber" required></div><div class="field"><label>Objeto / serviço *</label><input id="crmContractService" required></div>
     <div class="field"><label>Valor mensal (R$)</label><input id="crmContractValue" type="number" min="0" step="0.01" value="0"></div><div class="field"><label>Status</label><select id="crmContractStatus"><option value="active">Ativo</option><option value="pending">Aguardando assinatura</option><option value="suspended">Suspenso</option><option value="ended">Encerrado</option></select></div>
     <div class="field"><label>Início</label><input id="crmContractStart" type="date"></div><div class="field"><label>Vencimento / renovação</label><input id="crmContractEnd" type="date"></div>
     <div class="field full"><label>Observações</label><textarea id="crmContractNotes"></textarea></div>
    </div><div class="form-actions"><button class="btn" type="submit">Salvar contrato</button></div></form>
   </div>
   <div class="card"><div class="section-head"><h2>Carteira de contratos</h2><input id="crmContractSearch" class="search" placeholder="Buscar contrato ou cliente..."></div><div class="table-wrap"><table class="table"><thead><tr><th>Contrato</th><th>Cliente</th><th>Valor mensal</th><th>Vencimento</th><th>Status</th><th>Ações</th></tr></thead><tbody id="crmContracts"></tbody></table></div></div>
  </div>
  <div class="notice section">As interações ficam vinculadas ao cadastro do cliente ou prospect e são armazenadas no Supabase. O histórico não substitui o registro formal de propostas ou contratos.</div>
 </section>`);
}
function partyOptions(selected){
 const clients=(typeof state!=='undefined'?state.clients||[]:[]).map(c=>({id:'client:'+c.id,label:'Cliente · '+c.name}));
 const leads=(window.growthProspects||[]).map(p=>({id:'prospect:'+p.id,label:'Prospect · '+p.company_name}));
 return '<option value="">Selecione</option>'+clients.concat(leads).map(x=>'<option value="'+esc(x.id)+'" '+(x.id===selected?'selected':'')+'>'+esc(x.label)+'</option>').join('');
}
function partyName(id){
 if(!id)return '—';const [type,key]=String(id).split(':');
 if(type==='client')return (typeof state!=='undefined'?state.clients||[]:[]).find(x=>String(x.id)===key)?.name||'Cliente removido';
 if(type==='prospect')return (window.growthProspects||[]).find(x=>String(x.id)===key)?.company_name||'Prospect';
 return '—';
}
function fillParty(){const el=$('crmParty');if(!el)return;const v=el.value;el.innerHTML=partyOptions(v);el.value=v}
function reset(){ $('crmForm')?.reset();$('crmId').value='';$('crmDate').value=today();$('crmStatus').value='open';$('crmFormTitle').textContent='Registrar interação';fillParty()}
function formValue(){return {id:$('crmId').value||crypto.randomUUID(),party_ref:$('crmParty').value,kind:$('crmKind').value,contact_date:$('crmDate').value,summary:$('crmSummary').value.trim(),next_action:$('crmNext').value.trim()||null,due_date:$('crmDue').value||null,owner:$('crmOwner').value.trim()||null,status:$('crmStatus').value,updated_at:new Date().toISOString()}}
async function load(){
 if(!supabaseClient||demoMode||!currentSession?.user?.id){activities=[];render();return}
 const {data,error}=await supabaseClient.from('app_records').select('record_id,data').eq('record_type',TYPE);
 if(error)throw error;
 activities=(data||[]).map(x=>({...x.data,id:x.record_id}));persisted=JSON.parse(JSON.stringify(activities));render();
}
async function save(items){
 if(!supabaseClient||demoMode||!currentSession?.user?.id)throw new Error('Conecte-se ao Supabase para salvar o histórico compartilhado.');
 const old=new Map(persisted.map(x=>[String(x.id),x])),ids=new Set();
 for(const x of items){ids.add(String(x.id));const prev=old.get(String(x.id));if(prev&&JSON.stringify(prev)===JSON.stringify(x))continue;
  if(prev){const {data,error}=await supabaseClient.from('app_records').update({data:x}).eq('record_type',TYPE).eq('record_id',String(x.id)).select('record_id').maybeSingle();if(error)throw error;if(!data)throw new Error('Atualização não confirmada pelo banco.')}
  else{const {data,error}=await supabaseClient.from('app_records').insert({record_type:TYPE,record_id:String(x.id),data:x,created_by:currentSession.user.id}).select('record_id').maybeSingle();if(error)throw error;if(!data)throw new Error('Inclusão não confirmada pelo banco.')}
 }
 persisted=JSON.parse(JSON.stringify(items));
}
function edit(id){const x=activities.find(a=>a.id===id);if(!x)return;
 const map={crmId:'id',crmParty:'party_ref',crmKind:'kind',crmDate:'contact_date',crmSummary:'summary',crmNext:'next_action',crmDue:'due_date',crmOwner:'owner',crmStatus:'status'};
 Object.entries(map).forEach(([el,k])=>$(el).value=x[k]??'');fillParty();$('crmParty').value=x.party_ref;$('crmFormTitle').textContent='Editar interação';$('crmForm').scrollIntoView({behavior:'smooth',block:'start'});
}
async function complete(id){const x=activities.find(a=>a.id===id);if(!x)return;const old=activities.slice();x.status='done';x.updated_at=new Date().toISOString();try{await save(activities);render()}catch(e){activities=old;alert('Não foi possível atualizar: '+e.message)}}

function pipelineRender(){
 const prospects=window.growthProspects||[],proposals=window.growthProposals||[];
 const stages=[['new','Novos leads',prospects.filter(x=>x.status==='new').length],['contacted','Em contato',prospects.filter(x=>x.status==='contacted').length],['qualified','Qualificados',prospects.filter(x=>x.status==='qualified').length],['proposal','Proposta enviada',prospects.filter(x=>x.status==='proposal').length],['negotiation','Em negociação',proposals.filter(x=>x.status==='negotiation').length],['won','Convertidos',prospects.filter(x=>x.status==='won').length]];
 const el=$('crmPipeline');if(el)el.innerHTML=stages.map(s=>'<div class="card metric"><div class="label">'+s[1]+'</div><div class="value">'+s[2]+'</div></div>').join('');
}
function contractOptions(selected){return '<option value="">Selecione</option>'+(typeof state!=='undefined'?state.clients||[]:[]).map(x=>'<option value="'+esc(x.id)+'" '+(String(x.id)===String(selected)?'selected':'')+'>'+esc(x.name)+'</option>').join('')}
function contractReset(){ $('crmContractForm')?.reset();$('crmContractId').value='';$('crmContractValue').value='0';$('crmContractStatus').value='active';$('crmContractTitle').textContent='Cadastrar contrato';$('crmContractClient').innerHTML=contractOptions('')}
function contractEdit(id){const x=contracts.find(c=>String(c.id)===String(id));if(!x)return;const m={crmContractId:'id',crmContractClient:'client_id',crmContractNumber:'number',crmContractService:'service',crmContractValue:'monthly_value',crmContractStatus:'status',crmContractStart:'start_date',crmContractEnd:'end_date',crmContractNotes:'notes'};Object.entries(m).forEach(([k,v])=>$(k).value=x[v]??'');$('crmContractClient').innerHTML=contractOptions(x.client_id);$('crmContractTitle').textContent='Editar contrato'}
async function contractSubmit(e){e.preventDefault();if(!supabaseClient||demoMode||!currentSession?.user?.id)return alert('Conecte-se ao sistema para salvar contratos.');const id=$('crmContractId').value||crypto.randomUUID(),x={id,client_id:$('crmContractClient').value,number:$('crmContractNumber').value.trim(),service:$('crmContractService').value.trim(),monthly_value:Number($('crmContractValue').value)||0,status:$('crmContractStatus').value,start_date:$('crmContractStart').value||null,end_date:$('crmContractEnd').value||null,notes:$('crmContractNotes').value.trim()||null,updated_at:new Date().toISOString()};if(!x.client_id||!x.number||!x.service)return alert('Preencha cliente, número e objeto do contrato.');try{const prev=contractPersisted.some(c=>String(c.id)===String(id));let q=prev?supabaseClient.from('app_records').update({data:x}).eq('record_type','crm_contracts').eq('record_id',String(id)):supabaseClient.from('app_records').insert({record_type:'crm_contracts',record_id:String(id),data:x,created_by:currentSession.user.id});const {error}=await q;if(error)throw error;await load();contractReset();alert('Contrato salvo.')}catch(err){alert('Não foi possível salvar o contrato: '+err.message)}}
function renderContracts(){const q=($('crmContractSearch')?.value||'').toLowerCase(),rows=contracts.filter(x=>(x.number+' '+x.service+' '+partyName('client:'+x.client_id)).toLowerCase().includes(q));const label={active:'Ativo',pending:'Aguardando assinatura',suspended:'Suspenso',ended:'Encerrado'};if($('crmContracts'))$('crmContracts').innerHTML=rows.length?rows.map(x=>'<tr><td><b>'+esc(x.number)+'</b><br>'+esc(x.service)+'</td><td>'+esc(partyName('client:'+x.client_id))+'</td><td>'+money(x.monthly_value)+'</td><td>'+esc(x.end_date||'—')+'</td><td>'+esc(label[x.status]||x.status)+'</td><td><button class="smallbtn" onclick="crmContractEdit(\\''+esc(x.id)+'\\')">Editar</button></td></tr>').join(''):'<tr><td colspan="6" class="empty">Nenhum contrato cadastrado.</td></tr>'}
function render(){
 fillParty();$('crmContractClient')&&($('crmContractClient').innerHTML=contractOptions($('crmContractClient').value));pipelineRender();renderContracts();const now=today(),week=new Date();week.setDate(week.getDate()+7);const weekStr=week.toISOString().slice(0,10);
 const pending=activities.filter(x=>x.status==='open'&&x.due_date);
 const todayN=pending.filter(x=>x.due_date===now).length,late=pending.filter(x=>x.due_date<now).length,weekN=pending.filter(x=>x.due_date>=now&&x.due_date<=weekStr).length;
 [['crmTotal',activities.length],['crmToday',todayN],['crmLate',late],['crmWeek',weekN]].forEach(([id,v])=>{if($(id))$(id).textContent=v});
 const filter=$('crmFilter')?.value||'all';
 const rows=activities.filter(x=>filter==='done'?x.status==='done':x.status==='open'&&x.due_date&&(filter==='all'||filter==='open'||(filter==='today'&&x.due_date===now)||(filter==='late'&&x.due_date<now)||(filter==='week'&&x.due_date>=now&&x.due_date<=weekStr))).sort((a,b)=>(a.due_date||'').localeCompare(b.due_date||''));
 if($('crmTable'))$('crmTable').innerHTML=rows.length?rows.map(x=>'<tr><td>'+esc(x.due_date)+'</td><td>'+esc(partyName(x.party_ref))+'</td><td>'+esc(x.next_action||'Retomar contato')+'</td><td><span class="status pending">Pendente</span></td><td><div class="actions"><button class="smallbtn" onclick="crmEdit(\''+esc(x.id)+'\')">Editar</button><button class="smallbtn" onclick="crmComplete(\''+esc(x.id)+'\')">Concluir</button></div></td></tr>').join(''):'<tr><td colspan="5" class="empty">Nenhum follow-up neste filtro.</td></tr>';
 const q=($('crmSearch')?.value||'').toLowerCase(),history=activities.filter(x=>(partyName(x.party_ref)+' '+x.summary+' '+(x.next_action||'')).toLowerCase().includes(q)).sort((a,b)=>(b.contact_date||'').localeCompare(a.contact_date||''));
 if($('crmHistory'))$('crmHistory').innerHTML=history.length?history.map(x=>'<tr><td>'+esc(x.contact_date)+'</td><td>'+esc(partyName(x.party_ref))+'</td><td>'+esc(x.kind)+'</td><td>'+esc(x.summary)+'</td><td>'+esc(x.owner||'—')+'</td><td><button class="smallbtn" onclick="crmEdit(\''+esc(x.id)+'\')">Editar</button></td></tr>').join(''):'<tr><td colspan="6" class="empty">Nenhuma interação registrada.</td></tr>';
}
async function submit(e){e.preventDefault();const x=formValue();if(!x.party_ref)return alert('Selecione um cliente ou prospect.');if(!x.contact_date||!x.summary)return alert('Preencha data e resumo do contato.');const old=activities.slice(),idx=activities.findIndex(a=>a.id===x.id);if(idx>=0)activities[idx]=x;else activities.unshift(x);try{await save(activities);reset();render();if(typeof setSyncIndicator==='function')setSyncIndicator('Histórico de relacionamento salvo.')}catch(err){activities=old;alert('Falha ao salvar relacionamento: '+(err.message||err))}}
function init(){
 inject();reset();contractReset();$('crmForm')?.addEventListener('submit',submit);$('crmFilter')?.addEventListener('change',render);$('crmSearch')?.addEventListener('input',render);$('crmContractForm')?.addEventListener('submit',contractSubmit);$('crmContractSearch')?.addEventListener('input',renderContracts);
 const oldGo=window.go;if(typeof oldGo==='function'&&!oldGo.__crmWrapped){const wrapped=function(page){oldGo(page);if(page==='relacionamento'){const t=$('pageTitle');if(t)t.textContent='Relacionamento com clientes';$('crmNav')?.classList.add('active');load().catch(e=>alert('Falha ao carregar CRM: '+e.message))}else $('crmNav')?.classList.remove('active')};wrapped.__crmWrapped=true;window.go=wrapped}
 if(typeof loadFromSupabase==='function'){const oldLoad=loadFromSupabase;loadFromSupabase=async function(){await oldLoad();if($('relacionamento')?.classList.contains('active'))await load()}}
}
window.crmReload=()=>load().catch(e=>alert(e.message));window.crmReset=reset;window.crmEdit=edit;window.crmComplete=complete;window.crmContractReset=contractReset;window.crmContractEdit=contractEdit;
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();