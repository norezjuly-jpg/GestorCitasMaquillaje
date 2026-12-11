
using System;

namespace GestorCitasMaquillaje.Domain.Core;

public abstract class BaseEntity
{
    public int Id { get; set; }

    public DateTime FechaCreacion { get; set; }

    public bool Activo { get; set; }

    // Constructor de la clase base
    protected BaseEntity()
    {
        FechaCreacion = DateTime.UtcNow;
        Activo = true;
    }
}
