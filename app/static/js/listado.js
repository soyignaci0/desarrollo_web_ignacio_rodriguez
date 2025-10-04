document.addEventListener("DOMContentLoaded", () => {
    const filas = document.querySelectorAll("table.listado tbody tr");

    filas.forEach(fila => {
        fila.addEventListener("click", () => {
            // Obtener valores de cada celda
            const celdas = fila.querySelectorAll("td");
            const datos = Array.from(celdas).map(td => td.textContent);

            // Generar fotos
            let fotosHTML = "";

            const totalFotos = parseInt(datos[9]) || 0;
            const fotoId = fila.querySelector(".foto-id")?.textContent.trim() || "sin-fotos";

            for (let i = 1; i <= totalFotos; i++) {
                fotosHTML += `
                    <img src="../img/${fotoId}_${i}.jpg" 
                    width="320" height="240" 
                     alt="Foto ${i} de ${datos[7]}"
                     onclick="ampliarFoto(this.src)">
                `;
            }

            // Construir bloque detalle
            const detalleHTML = `
                <div class="detalle">
                    <h2>Aviso de Adopción</h2>
                    <p><b>Fecha Publicación:</b> ${datos[0]}</p>
                    <p><b>Fecha Entrega:</b> ${datos[1]}</p>
                    <p><b>Comuna:</b> ${datos[2]}</p>
                    <p><b>Sector:</b> ${datos[3]}</p>
                    <p><b>Cantidad:</b> ${datos[4]}</p>
                    <p><b>Tipo:</b> ${datos[5]}</p>
                    <p><b>Edad:</b> ${datos[6]}</p>
                    <p><b>Nombre:</b> ${datos[7]}</p>
                    <p><b>Contacto:</b> ${datos[8]}</p>
                    <p><b>Total Fotos:</b> ${datos[9]}</p>

                    <div class="fotos">${fotosHTML}</div>

                    <br>
                    <button onclick="volverListado()">Volver al listado</button>
                    <button onclick="window.location.href='index.html'">Volver a portada</button>
                </div>
            `;

            document.querySelector("main").innerHTML = detalleHTML;
        });
    });
});

// Recargar listado original
function volverListado() {
    location.reload();
}

// Abrir modal con foto grande
function ampliarFoto(src) {
    const modal = document.createElement("div");
    modal.classList.add("modal");
    modal.innerHTML = `
        <div class="modal-content">
            <img src="${src}" width="800" height="600" alt="Foto ampliada">
            <button onclick="this.closest('.modal').remove()">Cerrar</button>
        </div>
    `;
    document.body.appendChild(modal);
}
