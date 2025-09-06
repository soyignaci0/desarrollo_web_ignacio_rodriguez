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
const select = document.getElementById("contacto");
const contactoInput = document.getElementById("dato-contacto");

select.addEventListener("change", () => {
    if (select.value === "") {
        contactoInput.style.display = "none";
        contactoInput.required = false;
        contactoInput.value = "";
    } else {
        contactoInput.style.display = "block";
        contactoInput.required = true;
    }
});

// --- FOTOS ---
const fotosContainer = document.getElementById("fotos-container");
const addFotoBtn = document.getElementById("add-foto");

addFotoBtn.addEventListener("click", () => {
    const totalInputs = fotosContainer.querySelectorAll("input[type='file']").length;
    if (totalInputs < 5) {
        const nuevoInput = document.createElement("input");
        nuevoInput.type = "file";
        nuevoInput.name = "fotos[]";
        fotosContainer.appendChild(nuevoInput);
    } else {
        alert("Solo puedes agregar hasta 5 fotos.");
    }
});

// --- CONFIRMACIÓN DE ENVÍO ---
const form = document.querySelector("form");

form.addEventListener("submit", (event) => {
    event.preventDefault();

    // Validación básica
    if (!form.checkValidity()) {
        alert("Por favor, complete todos los campos obligatorios.");
        return;
    }

    // Confirmación personalizada
    const confirmar = confirm("¿Está seguro que desea agregar este aviso de adopción?");
    if (confirmar) {
        document.body.innerHTML = `
      <div style="text-align:center; margin-top:50px;">
        <h2>Hemos recibido la información de adopción, muchas gracias y suerte!</h2>
        <button onclick="window.location.href='index.html'">Volver a la portada</button>
      </div>
    `;
    } else {
        // Si no confirma, el formulario se mantiene visible
        alert("Puedes seguir editando el formulario.");
    }
});
