
namespace GestorCitasMaquillaje.Domain.Core
{
    public abstract class Person : BaseEntity
    {
        public string Nombre { get; set; } = string.Empty;
        public string Apellido { get; set; } = string.Empty;
        public string Telefono { get; set; } = string.Empty;
        public string? Email { get; set; }

        // Método abstracto para identificar el tipo de persona
        public abstract string ObtenerTipoPersona();

        // Constructor sin parámetros
        protected Person()
        {
        }

        // Constructor con parámetros
        protected Person(string nombre, string apellido,
                         string telefono, string? email)
        {
            Nombre = nombre;
            Apellido = apellido;
            Telefono = telefono;
            Email = email;
        }

        // Método para obtener el nombre completo
        public string ObtenerNombreCompleto()
        {

            return $"{Nombre} {Apellido}";
        }

        // Sobrecarga del método
        public string ObtenerNombreCompleto(bool apellidoPrimero)
        {
            return apellidoPrimero
                ? $"{Apellido}, {Nombre}"
                : ObtenerNombreCompleto();
        }
    }
}
