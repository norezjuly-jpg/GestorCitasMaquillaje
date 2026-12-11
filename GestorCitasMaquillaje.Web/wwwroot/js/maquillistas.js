
const apiMaquillistas = "https://localhost:7200/api/Maquillistas";

let maquillistas = [];

const tablaMaquillistas = document.getElementById("tablaMaquillistas");
const buscarMaquillista = document.getElementById("buscarMaquillista");
const filtroDisponibilidad = document.getElementById("filtroDisponibilidad");
const contadorMaquillistas = document.getElementById("contadorMaquillistas");
const mensajeMaquillistas = document.getElementById("mensajeMaquillistas");

// Consultar maquillistas
async function cargarMaquillistas() {
    try {
        const respuesta = await fetch(apiMaquillistas);

        if (!respuesta.ok) {
            throw new Error("No se pudieron cargar las maquillistas.");
        }

        const resultado = await respuesta.json();

        maquillistas = resultado.data || [];

        mensajeMaquillistas.innerHTML = "";

        mostrarMaquillistas();

    } catch (error) {
        mensajeMaquillistas.innerHTML = `
            <div class="alert alert-danger">
                Error al cargar las maquillistas.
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

// Mostrar maquillistas
function mostrarMaquillistas() {

    const busqueda = buscarMaquillista.value.toLowerCase().trim();
    const disponibilidad = filtroDisponibilidad.value;

    const filtradas = maquillistas.filter(m => {

        const texto = `
            ${m.nombre}
            ${m.apellido}
            ${m.especialidad}
            ${m.telefono}
            ${m.email}
        `.toLowerCase();

        const coincideBusqueda = texto.includes(busqueda);

        const coincideDisponibilidad =
            disponibilidad === "" ||
            String(m.disponible) === disponibilidad;

        return coincideBusqueda && coincideDisponibilidad;
    });

    tablaMaquillistas.innerHTML = "";

    if (filtradas.length === 0) {
        tablaMaquillistas.innerHTML = `
            <tr>
                <td colspan="8" class="text-center text-muted py-4">
                    No se encontraron maquillistas.
                </td>
            </tr>
        `;
    }

    filtradas.forEach(m => {

        const estado = m.disponible
            ? `<span class="badge rounded-pill bg-success-subtle text-success">
                    Disponible
               </span>`
            : `<span class="badge rounded-pill bg-danger-subtle text-danger">
                    No disponible
               </span>`;

        tablaMaquillistas.innerHTML += `
            <tr>
                <td>${escaparHtml(m.id)}</td>
                <td>${escaparHtml(m.nombre)} ${escaparHtml(m.apellido)}</td>
                <td>${escaparHtml(m.telefono)}</td>
                <td>${escaparHtml(m.email)}</td>
                <td>${escaparHtml(m.especialidad)}</td>

                <td>
                    ${escaparHtml(m.horaInicio || "—")} -
                    ${escaparHtml(m.horaFin || "—")}
                </td>

                <td>${estado}</td>

                <td>
                    <button class="btn btn-sm"
                    style="background:#eadcf8; color:#8e5aa8;"
                    title="Editar"
                    onclick="editarMaquillista(${Number(m.id)})">
                    <i class="bi bi-pencil-square"></i>
                    </button>

                    <button class="btn btn-sm"
                            style="background:#fce4ec; color:#c75b7a;"
                            title="Eliminar"
                            onclick="eliminarMaquillista(${Number(m.id)})">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    });

    contadorMaquillistas.textContent =
        `${filtradas.length} de ${maquillistas.length} maquillistas registradas`;
}

// Eventos
buscarMaquillista.addEventListener("input", mostrarMaquillistas);

filtroDisponibilidad.addEventListener("change", mostrarMaquillistas);

document.getElementById("btnActualizarMaquillistas")
    .addEventListener("click", cargarMaquillistas);

// Carga inicial
cargarMaquillistas();


// Formulario de maquillistas
const formMaquillista = document.getElementById("formMaquillista");

const modalMaquillista = bootstrap.Modal.getOrCreateInstance(
    document.getElementById("modalMaquillista")
);

