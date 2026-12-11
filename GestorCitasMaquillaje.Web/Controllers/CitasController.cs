
using Microsoft.AspNetCore.Mvc;
using System.Text.Json;

namespace GestorCitasMaquillaje.Web.Controllers
{
    public class CitasController : Controller
    {
        private readonly HttpClient _httpClient;

        public CitasController(IHttpClientFactory httpClientFactory)
        {
            _httpClient = httpClientFactory.CreateClient("BeautyAPI");
        }

        public IActionResult Index()
        {
            return View();
        }

        // Consultar todas las citas
        [HttpGet]
        public async Task<IActionResult> ObtenerCitas()
        {
            try
            {
                var respuesta = await _httpClient.GetAsync("api/Citas");

                var contenido = await respuesta.Content.ReadAsStringAsync();

                return new ContentResult
                {
                    Content = contenido,
                    ContentType = "application/json",
                    StatusCode = (int)respuesta.StatusCode
                };
            }
            catch (Exception)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = "No se pudieron consultar las citas."
                });
            }
        }

        // aqui consultamos una cita por su ID
        [HttpGet]
        public async Task<IActionResult> ObtenerCita(int id)
        {
            try
            {
                var respuesta = await _httpClient.GetAsync($"api/Citas/{id}");

                var contenido = await respuesta.Content.ReadAsStringAsync();

                return new ContentResult
                {
                    Content = contenido,
                    ContentType = "application/json",
                    StatusCode = (int)respuesta.StatusCode
                };
            }
            catch (Exception)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = "No se pudo consultar la cita."
                });
            }
        }


        // Obtener clientes, maquillistas y servicios
        [HttpGet]
        public async Task<IActionResult> ObtenerOpciones()
        {
            try
            {
                var clientes = await ObtenerLista("api/Clientes");
                var maquillistas = await ObtenerLista("api/Maquillistas");
                var servicios = await ObtenerLista("api/Servicios");

                return Json(new
                {
                    success = true,
                    clientes,
                    maquillistas,
                    servicios
                });
            }
            catch (Exception)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = "No se pudieron cargar las opciones."
                });
            }
        }

        // Consultar listas de la API
        private async Task<JsonElement> ObtenerLista(string ruta)
        {
            var respuesta = await _httpClient.GetAsync(ruta);

            respuesta.EnsureSuccessStatusCode();

            var contenido = await respuesta.Content.ReadAsStringAsync();

            using var documento = JsonDocument.Parse(contenido);

            return documento.RootElement
                .GetProperty("data")
                .Clone();
        }

        // Registrar una nueva cita
        [HttpPost]
        public async Task<IActionResult> CrearCita(
            [FromBody] JsonElement cita)
        {
            try
            {
                var contenido = new StringContent(
                    cita.GetRawText(),
                    System.Text.Encoding.UTF8,
                    "application/json"
                );

                var respuesta = await _httpClient.PostAsync(
                    "api/Citas", contenido);

                var resultado = await respuesta.Content
                    .ReadAsStringAsync();

                return new ContentResult
                {
                    Content = resultado,
                    ContentType = "application/json",
                    StatusCode = (int)respuesta.StatusCode
                };
            }
            catch (Exception)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = "No se pudo registrar la cita."
                });
            }
        }


        // Actualizar una cita existente
        [HttpPut]
        public async Task<IActionResult> ActualizarCita(
            int id, [FromBody] JsonElement cita)
        {
            try
            {
                var contenido = new StringContent(
                    cita.GetRawText(),
                    System.Text.Encoding.UTF8,
                    "application/json"
                );

                var respuesta = await _httpClient.PutAsync(
                    $"api/Citas/{id}", contenido);

                var resultado = await respuesta.Content
                    .ReadAsStringAsync();

                return new ContentResult
                {
                    Content = resultado,
                    ContentType = "application/json",
                    StatusCode = (int)respuesta.StatusCode
                };
            }
            catch (Exception)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = "No se pudo actualizar la cita."
                });
            }
        }

        // Eliminar una cita
        [HttpDelete]
        public async Task<IActionResult> EliminarCita(int id)
        {
            try
            {
                var respuesta = await _httpClient.DeleteAsync(
                    $"api/Citas/{id}");

                if (respuesta.StatusCode ==
                    System.Net.HttpStatusCode.NoContent)
                {
                    return Json(new
                    {
                        success = true,
                        message = "Cita eliminada correctamente."
                    });
                }

                var resultado = await respuesta.Content
                    .ReadAsStringAsync();

                return new ContentResult
                {
                    Content = resultado,
                    ContentType = "application/json",
                    StatusCode = (int)respuesta.StatusCode
                };
            }
            catch (Exception)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = "No se pudo eliminar la cita."
                });
            }
        }


    }
}
