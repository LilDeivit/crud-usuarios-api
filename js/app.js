const API_URL = "https://jsonplaceholder.typicode.com/users";

const formUsuario = document.querySelector("#formUsuario");
const tituloFormulario = document.querySelector("#tituloFormulario");
const inputIdEditar = document.querySelector("#usuarioIdEditar");
const inputNombre = document.querySelector("#nombre");
const inputUsername = document.querySelector("#username");
const inputEmail = document.querySelector("#email");
const inputTelefono = document.querySelector("#telefono");
const inputCiudad = document.querySelector("#ciudad");
const inputSitioWeb = document.querySelector("#sitioWeb");
const btnGuardar = document.querySelector("#btnGuardar");
const btnCancelarEdicion = document.querySelector("#btnCancelarEdicion");

const btnCargar = document.querySelector("#btnCargar");
const btnLimpiar = document.querySelector("#btnLimpiar");
const btnBuscar = document.querySelector("#btnBuscar");
const inputIdBuscar = document.querySelector("#idUsuario");
const contenedor = document.querySelector("#usuarios");
const totalUsuarios = document.querySelector("#totalUsuarios");
const estadoCarga = document.querySelector("#estadoCarga");
const mensajeAlerta = document.querySelector("#mensajeAlerta");

let listaUsuarios = [];
let contadorIdLocal = 11;

function mostrarAlerta(texto, tipo = "exito") {
  mensajeAlerta.textContent = texto;
  mensajeAlerta.className = `alerta ${tipo}`;
}

function ocultarAlerta() {
  mensajeAlerta.className = "alerta oculto";
  mensajeAlerta.textContent = "";
}

function renderizarUsuarios(usuarios) {
  contenedor.innerHTML = "";
  totalUsuarios.textContent = `Usuarios en vista: ${usuarios.length}`;

  if (usuarios.length === 0) {
    contenedor.innerHTML = "<p>No hay usuarios para mostrar.</p>";
    return;
  }

  usuarios.forEach((usuario) => {
    const tarjeta = crearTarjeta(usuario);
    contenedor.appendChild(tarjeta);
  });
}

function crearTarjeta(usuario) {
  const tarjeta = document.createElement("article");
  tarjeta.className = "tarjeta";
  tarjeta.dataset.id = usuario.id;

  const ciudad = usuario.address?.city || "No especificada";
  const sitio = usuario.website || "ejemplo.com";

  tarjeta.innerHTML = `
    <div>
      <h3>${usuario.name}</h3>
      <p><strong>ID:</strong> ${usuario.id}</p>
      <p><strong>Usuario:</strong> ${usuario.username}</p>
      <p><strong>Email:</strong> ${usuario.email}</p>
      <p><strong>Teléfono:</strong> ${usuario.phone}</p>
      <p><strong>Ciudad:</strong> ${ciudad}</p>
      <a href="https://${sitio.replace(/^https?:\/\//, "")}" target="_blank" rel="noopener noreferrer">Visitar sitio</a>
    </div>
    <div class="tarjeta-acciones">
      <button type="button" class="btn btn-editar">Editar</button>
      <button type="button" class="btn btn-eliminar">Eliminar</button>
    </div>
  `;

  tarjeta.querySelector(".btn-editar").addEventListener("click", () => cargarEnFormulario(usuario));
  tarjeta.querySelector(".btn-eliminar").addEventListener("click", () => eliminarUsuario(usuario.id, usuario.name));

  return tarjeta;
}

async function obtenerUsuarios(endpoint = API_URL) {
  estadoCarga.textContent = "Cargando...";
  ocultarAlerta();

  try {
    const respuesta = await fetch(endpoint);

    if (!respuesta.ok) {
      throw new Error(`Error ${respuesta.status}: usuario no encontrado.`);
    }

    const datos = await respuesta.json();
    listaUsuarios = Array.isArray(datos) ? datos : [datos];
    renderizarUsuarios(listaUsuarios);
  } catch (error) {
    console.error("Error al consultar:", error);
    listaUsuarios = [];
    contenedor.innerHTML = "";
    totalUsuarios.textContent = "";
    mostrarAlerta(error.message, "error");
  } finally {
    estadoCarga.textContent = "";
  }
}

function buscarPorId() {
  const id = Number(inputIdBuscar.value.trim());
  if (!id || id < 1) {
    mostrarAlerta("Ingresa un ID válido mayor a 0.", "error");
    return;
  }

  if (id > 10) {
    const local = listaUsuarios.find((u) => u.id === id);
    if (local) {
      renderizarUsuarios([local]);
    } else {
      mostrarAlerta(`No existe un usuario con ID ${id}.`, "error");
    }
    return;
  }

  obtenerUsuarios(`${API_URL}/${id}`);
}

