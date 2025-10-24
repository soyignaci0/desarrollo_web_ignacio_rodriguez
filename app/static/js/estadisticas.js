document.addEventListener("DOMContentLoaded", function () {

  // --- Gráfico 1: Avisos por día (línea) ---
  fetch("/api/estadisticas/por_dia")
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      // Vamos a construir dos arreglos: uno con las fechas (eje X) y otro con las cantidades (eje Y)
      var categorias = [];  // fechas
      var cantidades = [];  // número de avisos

      for (var i = 0; i < data.length; i++) {
        // .push agrega un elemento al final del arreglo
        categorias.push(data[i].fecha);
        cantidades.push(data[i].cantidad);
      }

      Highcharts.chart('chart-por-dia', {
        chart: { type: 'line' },
        title: { text: 'Avisos por día' },
        xAxis: { categories: categorias },
        yAxis: { title: { text: 'Cantidad de avisos' } },
        series: [{ name: 'Avisos', data: cantidades }]
      });
    })
    .catch(function (error) {
      console.log("Error al cargar gráfico por día:", error);
      document.getElementById('chart-por-dia').textContent = 'No se pudo cargar el gráfico.';
    });

  // --- Gráfico 2: Total por tipo (torta) ---
  fetch("/api/estadisticas/por_tipo")
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      // data es un objeto tipo { gato: 42, perro: 58 }
      // Queremos convertirlo en un arreglo de objetos tipo { name: "gato", y: 42 }

      var series = [];

      for (var clave in data) {
        series.push({ name: clave, y: data[clave] });
      }

      Highcharts.chart('chart-por-tipo', {
        chart: { type: 'pie' },
        title: { text: 'Total de avisos por tipo' },
        series: [{
          name: 'Avisos',
          colorByPoint: true,
          data: series
        }]
      });
    })
    .catch(function (error) {
      console.log("Error al cargar gráfico por tipo:", error);
      document.getElementById('chart-por-tipo').textContent = 'No se pudo cargar el gráfico.';
    });

  // --- Gráfico 3: Avisos por mes y tipo (barras) ---
  fetch("/api/estadisticas/por_mes_tipo")
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      // data es una lista de objetos tipo { mes: "2024-01", gatos: 10, perros: 12 }

      var meses = [];
      var gatos = [];
      var perros = [];

      for (var i = 0; i < data.length; i++) {
        meses.push(data[i].mes);
        gatos.push(data[i].gatos);
        perros.push(data[i].perros);
      }

      Highcharts.chart('chart-por-mes', {
        chart: { type: 'column' },
        title: { text: 'Avisos por mes y tipo' },
        xAxis: { categories: meses },
        yAxis: { title: { text: 'Cantidad' } },
        series: [
          { name: 'Gatos', data: gatos, color: '#a6cee3' },
          { name: 'Perros', data: perros, color: '#fb9a99' }
        ]
      });
    })
    .catch(function (error) {
      console.log("Error al cargar gráfico por mes:", error);
      document.getElementById('chart-por-mes').textContent = 'No se pudo cargar el gráfico.';
    });

});
