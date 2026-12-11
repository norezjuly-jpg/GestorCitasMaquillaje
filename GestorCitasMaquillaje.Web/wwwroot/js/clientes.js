
let listaClientes = [];

document.addEventListener("DOMContentLoaded", function () {

    cargarClientes();

    document.getElementById("buscarCliente")
        .addEventListener("input", filtrarClientes);

    document.getElementById("btnActualizarClientes")
        .addEventListener("click", cargarClientes);

    document.getElementById("btnNuevoCliente")
        .addEventListener("click", prepararNuevoCliente);

    document.getElementById("formCliente")
        .addEventListener("submit", guardarCliente);

});

// Consulta clientes desde la API
async function cargarClientes() {

    try {

        mostrarMensajeClientes("Consultando clientes...", "info");

        const respuesta = await fetch("/Clientes/ObtenerClientes");

        if (!respuesta.ok) {
            throw new Error("Error al consultar los clientes.");
        }

        const resultado = await respuesta.json();

        if (!resultado.success) {
            throw new Error(resultado.message);
        }

        listaClientes = resultado.data || [];

        filtrarClientes();

        mostrarMensajeClientes("", "");

    } catch (error) {

        console.error(error);

        listaClientes = [];

        renderizarClientes([]);

        mostrarMensajeClientes(
            "No se pudieron cargar los clientes.",
            "danger"
        );
    }
}

// Buscar clientes
function filtrarClientes() {

    const busqueda = document.getElementById("buscarCliente")
        .value.trim().toLowerCase();

    const clientesFiltrados = listaClientes.filter(cliente => {

        const texto = [
            cliente.id,
            cliente.nombre,
            cliente.apellido,
            cliente.telefono,
            cliente.email
        ].join(" ").toLowerCase();

        return texto.includes(busqueda);
    });

    renderizarClientes(clientesFiltrados);
}

// Mostrar clientes en la tabla
function renderizarClientes(clientes) {

    const tabla = document.getElementById("tablaClientes");

    tabla.replaceChildren();

    document.getElementById("contadorClientes").textContent =
        `${clientes.length} de ${listaClientes.length} clientes registrados`;

    if (clientes.length === 0) {

        const fila = document.createElement("tr");
        const celda = document.createElement("td");

        celda.colSpan = 6;
        celda.className = "text-center text-muted py-4";
        celda.textContent = "No se encontraron clientes.";

        fila.appendChild(celda);
        tabla.appendChild(fila);

        return;
    }

    clientes.forEach(cliente => {

        const fila = document.createElement("tr");

        const valores = [
            cliente.id,
            cliente.nombre,
            cliente.apellido,
            cliente.telefono,
            cliente.email
        ];

        valores.forEach(valor => {

            const celda = document.createElement("td");

            celda.textContent = valor ?? "—";

            fila.appendChild(celda);
        });

        // Botones de acciones
        const celdaAcciones = document.createElement("td");

        const acciones = document.createElement("div");

        acciones.className = "acciones-tabla";

        const btnEditar = document.createElement("button");

        btnEditar.type = "button";
        btnEditar.className = "btn-editar";
        btnEditar.innerHTML = '<i class="bi bi-pencil-square"></i>';
        btnEditar.title = "Editar cliente";
        btnEditar.setAttribute("aria-label", "Editar cliente")
        btnEditar.addEventListener("click", function () {
            editarCliente(cliente.id);
        });

        const btnEliminar = document.createElement("button");

        btnEliminar.type = "button";
        btnEliminar.className = "btn-eliminar";
        btnEliminar.innerHTML = '<i class="bi bi-trash"></i>';
        btnEliminar.title = "Eliminar cliente";
        btnEliminar.setAttribute("aria-label", "Eliminar cliente");
        btnEliminar.addEventListener("click", function () {
            eliminarCliente(cliente.id);
        });
        
        acciones.appendChild(btnEditar);
        acciones.appendChild(btnEliminar);

        celdaAcciones.appendChild(acciones);
        fila.appendChild(celdaAcciones);

        tabla.appendChild(fila);
    });
}

