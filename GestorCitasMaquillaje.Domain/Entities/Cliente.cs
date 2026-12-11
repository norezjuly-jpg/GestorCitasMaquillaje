
using GestorCitasMaquillaje.Domain.Core;
using System.Collections.Generic;

namespace GestorCitasMaquillaje.Domain.Entities
{
    public class Cliente : Person
    {
        public ICollection<Cita> Citas { get; set; } = new List<Cita>();

        // Constructor sin parámetros
        public Cliente()
        {
        }

        // Constructor con parámetros
        public Cliente(string nombre, string apellido,
                       string telefono, string? email)
            : base(nombre, apellido, telefono, email)
        {
        }

        // Implementación del método abstracto
        public override string ObtenerTipoPersona()
        {
            return "Cliente";
        }
    }
}
