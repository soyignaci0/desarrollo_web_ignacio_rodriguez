console.log("anuncio.js cargado ✅");


// --- REGIONES Y COMUNAS ---
const regionSelect = document.getElementById("region");
const comunaSelect = document.getElementById("comuna");


// Cargar regiones
region_comuna.regiones.forEach(region => {
    const option = document.createElement("option");
    option.value = region.numero;
    option.textContent = region.nombre;
    regionSelect.appendChild(option);
});



// Cuando cambia región → cargar comunas
regionSelect.addEventListener("change", function () {
    comunaSelect.innerHTML = '<option value="">Seleccione comuna</option>';
    comunaSelect.disabled = true;

    const regionId = parseInt(this.value);
    const regionObj = region_comuna.regiones.find(r => r.numero === regionId);

    if (regionObj) {
        regionObj.comunas.forEach(comuna => {
            const option = document.createElement("option");
            option.value = comuna.id;
            option.textContent = comuna.nombre;
            comunaSelect.appendChild(option);
        });
        comunaSelect.disabled = false;
    }
});

const selectedRegion = regionSelect.dataset.selected;
if (selectedRegion) {
  regionSelect.value = selectedRegion;
  regionSelect.dispatchEvent(new Event('change')); // dispara carga de comunas
}

// En el listener de cambio, tras poblar comunas:
const selectedComuna = comunaSelect.dataset.selected;
if (selectedComuna) {
  comunaSelect.value = selectedComuna;
  comunaSelect.disabled = false;
}

// --- HORA ENTREGA ---
const fechaInput = document.getElementById("fecha-entrega");
const ahora = new Date();
ahora.setHours(ahora.getHours() + 3);

function formatearFecha(fecha) {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, "0");
    const dia = String(fecha.getDate()).padStart(2, "0");
    const horas = String(fecha.getHours()).padStart(2, "0");
    const minutos = String(fecha.getMinutes()).padStart(2, "0");
    return `${anio}-${mes}-${dia}T${horas}:${minutos}`;
}

const fechaMin = formatearFecha(ahora);
fechaInput.value = fechaMin;
fechaInput.min = fechaMin;

// --- DATOS CONTACTO ---
// — Contactos dinámicos (hasta 5) —
const contactosContainer = document.getElementById("contactos-container");
const addContactoBtn   = document.getElementById("add-contacto");
const MAX_CONTACTOS    = 5;

// Asigna show/hide a un par select–input por índice
function bindContactoEvents(index) {
  const select = document.getElementById(`contacto-${index}`);
  const input  = document.getElementById(`dato-contacto-${index}`);
  select.addEventListener("change", () => {
    if (select.value) {
      input.style.display  = "block";
      input.required       = true;
    } else {
      input.style.display  = "none";
      input.required       = false;
      input.value          = "";
    }
  });
}

// Inicializa el primer bloque
let contactoCount = 1;
bindContactoEvents(0);

// Al hacer click, clona y reindexa hasta MAX_CONTACTOS
addContactoBtn.addEventListener("click", () => {
  if (contactoCount >= MAX_CONTACTOS) return;
  const newBlock = document.querySelector(".contacto-block").cloneNode(true);
  // reasigna ids
  newBlock.querySelector(".contacto-select").id    = `contacto-${contactoCount}`;
  newBlock.querySelector(".contacto-input").id     = `dato-contacto-${contactoCount}`;
  // limpia valores
  newBlock.querySelector(".contacto-select").value = "";
  const inp = newBlock.querySelector(".contacto-input");
  inp.value               = "";
  inp.style.display       = "none";
  inp.required            = false;

  contactosContainer.appendChild(newBlock);
  bindContactoEvents(contactoCount);
  contactoCount++;
});


// --- FOTOS ---
const fotosContainer = document.getElementById("fotos-container");
const addFotoBtn = document.getElementById("add-foto");

addFotoBtn.addEventListener("click", () => {
    const totalInputs = fotosContainer.querySelectorAll("input[type='file']").length;
    if (totalInputs < 5) {
        const nuevoInput = document.createElement("input");
        nuevoInput.type = "file";
        nuevoInput.name = "fotos";
        fotosContainer.appendChild(nuevoInput);
    } else {
        alert("Solo puedes agregar hasta 5 fotos.");
    }
});





// --- CONFIRMACIÓN DE ENVÍO ---
const form = document.querySelector("form");

form.addEventListener("submit", (event) => {
  // 1) validaciones HTML5
  if (!form.checkValidity()) {
    event.preventDefault();
    alert("Por favor, complete todos los campos obligatorios.");
    return;
  }

  // 2) confirmación
  const ok = confirm("¿Está seguro que desea agregar este aviso de adopción?");
  if (!ok) {
    // si canceló, evitamos el envío
    event.preventDefault();
  }
  // si OK → no hacemos preventDefault, el formulario se somete normalmente
});

