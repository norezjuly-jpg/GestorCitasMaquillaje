
const apiServicios = "https://localhost:7200/api/Servicios";

let servicios = [];

const tablaServicios = document.getElementById("tablaServicios");
const buscarServicio = document.getElementById("buscarServicio");
const contadorServicios = document.getElementById("contadorServicios");
const mensajeServicios = document.getElementById("mensajeServicios");

// Consultar servicios
async function cargarServicios() {

    try {

        const respuesta = await fetch(apiServicios);

        if (!respuesta.ok) {
            throw new Error("No se pudieron cargar los servicios.");
        }

        const resultado = await respuesta.json();

        servicios = resultado.data || [];

        mensajeServicios.innerHTML = "";

        mostrarServicios();

    } catch (error) {

        mensajeServicios.innerHTML = `
            <div class="alert alert-danger">
                Error al cargar los servicios.
            </div>
        `;

        console.error(error);
    }
}

// Evitar interpretar datos como HTML
function escaparHtml(valor) {

    const elemento = document.createElement("div");

    elemento.textContent = valor ?? "";

    return elemento.innerHTML;
}

// Formato de moneda dominicana
function formatoPrecio(precio) {

    return new Intl.NumberFormat("es-DO", {
        style: "currency",
        currency: "DOP"
    }).format(precio);
}

// Mostrar servicios
function mostrarServicios() {

    const busqueda = buscarServicio.value.toLowerCase().trim();

    const filtrados = servicios.filter(s => {

        const texto = `
            ${s.nombre}
            ${s.descripcion}
        `.toLowerCase();

        return texto.includes(busqueda);
    });

    tablaServicios.innerHTML = "";

    if (filtrados.length === 0) {

        tablaServicios.innerHTML = `
            <tr>
                <td colspan="6"
                    class="text-center text-muted py-4">
                    No se encontraron servicios.
                </td>
            </tr>
        `;
    }

    filtrados.forEach(s => {

        tablaServicios.innerHTML += `
            <tr>

                <td>${escaparHtml(s.id)}</td>

                <td class="fw-semibold">
                    ${escaparHtml(s.nombre)}
                </td>

                <td>${escaparHtml(s.descripcion)}</td>

                <td>
                    <span class="fw-bold" style="color:#8e5aa8;">
                        ${formatoPrecio(s.precio)}
                    </span>
                </td>

                <td>
                    <span class="badge rounded-pill"
                          style="background:#eadcf8; color:#6f4b7e;">
                        <i class="bi bi-clock"></i>
                        ${escaparHtml(s.duracionMinutos)} min
                    </span>
                </td>

                <td>

                    <button class="btn btn-sm"
                            style="background:#eadcf8; color:#8e5aa8;"
                            title="Editar"
                            onclick="editarServicio(${Number(s.id)})">
                        <i class="bi bi-pencil-square"></i>
                    </button>

                    <button class="btn btn-sm"
                            style="background:#fce4ec; color:#c75b7a;"
                            title="Eliminar"
                            onclick="eliminarServicio(${Number(s.id)})">
                        <i class="bi bi-trash"></i>
                    </button>

                </td>

            </tr>
        `;
    });

    contadorServicios.textContent =
        `${filtrados.length} de ${servicios.length} servicios registrados`;
}

// Eventos
buscarServicio.addEventListener("input", mostrarServicios);

document.getElementById("btnActualizarServicios")
    .addEventListener("click", cargarServicios);

// Carga inicial
cargarServicios();


// Formulario de servicios
const formServicio = document.getElementById("formServicio");

const modalServicio = bootstrap.Modal.getOrCreateInstance(
    document.getElementById("modalServicio")
);

// Preparar formulario para un nuevo servicio
document.getElementById("btnNuevoServicio")
    .addEventListener("click", () => {

        formServicio.reset();

        document.getElementById("servicioId").value = "";

        document.getElementById("tituloModalServicio")
            .textContent = "Nuevo servicio";

        document.getElementById("mensajeFormularioServicio")
            .innerHTML = "";
    });