async function crearUsuario(datosFormulario) {
  estadoCarga.textContent = "Guardando...";

  try {
    const respuesta = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(datosFormulario),
    });

    if (!respuesta.ok) {
      throw new Error(`Error ${respuesta.status} al guardar el usuario.`);
    }

    const creado = await respuesta.json();
    const nuevoRegistro = {
      ...datosFormulario,
      id: creado.id && !listaUsuarios.some((u) => u.id === creado.id) ? creado.id : contadorIdLocal++,
    };

    listaUsuarios.unshift(nuevoRegistro);
    renderizarUsuarios(listaUsuarios);
    resetearFormulario();
    mostrarAlerta(`Usuario "${nuevoRegistro.name}" registrado correctamente.`, "exito");
  } catch (error) {
    console.error("Error al crear:", error);
    mostrarAlerta(error.message, "error");
  } finally {
    estadoCarga.textContent = "";
  }
}

function cargarEnFormulario(usuario) {
  inputIdEditar.value = usuario.id;
  inputNombre.value = usuario.name;
  inputUsername.value = usuario.username;
  inputEmail.value = usuario.email;
  inputTelefono.value = usuario.phone;
  inputCiudad.value = usuario.address?.city || "";
  inputSitioWeb.value = usuario.website || "";

  tituloFormulario.textContent = `Editar usuario (ID: ${usuario.id})`;
  btnGuardar.textContent = "Actualizar";
  btnCancelarEdicion.classList.remove("oculto");
  formUsuario.scrollIntoView({ behavior: "smooth" });
}

async function actualizarUsuario(id, datosFormulario) {
  estadoCarga.textContent = "Actualizando...";

  try {
    const idEndpoint = id <= 10 ? id : 1;
    const respuesta = await fetch(`${API_URL}/${idEndpoint}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ id, ...datosFormulario }),
    });

    if (!respuesta.ok) {
      throw new Error(`Error ${respuesta.status} al actualizar.`);
    }

    const actualizado = await respuesta.json();
    const registroFinal = { ...actualizado, ...datosFormulario, id };

    listaUsuarios = listaUsuarios.map((u) => (u.id === id ? registroFinal : u));
    renderizarUsuarios(listaUsuarios);
    resetearFormulario();
    mostrarAlerta(`Usuario "${registroFinal.name}" actualizado correctamente.`, "exito");
  } catch (error) {
    console.error("Error al actualizar:", error);
    mostrarAlerta(error.message, "error");
<<<<<<< .merge_file_cd3Yl9
=======
  } finally {
    estadoCarga.textContent = "";
  }
}

async function eliminarUsuario(id, nombre) {
  const confirmar = window.confirm(`¿Eliminar a "${nombre}" (ID: ${id})?`);
  if (!confirmar) return;

  estadoCarga.textContent = "Eliminando...";

  try {
    const respuesta = await fetch(`${API_URL}/${id}`, {
      method: "DELETE",
    });

    if (!respuesta.ok) {
      throw new Error(`Error ${respuesta.status} al eliminar.`);
    }

    listaUsuarios = listaUsuarios.filter((u) => u.id !== id);
    renderizarUsuarios(listaUsuarios);

    if (Number(inputIdEditar.value) === id) {
      resetearFormulario();
    }

    mostrarAlerta(`Usuario "${nombre}" eliminado correctamente.`, "exito");
  } catch (error) {
    console.error("Error al eliminar:", error);
    mostrarAlerta(error.message, "error");
>>>>>>> .merge_file_QZY2iL
  } finally {
    estadoCarga.textContent = "";
  }
}

function resetearFormulario() {
  formUsuario.reset();
  inputIdEditar.value = "";
  tituloFormulario.textContent = "Nuevo usuario";
  btnGuardar.textContent = "Guardar";
  btnCancelarEdicion.classList.add("oculto");
}

function limpiarVista() {
  listaUsuarios = [];
  contenedor.innerHTML = "";
  totalUsuarios.textContent = "";
  estadoCarga.textContent = "";
  inputIdBuscar.value = "";
  ocultarAlerta();
}

formUsuario.addEventListener("submit", (e) => {
  e.preventDefault();

  const payload = {
    name: inputNombre.value.trim(),
    username: inputUsername.value.trim(),
    email: inputEmail.value.trim(),
    phone: inputTelefono.value.trim(),
    address: {
      city: inputCiudad.value.trim(),
    },
    website: inputSitioWeb.value.trim() || "ejemplo.com",
  };

  const idEditar = Number(inputIdEditar.value);
  if (idEditar) {
    actualizarUsuario(idEditar, payload);
  } else {
    crearUsuario(payload);
  }
});

btnCancelarEdicion.addEventListener("click", resetearFormulario);
btnCargar.addEventListener("click", () => obtenerUsuarios(API_URL));
btnBuscar.addEventListener("click", buscarPorId);
btnLimpiar.addEventListener("click", limpiarVista);

obtenerUsuarios(API_URL);