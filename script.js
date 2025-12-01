/* app.js
 - Mini-app Lista de Pendientes que usa un JSON simulado.
 - Funcionalidades: leer JSON, renderizar lista, añadir, eliminar, marcar completo,
   filtrar, exportar JSON (descarga).
*/

// ---------------------------
// JSON simulado (cadena)
const jsonSimulado = `{
  "tareas": [
    { "id": 1, "texto": "Estudiar capítulo 5", "completo": false },
    { "id": 2, "texto": "Entregar actividad de diseño", "completo": true },
    { "id": 3, "texto": "Hacer backup del proyecto", "completo": false }
  ]
}`;

// Parsear el JSON a objeto JS
let datos = JSON.parse(jsonSimulado);

// Estado local
let filtro = "todos"; // 'todos' | 'pendientes' | 'completos'
let siguienteId = datos.tareas.reduce((m, t) => Math.max(m, t.id), 0) + 1;

// Elementos del DOM
const listaEl = document.getElementById("lista");
const inputNuevo = document.getElementById("nuevoTexto");
const btnAgregar = document.getElementById("btnAgregar");
const btnExportar = document.getElementById("btnExportar");
const filtros = document.querySelectorAll(".filtros button");

// Renderizar lista según datos y filtro
function render() {
  listaEl.innerHTML = "";

  const mostrar = datos.tareas.filter(t => {
    if (filtro === "pendientes") return !t.completo;
    if (filtro === "completos") return t.completo;
    return true;
  });

  if (mostrar.length === 0) {
    const vacio = document.createElement("li");
    vacio.className = "item";
    vacio.innerHTML = `<div class="texto" style="color:var(--muted)">No hay tareas</div>`;
    listaEl.appendChild(vacio);
    return;
  }

  mostrar.forEach(t => {
    const li = document.createElement("li");
    li.className = "item";

    const texto = document.createElement("div");
    texto.className = "texto" + (t.completo ? " completo" : "");
    texto.textContent = t.texto;

    // checkbox simple (toggle)
    const btnToggle = document.createElement("button");
    btnToggle.title = t.completo ? "Marcar como pendiente" : "Marcar como completo";
    btnToggle.innerHTML = t.completo ? "✔" : "◻";
    btnToggle.addEventListener("click", () => {
      t.completo = !t.completo;
      render();
    });

    // boton eliminar
    const btnEliminar = document.createElement("button");
    btnEliminar.title = "Eliminar tarea";
    btnEliminar.innerHTML = "🗑";
    btnEliminar.addEventListener("click", () => {
      datos.tareas = datos.tareas.filter(x => x.id !== t.id);
      render();
    });

    li.appendChild(btnToggle);
    li.appendChild(texto);
    li.appendChild(btnEliminar);
    listaEl.appendChild(li);
  });
}

// Añadir nueva tarea desde input
function agregarTarea() {
  const texto = inputNuevo.value.trim();
  if (texto === "") return;
  const tarea = { id: siguienteId++, texto, completo: false };
  datos.tareas.push(tarea);

  // Reiniciar input y render
  inputNuevo.value = "";
  render();
}

// Exportar JSON actual (descarga)
function exportarJSON() {
  const contenido = JSON.stringify(datos, null, 2);
  const blob = new Blob([contenido], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "tareas.json";
  a.click();
  URL.revokeObjectURL(url);
}

// Manejo de filtros
filtros.forEach(b => {
  b.addEventListener("click", () => {
    filtros.forEach(x => x.classList.remove("activo"));
    b.classList.add("activo");
    filtro = b.dataset.filtro;
    render();
  });
});

// Eventos de botones
btnAgregar.addEventListener("click", agregarTarea);
inputNuevo.addEventListener("keydown", (e) => { if (e.key === "Enter") agregarTarea(); });
btnExportar.addEventListener("click", exportarJSON);

// RENDER inicial
render();
