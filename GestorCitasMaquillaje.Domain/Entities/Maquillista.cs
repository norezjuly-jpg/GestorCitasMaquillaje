
using GestorCitasMaquillaje.Domain.Core;
using System;
using System.Collections.Generic;

namespace GestorCitasMaquillaje.Domain.Entities
{
    public class Maquillista : Person
    {
        public string? Especialidad { get; set; }

        public bool Disponible { get; set; } = true;

        public TimeSpan HoraInicio { get; set; } =
            new TimeSpan(9, 0, 0);

        public TimeSpan HoraFin { get; set; } =
            new TimeSpan(18, 0, 0);

        public ICollection<Cita> Citas { get; set; } =
            new List<Cita>();

        // Constructor sin parámetros
        public Maquillista()
        {
        }

        // Constructor con parámetros
        public Maquillista(string nombre, string apellido,
                           string telefono, string? email,
                           string? especialidad)
            : base(nombre, apellido, telefono, email)
        {
            Especialidad = especialidad;
        }

        // Implementación del método abstracto
        public override string ObtenerTipoPersona()
        {
            return "Maquillista";
        }
    }
}
