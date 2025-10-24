document.addEventListener("DOMContentLoaded", function () {
  var form = document.getElementById("form-comentario");
  var lista = document.getElementById("lista-comentarios");
  var erroresDiv = document.getElementById("errores-comentario");
  var btn = document.getElementById("btn-enviar");

  function mostrarLista(datos) {
    lista.innerHTML = "";
    if (datos.length === 0) {
      var liVacio = document.createElement("li");
      liVacio.appendChild(document.createTextNode("No hay comentarios aún."));
      lista.appendChild(liVacio);
      return;
    }
    for (var i = 0; i < datos.length; i++) {
      var li = document.createElement("li");
      var texto = datos[i].fecha + " - " + datos[i].nombre + ": " + datos[i].texto;
      li.appendChild(document.createTextNode(texto));
      lista.appendChild(li);
    }
  }

  function cargarComentarios() {
    lista.innerHTML = "Cargando...";
    var req = new XMLHttpRequest();
    req.open("GET", "/api/comentarios/" + avisoId, true);
    req.onreadystatechange = function () {
      if (req.readyState !== 4) return;
      if (req.status >= 200 && req.status < 300) {
        try {
          var datos = JSON.parse(req.responseText);
          mostrarLista(datos);
        } catch (e) {
          lista.innerHTML = "<li>Error al procesar comentarios.</li>";
        }
      } else {
        lista.innerHTML = "<li>Error cargando comentarios.</li>";
      }
    };
    req.send();
  }

  function validarFormulario(nombre, texto) {
    var errs = {};
    if (nombre.length < 3) {
      errs["nombre"] = "Nombre debe tener al menos 3 caracteres.";
    } else if (nombre.length > 80) {
      errs["nombre"] = "Nombre debe tener como máximo 80 caracteres.";
    }
    if (texto.length < 5) {
      errs["texto"] = "Comentario debe tener al menos 5 caracteres.";
    }
    return errs;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    erroresDiv.textContent = "";

    var nombre = document.getElementById("nombre").value.trim();
    var texto = document.getElementById("texto").value.trim();

    var errores = validarFormulario(nombre, texto);
    var mensajes = [];
    for (var k in errores) {
      if (errores.hasOwnProperty(k)) {
        mensajes.push(errores[k]);
      }
    }
    if (mensajes.length > 0) {
      erroresDiv.textContent = mensajes.join(" ");
      return;
    }

    btn.disabled = true;
    btn.textContent = "Enviando...";

    var fd = new FormData();
    fd.append("nombre", nombre);
    fd.append("texto", texto);

    var req = new XMLHttpRequest();
    req.open("POST", "/api/comentarios/" + avisoId, true);
    req.onreadystatechange = function () {
      if (req.readyState !== 4) return;

      btn.disabled = false;
      btn.textContent = "Agregar comentario";

      if (req.status >= 200 && req.status < 300) {
        form.reset();
        erroresDiv.textContent = "";
        cargarComentarios();
      } else {
        try {
          var resp = JSON.parse(req.responseText);
          if (resp && resp.errores) {
            var msgs = [];
            for (var campo in resp.errores) {
              if (resp.errores.hasOwnProperty(campo)) {
                msgs.push(resp.errores[campo]);
              }
            }
            erroresDiv.textContent = msgs.join(" ");
          } else if (resp && resp.mensaje) {
            erroresDiv.textContent = resp.mensaje;
          } else {
            erroresDiv.textContent = "Error al enviar comentario.";
          }
        } catch (ex) {
          erroresDiv.textContent = "Error al enviar comentario.";
        }
      }
    };
    req.send(fd);
  });

  cargarComentarios();
});
