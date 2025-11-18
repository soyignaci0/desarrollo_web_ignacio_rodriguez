document.addEventListener('DOMContentLoaded', function() {
  const tbody = document.getElementById('avisos-body');

  function renderRow(a) {
    const tr = document.createElement('tr');
    const idTd = document.createElement('td'); idTd.textContent = a.id;
    const fechaTd = document.createElement('td'); fechaTd.textContent = a.fecha_publicacion || a.fecha || '-';
    const sectorTd = document.createElement('td'); sectorTd.textContent = a.sector || '-';
    const cantidadTd = document.createElement('td'); cantidadTd.textContent = a.cantidad || '-';
    const tipoTd = document.createElement('td'); tipoTd.textContent = a.tipo || '-';
    const edadTd = document.createElement('td'); edadTd.textContent = a.edad || '-';
    const comunaTd = document.createElement('td'); comunaTd.textContent = a.comuna || '-';
    const notaTd = document.createElement('td');
    notaTd.textContent = (a.avg === null || a.avg === undefined) ? '-' : (a.avg + ' (' + (a.count || 0) + ')');
    const actionTd = document.createElement('td');
    const btn = document.createElement('button'); btn.textContent = 'Evaluar';
    btn.classList.add('btn-evaluar');
    btn.addEventListener('click', function() {

      actionTd.innerHTML = '';
      const select = document.createElement('select');
      select.name = 'nota';
      for (let i = 1; i <= 7; i++) {
        const opt = document.createElement('option'); opt.value = i; opt.textContent = i;
        select.appendChild(opt);
      }
      const submit = document.createElement('button'); submit.textContent = 'Enviar'; submit.classList.add('btn-enviar');
      const cancel = document.createElement('button'); cancel.textContent = 'Cancelar'; cancel.classList.add('btn-cancel');

      submit.addEventListener('click', function() {
        const value = select.value;
        const intVal = parseInt(value, 10);
        if (isNaN(intVal) || intVal < 1 || intVal > 7) {
          alert('Seleccione una nota válida (1..7).');
          return;
        }
        submit.disabled = true;
        fetch('/api/avisos/' + a.id + '/nota', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nota: intVal })
        }).then(res => res.json())
          .then(data => {
            if (data.error) { alert('Error: ' + data.error); return; }
            notaTd.textContent = data.avg === null ? '-' : (data.avg + ' (' + (data.count || 0) + ')');
            actionTd.innerHTML = '';
            actionTd.appendChild(btn);
          }).catch(err => { console.error(err); alert('Ocurrió un error'); })
          .finally(() => { submit.disabled = false; });
      });

      cancel.addEventListener('click', function() {
        actionTd.innerHTML = '';
        actionTd.appendChild(btn);
      });

      actionTd.appendChild(select);
      actionTd.appendChild(submit);
      actionTd.appendChild(cancel);
      select.focus();
    });
    actionTd.appendChild(btn);

    tr.appendChild(idTd);
    tr.appendChild(fechaTd);
    tr.appendChild(sectorTd);
    tr.appendChild(cantidadTd);
    tr.appendChild(tipoTd);
    tr.appendChild(edadTd);
    tr.appendChild(comunaTd);
    tr.appendChild(notaTd);
    tr.appendChild(actionTd);
    return tr;
  }

  function loadAvisos() {
    fetch('/api/avisos')
      .then(res => res.json())
      .then(list => {
        tbody.innerHTML = '';
        for (const a of list) tbody.appendChild(renderRow(a));
      }).catch(err => { console.error('Failed to load avisos', err); });
  }

  loadAvisos();
});
