
let listaCitas = [];

document.addEventListener("DOMContentLoaded", function () {

    cargarCitas();

    document.getElementById("buscarCita")
        .addEventListener("input", filtrarCitas);

    document.getElementById("filtroEstado")
        .addEventListener("change", filtrarCitas);

    document.getElementById("btnActualizarCitas")
        .addEventListener("click", cargarCitas);
});

// Consultar las citas desde la API
async function cargarCitas() {

    try {

        mostrarMensaje("Consultando citas...", "info");

        const respuesta = await fetch("/Citas/ObtenerCitas");

        if (!respuesta.ok) {
            throw new Error("Error al consultar las citas.");
        }

        const resultado = await respuesta.json();

        if (!resultado.success) {
            throw new Error(resultado.message);
        }

        listaCitas = resultado.data || [];

        filtrarCitas();

        mostrarMensaje("", "");

    } catch (error) {

        console.error(error);

        listaCitas = [];

        renderizarCitas([]);

        mostrarMensaje(
            "No se pudieron cargar las citas. Verifica la conexión con la API.",
            "danger"
        );
    }
}

// Buscar y filtrar citas
function filtrarCitas() {

    const busqueda = document.getElementById("buscarCita")
        .value.trim().toLowerCase();

    const estado = document.getElementById("filtroEstado")
        .value.toLowerCase();

    const citasFiltradas = listaCitas.filter(cita => {

        const texto = [
            cita.id,
            cita.nombreCliente,
            cita.nombreMaquillista,
            cita.nombreServicio
        ].join(" ").toLowerCase();

        const coincideBusqueda = texto.includes(busqueda);

        const coincideEstado =
            estado === "" ||
            String(cita.estado).toLowerCase() === estado;

        return coincideBusqueda && coincideEstado;
    });

    renderizarCitas(citasFiltradas);
}

// Muestra las citas en la tabla
function renderizarCitas(citas) {

    const tabla = document.getElementById("tablaGestionCitas");

    tabla.replaceChildren();

    document.getElementById("contadorCitas").textContent =
        `${citas.length} de ${listaCitas.length} citas registradas`;

    if (citas.length === 0) {

        const fila = document.createElement("tr");
        const celda = document.createElement("td");

        celda.colSpan = 10;
        celda.className = "text-center py-4 text-muted";
        celda.textContent = "No se encontraron citas.";

        fila.appendChild(celda);
        tabla.appendChild(fila);

        return;
    }

    citas.forEach(cita => {

        const fila = document.createElement("tr");

        const montoPendiente =
            Number(cita.montoTotal) - Number(cita.montoPagado);

        const valores = [
            cita.id,
            cita.nombreCliente,
            cita.nombreMaquillista,
            cita.nombreServicio,
            formatearFecha(cita.fechaHora),
            formatearMonto(cita.montoTotal),
            formatearMonto(cita.montoPagado),
            formatearMonto(montoPendiente)
        ];

        valores.forEach(valor => {

            const celda = document.createElement("td");

            celda.textContent = valor ?? "—";

            fila.appendChild(celda);
        });

        // Estado de la cita
        const celdaEstado = document.createElement("td");
        const etiqueta = document.createElement("span");

        etiqueta.className = "estado";
        etiqueta.textContent = cita.estado ?? "Sin estado";

        const estado = String(cita.estado ?? "").toLowerCase();

        const estadosPermitidos = [
            "pendiente",
            "confirmada",
            "completada",
            "cancelada"
        ];

        if (estadosPermitidos.includes(estado)) {
            etiqueta.classList.add("estado-" + estado);
        }

        celdaEstado.appendChild(etiqueta);
        fila.appendChild(celdaEstado);

        // Botones de acciones
        const celdaAcciones = document.createElement("td");

        const acciones = document.createElement("div");
        acciones.className = "acciones-tabla";

        const btnEditar = document.createElement("button");

        btnEditar.type = "button";
        btnEditar.className = "btn-editar";
        btnEditar.innerHTML = '<i class="bi bi-pencil-square"></i>';
        btnEditar.title = "Editar cita";
        btnEditar.setAttribute("aria-label", "Editar cita");
        btnEditar.addEventListener("click", () => {
            editarCita(cita.id);
        });
        
        const btnEliminar = document.createElement("button");

        btnEliminar.type = "button";
        btnEliminar.className = "btn-eliminar";
        btnEliminar.innerHTML = '<i class="bi bi-trash"></i>';
        btnEliminar.title = "Eliminar cita";
        btnEliminar.setAttribute("aria-label", "Eliminar cita");
        btnEliminar.addEventListener("click", () => {
            eliminarCita(cita.id);
        });
        
        acciones.appendChild(btnEditar);
        acciones.appendChild(btnEliminar);

        celdaAcciones.appendChild(acciones);
        fila.appendChild(celdaAcciones);

        tabla.appendChild(fila);
    });
}

