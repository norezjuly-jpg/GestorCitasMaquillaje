using Microsoft.AspNetCore.Mvc;

namespace GestorCitasMaquillaje.Web.Controllers
{
    public class ServiciosController : Controller
    {
        public IActionResult Index()
        {
            return View();
        }
    }
}