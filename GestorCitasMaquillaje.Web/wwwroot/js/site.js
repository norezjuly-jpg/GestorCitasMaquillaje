
document.addEventListener("DOMContentLoaded", function () {

    marcarMenuActivo();

    if (document.getElementById("totalCitas")) {
        cargarDashboard();
    }

});

// Carga la información real desde la API
async function cargarDashboard() {

    try {
        const respuesta = await fetch("/Home/ObtenerEstadisticas");

        if (!respuesta.ok) {
            throw new Error("No se pudo obtener la información.");
        }

        const datos = await respuesta.json();

        if (!datos.success) {
            throw new Error(datos.message);
        }

        document.getElementById("totalCitas").textContent =
            datos.totalCitas;

        document.getElementById("totalClientes").textContent =
            datos.totalClientes;

        document.getElementById("totalMaquillistas").textContent =
            datos.totalMaquillistas;

        document.getElementById("totalServicios").textContent =
            datos.totalServicios;

        mostrarCitas(datos.citas);

    } catch (error) {

        console.error("Error:", error);

        mostrarMensajeTabla(
            "No se pudieron cargar los datos. Verifica que la API esté funcionando."
        );
    }
}

// Mostrar las citas recientes
function mostrarCitas(citas) {

    const tabla = document.getElementById("tablaCitas");

    tabla.replaceChildren();

    if (!citas || citas.length === 0) {
        mostrarMensajeTabla("No hay citas registradas.");
        return;
    }

    const citasRecientes = [...citas]
        .sort((a, b) => new Date(b.fechaHora) - new Date(a.fechaHora))
        .slice(0, 5);

    citasRecientes.forEach(cita => {

        const fila = document.createElement("tr");

        const valores = [
            cita.nombreCliente,
            cita.nombreMaquillista,
            cita.nombreServicio,
            formatearFecha(cita.fechaHora),
            formatearMonto(cita.montoTotal)
        ];

        valores.forEach(valor => {
            const celda = document.createElement("td");
            celda.textContent = valor ?? "—";
            fila.appendChild(celda);
        });

        const celdaEstado = document.createElement("td");
        const estado = document.createElement("span");

        estado.className = "estado";
        estado.textContent = cita.estado ?? "Sin estado";

        const estadosPermitidos = [
            "pendiente",
            "confirmada",
            "cancelada",
            "completada"
        ];

        const clase = String(cita.estado ?? "").toLowerCase();

        if (estadosPermitidos.includes(clase)) {
            estado.classList.add("estado-" + clase);
        }

        celdaEstado.appendChild(estado);
        fila.appendChild(celdaEstado);

        tabla.appendChild(fila);
    });
}

function mostrarMensajeTabla(mensaje) {

    const tabla = document.getElementById("tablaCitas");

    tabla.replaceChildren();

    const fila = document.createElement("tr");
    const celda = document.createElement("td");

    celda.colSpan = 6;
    celda.className = "text-center py-4";
    celda.textContent = mensaje;

    fila.appendChild(celda);
    tabla.appendChild(fila);
}

function formatearFecha(fecha) {

    return new Date(fecha).toLocaleString("es-DO", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

// Formatear montos en pesos dominicanos
function formatearMonto(monto) {

    return new Intl.NumberFormat("es-DO", {
        style: "currency",
        currency: "DOP"
    }).format(monto);
}

// aqui se resalta la opcion seleccionada del menú
function marcarMenuActivo() {

    const ruta = window.location.pathname.toLowerCase();

    document.querySelectorAll(".sidebar-menu a").forEach(enlace => {

        const destino = new URL(enlace.href)
            .pathname.toLowerCase();

        if (ruta === destino) {
            enlace.classList.add("active");
        }
    });
}