// Preparar formulario para un nuevo registro
document.getElementById("btnNuevaMaquillista")
    .addEventListener("click", () => {

        formMaquillista.reset();

        document.getElementById("maquillistaId").value = "";

        document.getElementById("tituloModalMaquillista")
            .textContent = "Nueva maquillista";

        document.getElementById("mensajeFormularioMaquillista")
            .innerHTML = "";
    });

// Guardar maquillista
formMaquillista.addEventListener("submit", async function (e) {

    e.preventDefault();

    const mensaje = document.getElementById(
        "mensajeFormularioMaquillista"
    );

    const btnGuardar = document.getElementById(
        "btnGuardarMaquillista"
    );

    const maquillista = {
        nombre: document.getElementById("nombreMaquillista").value.trim(),
        apellido: document.getElementById("apellidoMaquillista").value.trim(),
        telefono: document.getElementById("telefonoMaquillista").value.trim(),
        email: document.getElementById("emailMaquillista").value.trim(),
        especialidad: document.getElementById("especialidadMaquillista").value.trim(),
        disponible: document.getElementById("disponibleMaquillista").checked,
        horaInicio: document.getElementById("horaInicioMaquillista").value + ":00",
        horaFin: document.getElementById("horaFinMaquillista").value + ":00"
    };

    if (maquillista.horaFin <= maquillista.horaInicio) {

        mensaje.innerHTML = `
            <div class="alert alert-warning">
                La hora de finalización debe ser mayor
                que la hora de inicio.
            </div>
        `;

        return;
    }

    try {

        btnGuardar.disabled = true;

        const id = document.getElementById("maquillistaId").value;

        const url = id
            ? `${apiMaquillistas}/${id}`
            : apiMaquillistas;

        const respuesta = await fetch(url, {
            method: id ? "PUT" : "POST",

            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(maquillista)
        });

        const resultado = await respuesta.json();

        if (!respuesta.ok || resultado.success === false) {
            throw new Error("No se pudo registrar la maquillista.");
        }

        modalMaquillista.hide();

        formMaquillista.reset();

        await cargarMaquillistas();

        mensajeMaquillistas.innerHTML = `
            <div class="alert alert-success">
            ${id
                ? "¡Maquillista actualizada correctamente!"
                : "¡Maquillista registrada correctamente!"}
            </div>
        `;

    } catch (error) {

        mensaje.innerHTML = `
            <div class="alert alert-danger">
                Error al registrar la maquillista.
                Verifica los datos ingresados.
            </div>
        `;

        console.error(error);

    } finally {

        btnGuardar.disabled = false;
    }
});

function editarMaquillista(id) {

    const maquillista = maquillistas.find(m => Number(m.id) === Number(id));

    if (!maquillista) return;

    document.getElementById("maquillistaId").value = maquillista.id;

    document.getElementById("nombreMaquillista").value = maquillista.nombre;

    document.getElementById("apellidoMaquillista").value = maquillista.apellido;

    document.getElementById("telefonoMaquillista").value = maquillista.telefono;

    document.getElementById("emailMaquillista").value = maquillista.email;

    document.getElementById("especialidadMaquillista").value = maquillista.especialidad;

    document.getElementById("disponibleMaquillista").checked = maquillista.disponible;

    document.getElementById("horaInicioMaquillista").value =
        (maquillista.horaInicio || "").substring(0, 5);

    document.getElementById("horaFinMaquillista").value =
        (maquillista.horaFin || "").substring(0, 5);

    document.getElementById("tituloModalMaquillista")
        .textContent = "Editar maquillista";

    document.getElementById("mensajeFormularioMaquillista")
        .innerHTML = "";

    modalMaquillista.show();
}


async function eliminarMaquillista(id) {

    const confirmado = confirm(
        "¿Estás segura de que deseas eliminar esta maquillista?"
    );

    if (!confirmado) return;

    try {

        const respuesta = await fetch(
            `${apiMaquillistas}/${id}`,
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
                "No se pudo eliminar la maquillista."
            );
        }

        await cargarMaquillistas();

        mensajeMaquillistas.innerHTML = `
            <div class="alert alert-success">
                ¡Maquillista eliminada correctamente!
            </div>
        `;

    } catch (error) {

        mensajeMaquillistas.innerHTML = `
            <div class="alert alert-danger">
                No se pudo eliminar la maquillista.
                Verifica si tiene citas asociadas.
            </div>
        `;

        console.error(error);
    }
}
