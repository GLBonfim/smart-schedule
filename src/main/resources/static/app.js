const apiBase = '';

async function fetchCompanies(){
  const r = await fetch(`/companies`);
  return r.json();
}

async function fetchServices(companyId){
  const r = await fetch(`/services/company/${companyId}`);
  return r.json();
}

async function fetchAppointmentsByService(serviceId){
  const r = await fetch(`/appointments/service/${serviceId}`);
  return r.json();
}

async function fetchAppointmentsByCompany(companyId){
  const r = await fetch(`/appointments/company/${companyId}`);
  return r.json();
}

async function bookAppointment(serviceId, payload){
  qs('#book').disabled = true; qs('#result').textContent='';
  try{
    const r = await fetch(`/appointments/${serviceId}`, {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify(payload)
    });
    const json = await r.json().catch(()=>null);
    if(!r.ok){
      const msg = json && json.message ? json.message : ('Erro: ' + r.status);
      const err = new Error(msg);
      err.status = r.status; err.body = json; throw err;
    }
    return json;
  } finally { qs('#book').disabled = false }
}

function qs(sel){return document.querySelector(sel)}

async function loadCompanies(){
  try{
    const companies = await fetchCompanies();
    const sel = qs('#companies'); sel.innerHTML='';
    companies.forEach(c => {
      const opt = document.createElement('option'); opt.value = c.id; opt.textContent = c.name || ('Company '+c.id);
      sel.appendChild(opt);
    });
    qs('#status').textContent = 'Empresas carregadas';
    if(companies.length) loadServices(companies[0].id);
  } catch(e){qs('#status').textContent='Erro carregando empresas';}
}

async function loadServices(companyId){
  try{
    const services = await fetchServices(companyId);
    const sel = qs('#services'); sel.innerHTML='';
    services.forEach(s => {
      const opt = document.createElement('option'); opt.value = s.id; opt.textContent = s.name || ('Service '+s.id);
      sel.appendChild(opt);
    });
    qs('#status').textContent = 'Serviços carregados';
    updateSelectedServiceInfo();
  } catch(e){qs('#status').textContent='Erro carregando serviços';}
}

function updateSelectedServiceInfo(){
  const sel = qs('#services');
  const txt = sel.selectedOptions[0]?.textContent || '-';
  qs('#selectedService').textContent = txt;
  qs('#serviceInfo').textContent = '';
  // auto-load appointments for the selected service
  if(sel.value) listAppointmentsForService();
}

function formatDateTime(dtStr){
  try{
    // backend sends 'yyyy-MM-ddTHH:mm:ss' or similar
    const d = new Date(dtStr);
    if(isNaN(d)) return dtStr;
    return d.toLocaleString();
  }catch(e){return dtStr}
}

function showResult(message, type='success'){
  const el = qs('#result'); el.textContent = message; el.className = 'result ' + (type==='success' ? 'success' : 'error');
}

let lastLoadedAppointments = [];

function showLoader(){ qs('#loader').hidden = false; }
function hideLoader(){ qs('#loader').hidden = true; }

async function createCompany(payload){
  qs('#createCompany').disabled = true; qs('#companyResult').textContent = '';
  try{
    const r = await fetch('/companies', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(payload) });
    const json = await r.json().catch(()=>null);
    if(!r.ok) throw new Error(json?.message || ('Erro: '+r.status));
    return json;
  } finally { qs('#createCompany').disabled = false }
}