// Mostrar notificaciones
function mostrarMensajeClientes(mensaje, tipo) {

    const contenedor = document.getElementById("mensajeClientes");

    contenedor.replaceChildren();

    if (!mensaje) return;

    const alerta = document.createElement("div");

    alerta.className = `alert alert-${tipo}`;
    alerta.textContent = mensaje;

    contenedor.appendChild(alerta);
}


// Preparar el formulario de registro
function prepararNuevoCliente() {

    document.getElementById("formCliente").reset();

    document.getElementById("clienteId").value = "";

    document.getElementById("tituloModalCliente").textContent =
        "Nuevo cliente";

    document.getElementById("mensajeFormularioCliente")
        .replaceChildren();
}

// Registrar un cliente
async function guardarCliente(evento) {

    evento.preventDefault();

    const cliente = {
        nombre: document.getElementById("nombreCliente").value.trim(),
        apellido: document.getElementById("apellidoCliente").value.trim(),
        telefono: document.getElementById("telefonoCliente").value.trim(),
        email: document.getElementById("emailCliente").value.trim()
    };

    const boton = document.getElementById("btnGuardarCliente");

    try {

        boton.disabled = true;

        boton.textContent = "Guardando...";

        if (Object.values(cliente).some(valor => !valor)) {
            throw new Error("Completa todos los campos.");
        }


        const id = document.getElementById("clienteId").value;

        const editando = id !== "";

        const url = editando
            ? `/Clientes/ActualizarCliente?id=${id}`
            : "/Clientes/CrearCliente";

        const respuesta = await fetch(url, {
            method: editando ? "PUT" : "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(cliente)
        });


        const resultado = await respuesta.json();

        if (!respuesta.ok || resultado.success === false) {
            throw new Error(
                resultado.message || "No se pudo registrar el cliente."
            );
        }

        const modal = bootstrap.Modal.getOrCreateInstance(
            document.getElementById("modalCliente")
        );

        modal.hide();

        document.getElementById("formCliente").reset();

        await cargarClientes();

        mostrarMensajeClientes(
            editando
                ? "¡Cliente actualizado correctamente!"
                : "¡Cliente registrado correctamente!",
            "success"
        );

    } catch (error) {

        const contenedor = document.getElementById(
            "mensajeFormularioCliente"
        );

        const alerta = document.createElement("div");

        alerta.className = "alert alert-danger";
        alerta.textContent = error.message;

        contenedor.replaceChildren(alerta);

    } finally {

        boton.disabled = false;

        boton.innerHTML =
            '<i class="bi bi-check-circle"></i> Guardar cliente';
    }
}


async function editarCliente(id) {

    try {

        const respuesta = await fetch(
            `/Clientes/ObtenerCliente?id=${id}`
        );

        const resultado = await respuesta.json();

        if (!respuesta.ok || !resultado.success) {
            throw new Error(
                resultado.message || "No se pudo consultar el cliente."
            );
        }

        const cliente = resultado.data;

        prepararNuevoCliente();

        document.getElementById("clienteId").value = cliente.id;

        document.getElementById("nombreCliente").value =
            cliente.nombre;

        document.getElementById("apellidoCliente").value =
            cliente.apellido;

        document.getElementById("telefonoCliente").value =
            cliente.telefono;

        document.getElementById("emailCliente").value =
            cliente.email;

        document.getElementById("tituloModalCliente").textContent =
            "Editar cliente";

        const modal = bootstrap.Modal.getOrCreateInstance(
            document.getElementById("modalCliente")
        );

        modal.show();

    } catch (error) {

        mostrarMensajeClientes(error.message, "danger");
    }
}


async function eliminarCliente(id) {

    const confirmado = confirm(
        "¿Estás segura de que deseas eliminar este cliente?"
    );

    if (!confirmado) return;

    try {

        const respuesta = await fetch(
            `/Clientes/EliminarCliente?id=${id}`,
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
                resultado.message || "No se pudo eliminar el cliente."
            );
        }

        await cargarClientes();

        mostrarMensajeClientes(
            "¡Cliente eliminado correctamente!",
            "success"
        );

    } catch (error) {

        mostrarMensajeClientes(
            error.message,
            "danger"
        );
    }
}
