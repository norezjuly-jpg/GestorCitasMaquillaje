
using Microsoft.AspNetCore.Mvc;
using System.Text;
using System.Text.Json;

namespace GestorCitasMaquillaje.Web.Controllers
{
    public class MaquillistasController : Controller
    {
        private readonly HttpClient _httpClient;

        public MaquillistasController(IHttpClientFactory httpClientFactory)
        {
            _httpClient = httpClientFactory.CreateClient();
            _httpClient.BaseAddress = new Uri("https://localhost:7200/");
        }

        // Mostrar pantalla de maquillistas
        public IActionResult Index()
        {
            return View();
        }

        // Consultar todas las maquillistas
        [HttpGet]
        public async Task<IActionResult> ObtenerMaquillistas()
        {
            try
            {
                var respuesta = await _httpClient.GetAsync(
                    "api/Maquillistas");

                return await ProcesarRespuesta(respuesta);
            }
            catch (Exception)
            {
                return ErrorConexion();
            }
        }

        // Consultar una maquillista por ID
        [HttpGet]
        public async Task<IActionResult> ObtenerMaquillista(int id)
        {
            try
            {
                var respuesta = await _httpClient.GetAsync(
                    $"api/Maquillistas/{id}");

                return await ProcesarRespuesta(respuesta);
            }
            catch (Exception)
            {
                return ErrorConexion();
            }
        }

        // Registrar maquillista
        [HttpPost]
        public async Task<IActionResult> CrearMaquillista(
            [FromBody] JsonElement maquillista)
        {
            try
            {
                var contenido = new StringContent(
                    maquillista.GetRawText(),
                    Encoding.UTF8,
                    "application/json");

                var respuesta = await _httpClient.PostAsync(
                    "api/Maquillistas", contenido);

                return await ProcesarRespuesta(respuesta);
            }
            catch (Exception)
            {
                return ErrorConexion();
            }
        }

        // Actualizar maquillista
        [HttpPut]
        public async Task<IActionResult> ActualizarMaquillista(
            int id, [FromBody] JsonElement maquillista)
        {
            try
            {
                var contenido = new StringContent(
                    maquillista.GetRawText(),
                    Encoding.UTF8,
                    "application/json");

                var respuesta = await _httpClient.PutAsync(
                    $"api/Maquillistas/{id}", contenido);

                return await ProcesarRespuesta(respuesta);
            }
            catch (Exception)
            {
                return ErrorConexion();
            }
        }

        // Eliminar maquillista
        [HttpDelete]
        public async Task<IActionResult> EliminarMaquillista(int id)
        {
            try
            {
                var respuesta = await _httpClient.DeleteAsync(
                    $"api/Maquillistas/{id}");

                return await ProcesarRespuesta(respuesta);
            }
            catch (Exception)
            {
                return ErrorConexion();
            }
        }

        // Procesar respuestas de la API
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