// Mostrar notificaciones
function mostrarMensaje(mensaje, tipo) {

    const contenedor = document.getElementById("mensajeCitas");

    contenedor.replaceChildren();

    if (!mensaje) {
        return;
    }

    const alerta = document.createElement("div");

    alerta.className = `alert alert-${tipo}`;
    alerta.textContent = mensaje;

    contenedor.appendChild(alerta);
}


// REGISTRO DE NUEVAS CITAS

let modalCita;
let listaServicios = [];

document.addEventListener("DOMContentLoaded", function () {

    modalCita = new bootstrap.Modal(
        document.getElementById("modalCita")
    );

    document.getElementById("btnNuevaCita")
        .addEventListener("click", abrirNuevaCita);

    document.getElementById("servicioId")
        .addEventListener("change", actualizarPrecio);

    document.getElementById("montoPagado")
        .addEventListener("input", calcularPendiente);

    document.getElementById("formCita")
        .addEventListener("submit", guardarCita);
});

// Abrir formulario
async function abrirNuevaCita() {

    document.getElementById("formCita").reset();
    document.getElementById("citaId").value = "";
    document.getElementById("montoTotal").value = 0;
    document.getElementById("montoPendiente").value = 0;

    document.getElementById("tituloModalCita").textContent =
        "Nueva cita";

    mostrarMensajeFormulario("", "");

    const btnGuardar = document.getElementById("btnGuardarCita");

    btnGuardar.disabled = true;

    modalCita.show();

    try {

        await cargarOpciones();

        btnGuardar.disabled = false;

    } catch (error) {

        mostrarMensajeFormulario(error.message, "danger");
    }
}

// Cargar clientes, maquillistas y servicios
async function cargarOpciones() {

    const respuesta = await fetch("/Citas/ObtenerOpciones");

    if (!respuesta.ok) {
        throw new Error("No se pudieron cargar las opciones.");
    }

    const resultado = await respuesta.json();

    if (!resultado.success) {
        throw new Error(resultado.message);
    }

    listaServicios = resultado.servicios || [];

    llenarSelect(
        "clienteId",
        resultado.clientes,
        "Seleccionar cliente"
    );

    llenarSelect(
        "maquillistaId",
        resultado.maquillistas,
        "Seleccionar maquillista"
    );

    llenarSelect(
        "servicioId",
        listaServicios,
        "Seleccionar servicio"
    );
}

// Llenar listas desplegables
function llenarSelect(id, datos, textoInicial) {

    const select = document.getElementById(id);

    select.replaceChildren();

    select.add(new Option(textoInicial, ""));

    (datos || []).forEach(item => {

        const nombre = [
            item.nombre,
            item.apellido
        ].filter(Boolean).join(" ");

        const texto = nombre ||
            item.nombreCompleto ||
            item.nombreServicio ||
            `Registro ${item.id}`;

        select.add(new Option(texto, item.id));
    });
}

// Obtener precio del servicio
function actualizarPrecio() {

    const id = Number(
        document.getElementById("servicioId").value
    );

    const servicio = listaServicios.find(
        item => Number(item.id) === id
    );

    const precio = Number(servicio?.precio ?? 0);

    document.getElementById("montoTotal").value =
        precio.toFixed(2);

    calcularPendiente();
}

// Calcular monto pendiente
function calcularPendiente() {

    const total = Number(
        document.getElementById("montoTotal").value
    );

    const pagado = Number(
        document.getElementById("montoPagado").value
    );

    document.getElementById("montoPagado").max = total;

    document.getElementById("montoPendiente").value =
        Math.max(0, total - pagado).toFixed(2);
}

