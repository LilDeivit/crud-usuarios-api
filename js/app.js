// URL base del recurso de usuarios en la API REST
const API_URL = "https://jsonplaceholder.typicode.com/users";

// Referencias a los elementos del formulario en el DOM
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

// Referencias a los controles de consulta y contenedores de salida
const btnCargar = document.querySelector("#btnCargar");
const btnLimpiar = document.querySelector("#btnLimpiar");
const btnBuscar = document.querySelector("#btnBuscar");
const inputIdBuscar = document.querySelector("#idUsuario");
const contenedor = document.querySelector("#usuarios");
const totalUsuarios = document.querySelector("#totalUsuarios");
const estadoCarga = document.querySelector("#estadoCarga");
const mensajeAlerta = document.querySelector("#mensajeAlerta");

// Arreglo en memoria y contador local para IDs nuevos simulados
let listaUsuarios = [];
let contadorIdLocal = 11;

// Muestra un mensaje visual de exito o error en el banner superior
function mostrarAlerta(texto, tipo = "exito") {
  mensajeAlerta.textContent = texto;
  mensajeAlerta.className = `alerta ${tipo}`;
}

// Oculta y limpia el banner de notificaciones
function ocultarAlerta() {
  mensajeAlerta.className = "alerta oculto";
  mensajeAlerta.textContent = "";
}

// Recorre el arreglo recibido y dibuja todas las tarjetas en el DOM
function renderizarUsuarios(usuarios) {
  contenedor.innerHTML = "";
  totalUsuarios.textContent = `Total de usuarios en vista: ${usuarios.length}`;

  if (usuarios.length === 0) {
    contenedor.innerHTML = "<p>No hay usuarios para mostrar.</p>";
    return;
  }

  usuarios.forEach((usuario) => {
    const tarjeta = crearTarjeta(usuario);
    contenedor.appendChild(tarjeta);
  });
}

// Construye el nodo HTML de una tarjeta individual y enlaza su evento de edicion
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

  return tarjeta;
}

// READ (GET): Consulta todos los usuarios o un registro puntual desde la API
async function obtenerUsuarios(endpoint = API_URL) {
  estadoCarga.textContent = "Consultando API...";
  ocultarAlerta();

  try {
    const respuesta = await fetch(endpoint);

    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status}: recurso no encontrado.`);
    }

    const datos = await respuesta.json();
    listaUsuarios = Array.isArray(datos) ? datos : [datos];
    renderizarUsuarios(listaUsuarios);
    mostrarAlerta("Consulta realizada correctamente (GET).", "exito");
  } catch (error) {
    console.error("Error en GET:", error);
    listaUsuarios = [];
    contenedor.innerHTML = "";
    totalUsuarios.textContent = "";
    mostrarAlerta(`No se pudieron obtener los datos: ${error.message}`, "error");
  } finally {
    estadoCarga.textContent = "";
  }
}

// Filtra y consulta un usuario especifico por su identificador numerico
function buscarPorId() {
  const id = Number(inputIdBuscar.value.trim());
  if (!id || id < 1) {
    mostrarAlerta("Ingresa un ID numérico válido mayor a 0.", "error");
    return;
  }

  if (id > 10) {
    const local = listaUsuarios.find((u) => u.id === id);
    if (local) {
      renderizarUsuarios([local]);
      mostrarAlerta(`Usuario local ID ${id} encontrado.`, "exito");
    } else {
      mostrarAlerta(`No existe un usuario con ID ${id}.`, "error");
    }
    return;
  }

  obtenerUsuarios(`${API_URL}/${id}`);
}

// CREATE (POST): Envia un nuevo registro JSON a la API y lo agrega al inicio del DOM
async function crearUsuario(datosFormulario) {
  estadoCarga.textContent = "Enviando registro (POST)...";

  try {
    const respuesta = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(datosFormulario),
    });

    if (!respuesta.ok) {
      throw new Error(`Error HTTP ${respuesta.status} al crear el usuario.`);
    }

    const creado = await respuesta.json();
    const nuevoRegistro = {
      ...datosFormulario,
      id: creado.id && !listaUsuarios.some((u) => u.id === creado.id) ? creado.id : contadorIdLocal++,
    };

    listaUsuarios.unshift(nuevoRegistro);
    renderizarUsuarios(listaUsuarios);
    resetearFormulario();
    mostrarAlerta(`Usuario "${nuevoRegistro.name}" creado con éxito (HTTP ${respuesta.status}).`, "exito");
  } catch (error) {
    console.error("Error en POST:", error);
    mostrarAlerta(`Error al crear usuario: ${error.message}`, "error");
  } finally {
    estadoCarga.textContent = "";
  }
}

// Carga los datos de la tarjeta seleccionada dentro del formulario para editarlos
function cargarEnFormulario(usuario) {
  inputIdEditar.value = usuario.id;
  inputNombre.value = usuario.name;
  inputUsername.value = usuario.username;
  inputEmail.value = usuario.email;
  inputTelefono.value = usuario.phone;
  inputCiudad.value = usuario.address?.city || "";
  inputSitioWeb.value = usuario.website || "";

  tituloFormulario.textContent = `Editando usuario (ID: ${usuario.id})`;
  btnGuardar.textContent = "Actualizar usuario";
  btnCancelarEdicion.classList.remove("oculto");
  formUsuario.scrollIntoView({ behavior: "smooth" });
}

// UPDATE (PUT): Envia los cambios de un usuario existente y actualiza su tarjeta en pantalla
async function actualizarUsuario(id, datosFormulario) {
  estadoCarga.textContent = "Actualizando registro (PUT)...";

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
      throw new Error(`Error HTTP ${respuesta.status} al actualizar.`);
    }

    const actualizado = await respuesta.json();
    const registroFinal = { ...actualizado, ...datosFormulario, id };

    listaUsuarios = listaUsuarios.map((u) => (u.id === id ? registroFinal : u));
    renderizarUsuarios(listaUsuarios);
    resetearFormulario();
    mostrarAlerta(`Usuario ID ${id} actualizado correctamente (HTTP ${respuesta.status}).`, "exito");
  } catch (error) {
    console.error("Error en PUT:", error);
    mostrarAlerta(`Error al actualizar usuario: ${error.message}`, "error");
  } finally {
    estadoCarga.textContent = "";
  }
}

// Restaura el formulario al modo inicial de registro
function resetearFormulario() {
  formUsuario.reset();
  inputIdEditar.value = "";
  tituloFormulario.textContent = "Registrar nuevo usuario";
  btnGuardar.textContent = "Guardar usuario";
  btnCancelarEdicion.classList.add("oculto");
}

// Vacia el contenedor de tarjetas, los contadores y las alertas activas
function limpiarVista() {
  listaUsuarios = [];
  contenedor.innerHTML = "";
  totalUsuarios.textContent = "";
  estadoCarga.textContent = "";
  inputIdBuscar.value = "";
  ocultarAlerta();
}

// Maneja el envio del formulario diferenciando entre creacion (POST) y edicion (PUT)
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

// Ejecuta la carga inicial al abrir la pagina
obtenerUsuarios(API_URL);