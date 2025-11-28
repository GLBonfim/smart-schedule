const apiBase = '/api';

async function fetchCompanies(){
  const r = await fetch(`${apiBase}/companies`);
  return r.json();
}

async function fetchServices(companyId){
  const r = await fetch(`${apiBase}/services/company/${companyId}`);
  return r.json();
}

async function bookAppointment(payload){
  const r = await fetch(`${apiBase}/appointments`, {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify(payload)
  });
  return r.json();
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
    qs('#status').textContent = 'Companies loaded';
    if(companies.length) loadServices(companies[0].id);
  } catch(e){qs('#status').textContent='Error loading companies';}
}

async function loadServices(companyId){
  try{
    const services = await fetchServices(companyId);
    const sel = qs('#services'); sel.innerHTML='';
    services.forEach(s => {
      const opt = document.createElement('option'); opt.value = s.id; opt.textContent = s.name || ('Service '+s.id);
      sel.appendChild(opt);
    });
    qs('#status').textContent = 'Services loaded';
  } catch(e){qs('#status').textContent='Error loading services';}
}

qs('#reloadCompanies').addEventListener('click', loadCompanies);
qs('#companies').addEventListener('change', (e)=> loadServices(e.target.value));
qs('#reloadServices').addEventListener('click', ()=> loadServices(qs('#companies').value));
qs('#services').addEventListener('change', ()=> qs('#selectedService').textContent = qs('#services').selectedOptions[0]?.textContent || '');
qs('#book').addEventListener('click', async ()=>{
  const serviceId = Number(qs('#services').value);
  const startLocal = qs('#startTime').value; // 'yyyy-mm-ddThh:mm'
  if(!serviceId || !startLocal){qs('#result').textContent='Select service and start'; return}
  // Convert to ISO local-like (no timezone)
  const iso = startLocal; // backend expects ISO like 2025-07-01T10:00
  const payload = { serviceId, startTime: iso, customerName: qs('#customerName').value, customerPhone: qs('#customerPhone').value };
  try{
    const res = await bookAppointment(payload);
    qs('#result').textContent = 'Booked id:'+res.id;
  }catch(e){qs('#result').textContent = 'Booking failed';}
});

// init
loadCompanies();