async function createService(companyId, payload){
  qs('#createService').disabled = true; qs('#serviceResult').textContent = '';
  try{
    const r = await fetch(`/services/${companyId}`, { method: 'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) });
    const json = await r.json().catch(()=>null);
    if(!r.ok) throw new Error(json?.message || ('Erro: '+r.status));
    return json;
  } finally { qs('#createService').disabled = false }
}

// update renderAppointments to keep lastLoadedAppointments
function renderAppointments(list){
  lastLoadedAppointments = list || [];
  const ul = qs('#appointmentsList'); ul.innerHTML='';
  if(!list || list.length===0){ ul.innerHTML = '<li class="muted">Nenhum agendamento</li>'; return }
  list.forEach(a => {
    const li = document.createElement('li');
    const dt = formatDateTime(a.dateTime || '');
    const status = a.status || 'SCHEDULED';
    // action buttons
    const actions = document.createElement('div');
    actions.style.marginTop = '6px';

    const cancelBtn = document.createElement('button');
    cancelBtn.textContent = 'Cancelar';
    cancelBtn.className = 'btn btn-ghost';
    cancelBtn.disabled = (status === 'CANCELLED');
    cancelBtn.addEventListener('click', async ()=>{
      cancelBtn.disabled = true; delBtn.disabled = true;
      try{
        await cancelAppointment(a.id);
        showResult('Agendamento cancelado', 'success');
        listAppointmentsForService();
      }catch(e){ showResult('Erro ao cancelar', 'error'); }
      cancelBtn.disabled = false; delBtn.disabled = false;
    });

    const delBtn = document.createElement('button');
    delBtn.textContent = 'Deletar';
    delBtn.className = 'btn';
    delBtn.addEventListener('click', async ()=>{
      if(!confirm('Deseja realmente deletar esse agendamento?')) return;
      cancelBtn.disabled = true; delBtn.disabled = true;
      try{
        await deleteAppointment(a.id);
        showResult('Agendamento deletado', 'success');
        listAppointmentsForService();
      }catch(e){ showResult('Erro ao deletar', 'error'); }
      cancelBtn.disabled = false; delBtn.disabled = false;
    });

    actions.appendChild(cancelBtn);
    actions.appendChild(delBtn);

    li.innerHTML = `<strong>${a.customerName || '-'} (${a.customerPhone || '-'})</strong> <div class="muted">${dt} • ${a.service?.name || '-'} • ${status}</div>`;
    li.appendChild(actions);
    ul.appendChild(li);
  });
}

function applyFilter(){
  const from = qs('#filterFrom').value; // yyyy-mm-dd
  const to = qs('#filterTo').value;
  if(!from && !to){ renderAppointments(lastLoadedAppointments); return }
  const f = from ? new Date(from) : null;
  const t = to ? new Date(to) : null;
  const filtered = lastLoadedAppointments.filter(a => {
    const d = new Date(a.dateTime);
    if(f && d < f) return false;
    if(t){
      // include entire day 'to' → set to 23:59:59
      t.setHours(23,59,59,999);
      if(d > t) return false;
    }
    return true;
  });
  renderAppointments(filtered);
}

// wire create buttons
qs('#createCompany').addEventListener('click', async ()=>{
  const open = qs('#newCompanyOpen').value;
  const close = qs('#newCompanyClose').value;
  if(!open || !close){ qs('#companyResult').textContent = 'Preencha horário de abertura e fechamento'; return }
  // simple validation: open < close
  if(open >= close){ qs('#companyResult').textContent = 'Horário de abertura deve ser antes do fechamento'; return }
  const payload = { name: qs('#newCompanyName').value, email: qs('#newCompanyEmail').value, workingHours: `${open}-${close}` };
  try{
    const res = await createCompany(payload);
    qs('#companyResult').textContent = 'Empresa criada: ' + (res.name || res.id);
    loadCompanies();
  }catch(e){ qs('#companyResult').textContent = 'Erro: ' + e.message }
});

qs('#createService').addEventListener('click', async ()=>{
  const companyId = Number(qs('#companies').value);
  if(!companyId){ qs('#serviceResult').textContent = 'Selecione empresa'; return }
  const payload = { name: qs('#newServiceName').value, durationMinutes: Number(qs('#newServiceDuration').value) };
  try{
    const res = await createService(companyId, payload);
    qs('#serviceResult').textContent = 'Serviço criado: ' + (res.name || res.id);
    loadServices(companyId);
  }catch(e){ qs('#serviceResult').textContent = 'Erro: ' + e.message }
});

qs('#applyFilter').addEventListener('click', applyFilter);

// integrate loader show/hide into list functions
async function listAppointmentsForService(){
  const serviceId = Number(qs('#services').value);
  if(!serviceId){showResult('Selecione um serviço', 'error'); return}
  try{
    showLoader();
    const resp = await fetchAppointmentsByService(serviceId);
    const list = Array.isArray(resp) ? resp : (resp.data || []);
    renderAppointments(list);
    showResult('Agendamentos carregados', 'success');
  }catch(e){
    showResult('Erro ao carregar agendamentos', 'error');
  }finally{ hideLoader(); }
}

async function listAppointmentsForCompany(){
  const companyId = Number(qs('#companies').value);
  if(!companyId){showResult('Selecione uma empresa', 'error'); return}
  try{
    showLoader();
    const resp = await fetchAppointmentsByCompany(companyId);
    const list = Array.isArray(resp) ? resp : (resp.data || []);
    renderAppointments(list);
    showResult('Agendamentos por empresa carregados', 'success');
  }catch(e){
    showResult('Erro ao carregar agendamentos por empresa', 'error');
  }finally{ hideLoader(); }
}

qs('#reloadCompanies').addEventListener('click', loadCompanies);
qs('#companies').addEventListener('change', (e)=> loadServices(e.target.value));
qs('#reloadServices').addEventListener('click', ()=> loadServices(qs('#companies').value));
qs('#services').addEventListener('change', ()=> updateSelectedServiceInfo());
qs('#loadAppointments').addEventListener('click', listAppointmentsForService);
qs('#loadCompanyAppointments').addEventListener('click', listAppointmentsForCompany);
qs('#clearForm').addEventListener('click', ()=>{
  qs('#startTime').value=''; qs('#customerName').value=''; qs('#customerPhone').value=''; qs('#result').textContent='';
});

qs('#book').addEventListener('click', async ()=>{
  const serviceId = Number(qs('#services').value);
  const startLocal = qs('#startTime').value; // 'yyyy-mm-ddThh:mm'
  if(!serviceId || !startLocal){showResult('Selecione serviço e data/hora', 'error'); return}
  // Convert to ISO local-like (backend expects ISO-like format). We'll send without timezone.
  const iso = startLocal; // e.g. 2025-07-01T10:00
  const payload = { dateTime: iso, customerName: qs('#customerName').value, customerPhone: qs('#customerPhone').value };
  try{
    const res = await bookAppointment(serviceId, payload);
    // ApiResponse wrapper
    const data = res.data || res;
    showResult('Agendamento criado (id: ' + (data?.id || '?') + ')', 'success');
    // refresh appointments list
    listAppointmentsForService();
  }catch(e){
    if(e.status === 409){ showResult(e.message || 'Conflito: horário ocupado', 'error'); }
    else showResult(e.message || 'Erro ao agendar', 'error');
  }
});

// Role handling: owner (default) or client
function setRole(role){
  if(role === 'client'){
    // hide creation details only (keep selects visible so client can choose company/service)
    const companyDetails = document.querySelector('section.panel:nth-of-type(1) details');
    const serviceDetails = document.querySelector('section.panel:nth-of-type(2) details');
    if(companyDetails) companyDetails.style.display = 'none';
    if(serviceDetails) serviceDetails.style.display = 'none';
    // ensure listing and booking panels are visible
    document.querySelector('section.panel:nth-of-type(3)').style.display = '';
    document.querySelector('section.panel:nth-of-type(4)').style.display = '';
    showClientControls();
  } else {
    // owner: show everything
    const companyDetails = document.querySelector('section.panel:nth-of-type(1) details');
    const serviceDetails = document.querySelector('section.panel:nth-of-type(2) details');
    if(companyDetails) companyDetails.style.display = '';
    if(serviceDetails) serviceDetails.style.display = '';
    document.querySelector('section.panel:nth-of-type(1)').style.display = '';
    document.querySelector('section.panel:nth-of-type(2)').style.display = '';
    document.querySelector('section.panel:nth-of-type(3)').style.display = '';
    document.querySelector('section.panel:nth-of-type(4)').style.display = '';
    hideClientControls();
  }
}

function showClientControls(){
  // add a simple input and button near the booking panel to let client fetch their appointments
  if(qs('#clientPhoneView')) return; // already added
  const panel = document.querySelector('section.panel:nth-of-type(4) .form');
  const div = document.createElement('div'); div.style.marginTop='8px';
  div.innerHTML = `<label>Seu telefone: <input id="clientPhoneView" type="text" placeholder="(11) 9xxxx-xxxx"></label> <button id="myAppts" class="btn btn-ghost">Meus agendamentos</button> <div id="clientResult" class="muted"></div>`;
  panel.appendChild(div);
  qs('#myAppts').addEventListener('click', async ()=>{
    const phone = qs('#clientPhoneView').value.trim();
    if(!phone){ qs('#clientResult').textContent = 'Digite seu telefone'; return }
    try{
      showLoader();
      // backend doesn't have direct endpoint by phone, we'll fetch appointments by company/service and filter client-side
      // fetch for selected company (if any) or all companies -> to keep simple, fetch by company selected
      const companyId = Number(qs('#companies').value) || null;
      let list = [];
      if(companyId){
        const resp = await fetchAppointmentsByCompany(companyId);
        list = Array.isArray(resp) ? resp : (resp.data || []);
      } else {
        // fallback: fetch for current service
        const serviceId = Number(qs('#services').value);
        if(serviceId){ const resp = await fetchAppointmentsByService(serviceId); list = Array.isArray(resp) ? resp : (resp.data || []); }
      }
      const mine = list.filter(a => (a.customerPhone||'').replace(/\D/g,'') === phone.replace(/\D/g,''));
      renderAppointments(mine);
      qs('#clientResult').textContent = mine.length ? `${mine.length} agendamento(s) encontrados` : 'Nenhum agendamento encontrado';
    }catch(e){ qs('#clientResult').textContent = 'Erro ao buscar agendamentos' }
    finally{ hideLoader(); }
  });
}

function hideClientControls(){
  const el = qs('#clientPhoneView'); if(el) el.parentElement.remove();
}

// wire role selector
const roleSelect = qs('#roleSelect');
if(roleSelect){ roleSelect.addEventListener('change', (e)=> setRole(e.target.value)); }
// default role
setRole('owner');

// init
loadCompanies();