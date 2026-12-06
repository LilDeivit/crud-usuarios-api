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

// Arreglo en memoria para sincronizar el estado local con la vista
let listaUsuarios = [];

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

// Construye el nodo HTML de una tarjeta individual con los datos del usuario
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

// Vacia el contenedor de tarjetas, los contadores y las alertas activas
function limpiarVista() {
  listaUsuarios = [];
  contenedor.innerHTML = "";
  totalUsuarios.textContent = "";
  estadoCarga.textContent = "";
  inputIdBuscar.value = "";
  ocultarAlerta();
}

// Asignacion de eventos iniciales de consulta
btnCargar.addEventListener("click", () => obtenerUsuarios(API_URL));
btnBuscar.addEventListener("click", buscarPorId);
btnLimpiar.addEventListener("click", limpiarVista);

// Ejecuta la carga inicial al abrir la pagina
obtenerUsuarios(API_URL);