
using Microsoft.AspNetCore.Mvc;
using System.Text.Json;

namespace GestorCitasMaquillaje.Web.Controllers
{
    public class HomeController : Controller
    {
        private readonly HttpClient _httpClient;

        public HomeController(IHttpClientFactory httpClientFactory)
        {
            _httpClient = httpClientFactory.CreateClient("BeautyAPI");
        }

        public IActionResult Index()
        {
            return View();
        }

        [HttpGet]
        public async Task<IActionResult> ObtenerEstadisticas()
        {
            try
            {
                var citas = await ObtenerDatos("api/Citas");
                var clientes = await ObtenerDatos("api/Clientes");
                var maquillistas = await ObtenerDatos("api/Maquillistas");
                var servicios = await ObtenerDatos("api/Servicios");

                return Json(new
                {
                    success = true,
                    totalCitas = citas.GetArrayLength(),
                    totalClientes = clientes.GetArrayLength(),
                    totalMaquillistas = maquillistas.GetArrayLength(),
                    totalServicios = servicios.GetArrayLength(),
                    citas = citas
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new
                {
                    success = false,
                    message = "No se pudieron cargar los datos.",
                    error = ex.Message
                });
            }
        }

        private async Task<JsonElement> ObtenerDatos(string ruta)
        {
            var respuesta = await _httpClient.GetAsync(ruta);

            respuesta.EnsureSuccessStatusCode();

            var contenido = await respuesta.Content.ReadAsStringAsync();

            using var documento = JsonDocument.Parse(contenido);

            return documento.RootElement
                .GetProperty("data")
                .Clone();
        }

        public IActionResult Privacy()
        {
            return View();
        }

        public IActionResult Error()
        {
            return View(new Models.ErrorViewModel
            {
                RequestId = HttpContext.TraceIdentifier
            });
        }
    }
}
