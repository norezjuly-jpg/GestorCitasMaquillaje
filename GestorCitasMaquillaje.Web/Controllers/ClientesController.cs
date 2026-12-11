
using Microsoft.AspNetCore.Mvc;
using System.Text;
using System.Text.Json;

namespace GestorCitasMaquillaje.Web.Controllers
{
    public class ClientesController : Controller
    {
        private readonly HttpClient _httpClient;

        public ClientesController(IHttpClientFactory httpClientFactory)
        {
            _httpClient = httpClientFactory.CreateClient();
            _httpClient.BaseAddress = new Uri("https://localhost:7200/");
        }

        // Mostrar la pantalla de clientes
        public IActionResult Index()
        {
            return View();
        }

        // Consultar todos los clientes
        [HttpGet]
        public async Task<IActionResult> ObtenerClientes()
        {
            try
            {
                var respuesta = await _httpClient.GetAsync("api/Clientes");

                return await ProcesarRespuesta(respuesta);
            }
            catch (Exception)
            {
                return ErrorConexion();
            }
        }

        // Consultar un cliente por ID
        [HttpGet]
        public async Task<IActionResult> ObtenerCliente(int id)
        {
            try
            {
                var respuesta = await _httpClient.GetAsync(
                    $"api/Clientes/{id}");

                return await ProcesarRespuesta(respuesta);
            }
            catch (Exception)
            {
                return ErrorConexion();
            }
        }

        // Registrar un nuevo cliente
        [HttpPost]
        public async Task<IActionResult> CrearCliente(
            [FromBody] JsonElement cliente)
        {
            try
            {
                var contenido = new StringContent(
                    cliente.GetRawText(),
                    Encoding.UTF8,
                    "application/json");

                var respuesta = await _httpClient.PostAsync(
                    "api/Clientes", contenido);

                return await ProcesarRespuesta(respuesta);
            }
            catch (Exception)
            {
                return ErrorConexion();
            }
        }

        // Actualizar un cliente existente
        [HttpPut]
        public async Task<IActionResult> ActualizarCliente(
            int id, [FromBody] JsonElement cliente)
        {
            try
            {
                var contenido = new StringContent(
                    cliente.GetRawText(),
                    Encoding.UTF8,
                    "application/json");

                var respuesta = await _httpClient.PutAsync(
                    $"api/Clientes/{id}", contenido);

                return await ProcesarRespuesta(respuesta);
            }
            catch (Exception)
            {
                return ErrorConexion();
            }
        }

        // Eliminar un cliente
        [HttpDelete]
        public async Task<IActionResult> EliminarCliente(int id)
        {
            try
            {
                var respuesta = await _httpClient.DeleteAsync(
                    $"api/Clientes/{id}");

                return await ProcesarRespuesta(respuesta);
            }
            catch (Exception)
            {
                return ErrorConexion();
            }
        }

        // Procesar las respuestas de la API
        private async Task<IActionResult> ProcesarRespuesta(
            HttpResponseMessage respuesta)
        {
            var contenido = await respuesta.Content.ReadAsStringAsync();

            if (string.IsNullOrWhiteSpace(contenido))
            {
                return StatusCode((int)respuesta.StatusCode,
                    new
                    {
                        success = respuesta.IsSuccessStatusCode,
                        message = respuesta.IsSuccessStatusCode
                            ? "Operación realizada correctamente."
                            : "No se pudo realizar la operación."
                    });
            }

            return new ContentResult
            {
                Content = contenido,
                ContentType = "application/json",
                StatusCode = (int)respuesta.StatusCode
            };
        }

        // Controlar errores de conexión
        private IActionResult ErrorConexion()
        {
            return StatusCode(500, new
            {
                success = false,
                message = "No se pudo establecer conexión con la API."
            });
        }
    }
}