// Guardar nueva cita
async function guardarCita(evento) {

    evento.preventDefault();

    const total = Number(
        document.getElementById("montoTotal").value
    );

    const pagado = Number(
        document.getElementById("montoPagado").value
    );

    if (pagado < 0 || pagado > total) {

        mostrarMensajeFormulario(
            "El monto pagado no puede superar el monto total.",
            "warning"
        );

        return;
    }

    const cita = {

        clienteId: Number(
            document.getElementById("clienteId").value
        ),

        maquillistaId: Number(
            document.getElementById("maquillistaId").value
        ),

        servicioId: Number(
            document.getElementById("servicioId").value
        ),

        fechaHora: document.getElementById("fechaHora").value,

        estado: document.getElementById("estadoCita").value,

        montoTotal: total,

        montoPagado: pagado,

        metodoPago: document.getElementById("metodoPago").value,

        notas: document.getElementById("notasCita").value.trim()
    };

    const btnGuardar = document.getElementById("btnGuardarCita");

    btnGuardar.disabled = true;
    btnGuardar.textContent = "Guardando...";

    try {

        const id = document.getElementById("citaId").value;

        const esEdicion = id !== "";

        const url = esEdicion
            ? `/Citas/ActualizarCita?id=${id}`
            : "/Citas/CrearCita";

        const respuesta = await fetch(url, {

            method: esEdicion ? "PUT" : "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(cita)
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok || resultado.success === false) {

            throw new Error(
                resultado.message ||
                resultado.title ||
                "No se pudo registrar la cita."
            );
        }

        modalCita.hide();

        await cargarCitas();

        mostrarMensaje(
            esEdicion
                ? "¡Cita actualizada correctamente!"
                : "¡Cita registrada correctamente!",
            "success"
        );

    } catch (error) {

        mostrarMensajeFormulario(error.message, "danger");

    } finally {

        btnGuardar.disabled = false;

        btnGuardar.innerHTML =
            '<i class="bi bi-check-circle"></i> Guardar cita';
    }
}

// Notificaciones dentro del formulario
function mostrarMensajeFormulario(mensaje, tipo) {

    const contenedor = document.getElementById(
        "mensajeFormularioCita"
    );

    contenedor.replaceChildren();

    if (!mensaje) return;

    const alerta = document.createElement("div");

    alerta.className = `alert alert-${tipo}`;
    alerta.textContent = mensaje;

    contenedor.appendChild(alerta);
}


// EDITAR CITA EXISTENTE

async function editarCita(id) {

    document.getElementById("formCita").reset();

    document.getElementById("tituloModalCita").textContent =
        "Editar cita";

    mostrarMensajeFormulario("", "");

    const btnGuardar = document.getElementById("btnGuardarCita");

    btnGuardar.disabled = true;

    modalCita.show();

    try {

        await cargarOpciones();

        const respuesta = await fetch(
            `/Citas/ObtenerCita?id=${id}`
        );

        if (!respuesta.ok) {
            throw new Error("No se pudo consultar la cita.");
        }

        const resultado = await respuesta.json();

        if (!resultado.success || !resultado.data) {
            throw new Error("No se encontró la cita.");
        }

        const cita = resultado.data;

        document.getElementById("citaId").value = cita.id;

        document.getElementById("clienteId").value =
            cita.clienteId;

        document.getElementById("maquillistaId").value =
            cita.maquillistaId;

        document.getElementById("servicioId").value =
            cita.servicioId;

        document.getElementById("fechaHora").value =
            cita.fechaHora.substring(0, 16);

        document.getElementById("estadoCita").value =
            cita.estado;

        document.getElementById("montoTotal").value =
            cita.montoTotal;

        document.getElementById("montoPagado").value =
            cita.montoPagado;

        document.getElementById("metodoPago").value =
            cita.metodoPago ?? "Efectivo";

        document.getElementById("notasCita").value =
            cita.notas ?? "";

        calcularPendiente();

        btnGuardar.disabled = false;

    } catch (error) {

        mostrarMensajeFormulario(error.message, "danger");
    }
}

// ELIMINAR CITA

async function eliminarCita(id) {

    const confirmar = window.confirm(
        "¿Estás segura de que deseas eliminar esta cita?"
    );

    if (!confirmar) {
        return;
    }

    try {

        const respuesta = await fetch(
            `/Citas/EliminarCita?id=${id}`,
            {
                method: "DELETE"
            }
        );

        const contenido = await respuesta.text();

        const resultado = contenido
            ? JSON.parse(contenido)
            : {};

        if (!respuesta.ok || resultado.success === false) {

            throw new Error(
                resultado.message ||
                "No se pudo eliminar la cita."
            );
        }

        await cargarCitas();

        mostrarMensaje(
            "¡Cita eliminada correctamente!",
            "success"
        );

    } catch (error) {

        mostrarMensaje(error.message, "danger");
    }
}
