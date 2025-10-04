console.log("validaciones.js cargado ✅");

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("adopcion-form");

  form.addEventListener("submit", (e) => {
    let errores = [];

    // --- Lugar ---
    if (!document.getElementById("region").value) {
      errores.push("Debe seleccionar una región.");
    }
    if (!document.getElementById("comuna").value) {
      errores.push("Debe seleccionar una comuna.");
    }
    const sector = document.getElementById("sector").value.trim();
    if (sector.length > 100) {
      errores.push("El sector no puede superar 100 caracteres.");
    }

    // --- Contacto ---
    const nombre = document.getElementById("nombre").value.trim();
    if (nombre.length < 3 || nombre.length > 200) {
      errores.push("El nombre debe tener entre 3 y 200 caracteres.");
    }

    const email = document.getElementById("email").value.trim();
    const emailRegex = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
    if (!emailRegex.test(email) || email.length > 100) {
      errores.push("Debe ingresar un email válido (máx 100 caracteres).");
    }

    const telefono = document.getElementById("telefono").value.trim();
    if (telefono && !/^\+\d{3}\.\d{8}$/.test(telefono)) {
      errores.push("El teléfono debe tener formato +569.12345678.");
    }

    const bloques = document.querySelectorAll(".contacto-block");
    if (bloques.length < 1 || bloques.length > 5) {
      errores.push("Debe ingresar entre 1 y 5 métodos de contacto.");
    }
    bloques.forEach((block, i) => {
      const medio = block.querySelector("select").value;
      const dato = block.querySelector("input").value.trim();
      if (medio && (dato.length < 4 || dato.length > 50)) {
        errores.push(`El dato del contacto ${i+1} debe tener entre 4 y 50 caracteres.`);
      }
    });

    // --- Mascota ---
    const tipo = document.querySelector("input[name='tipo_mascota']:checked");
    if (!tipo) {
      errores.push("Debe seleccionar tipo de mascota.");
    }

    if (parseInt(document.getElementById("cantidad").value) < 1) {
      errores.push("La cantidad debe ser al menos 1.");
    }
    if (parseInt(document.getElementById("edad").value) < 1) {
      errores.push("La edad debe ser al menos 1.");
    }

    if (!document.getElementById("unidad").value) {
      errores.push("Debe seleccionar unidad de edad.");
    }

    const fechaEntrega = new Date(document.getElementById("fecha-entrega").value);
    const ahoraMas3h = new Date();
    ahoraMas3h.setHours(ahoraMas3h.getHours() + 3);
    if (isNaN(fechaEntrega.getTime()) || fechaEntrega < ahoraMas3h) {
      errores.push("La fecha de entrega debe ser válida y posterior a ahora +3h.");
    }

    // --- Fotos ---
    const fotos = document.querySelectorAll("#fotos-container input[type='file']");
    if (fotos.length < 1 || fotos.length > 5) {
      errores.push("Debe subir entre 1 y 5 fotos.");
    }

    // --- Mostrar errores ---
    if (errores.length > 0) {
      e.preventDefault();
      alert("Errores:\n- " + errores.join("\n- "));
    }
  });
});