// Guardar servicio
formServicio.addEventListener("submit", async function (e) {

    e.preventDefault();

    const mensaje = document.getElementById(
        "mensajeFormularioServicio"
    );

    const btnGuardar = document.getElementById(
        "btnGuardarServicio"
    );

    const servicio = {
        nombre: document.getElementById("nombreServicio").value.trim(),
        descripcion: document.getElementById("descripcionServicio").value.trim(),
        precio: Number(document.getElementById("precioServicio").value),
        duracionMinutos: Number(document.getElementById("duracionServicio").value)
    };

    // Validar los datos
    if (!servicio.nombre ||
        !servicio.descripcion ||
        !Number.isFinite(servicio.precio) ||
        servicio.precio <= 0 ||
        !Number.isInteger(servicio.duracionMinutos) ||
        servicio.duracionMinutos <= 0) {

        mensaje.innerHTML = `
            <div class="alert alert-warning">
                Completa correctamente todos los campos.
            </div>
        `;

        return;
    }

    try {

        btnGuardar.disabled = true;

        const id = document.getElementById("servicioId").value;

        // Agregar el ID cuando estamos editando
        if (id) {
            servicio.id = Number(id);
        }

        const url = id
            ? `${apiServicios}/${id}`
            : apiServicios;

        const respuesta = await fetch(url, {
            method: id ? "PUT" : "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(servicio)
        });

        const texto = await respuesta.text();
        const resultado = texto ? JSON.parse(texto) : {};

        if (!respuesta.ok || resultado.success === false) {
            throw new Error("No se pudo registrar el servicio.");
        }

        modalServicio.hide();

        formServicio.reset();

        await cargarServicios();

        mensajeServicios.innerHTML = `
            <div class="alert alert-success">
                ${id
                ? "¡Servicio actualizado correctamente!"
                : "¡Servicio registrado correctamente!"}
            </div>
        `;

    } catch (error) {

        mensaje.innerHTML = `
            <div class="alert alert-danger">
                Error al guardar el servicio.
                Verifica los datos ingresados.
            </div>
        `;

        console.error(error);

    } finally {

        btnGuardar.disabled = false;
    }
});


function editarServicio(id) {

    const servicio = servicios.find(
        s => Number(s.id) === Number(id)
    );

    if (!servicio) return;

    document.getElementById("servicioId").value =
        servicio.id;

    document.getElementById("nombreServicio").value =
        servicio.nombre;

    document.getElementById("descripcionServicio").value =
        servicio.descripcion || "";

    document.getElementById("precioServicio").value =
        servicio.precio;

    document.getElementById("duracionServicio").value =
        servicio.duracionMinutos;

    document.getElementById("tituloModalServicio")
        .textContent = "Editar servicio";

    document.getElementById("mensajeFormularioServicio")
        .innerHTML = "";

    modalServicio.show();
}


async function eliminarServicio(id) {

    const confirmado = confirm(
        "¿Estás segura de que deseas eliminar este servicio?"
    );

    if (!confirmado) return;

    try {

        const respuesta = await fetch(
            `${apiServicios}/${id}`,
            {
                method: "DELETE"
            }
        );

        const texto = await respuesta.text();

        const resultado = texto
            ? JSON.parse(texto)
            : {};

        if (!respuesta.ok || resultado.success === false) {
            throw new Error(
                resultado.message ||
                "No se pudo eliminar el servicio."
            );
        }

        await cargarServicios();

        mensajeServicios.innerHTML = `
            <div class="alert alert-success">
                ¡Servicio eliminado correctamente!
            </div>
        `;

    } catch (error) {

        mensajeServicios.innerHTML = `
            <div class="alert alert-danger">
                ${escaparHtml(error.message)}
            </div>
        `;

        console.error(error);
    }
}
