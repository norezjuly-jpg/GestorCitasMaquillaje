
using GestorCitasMaquillaje.Application.Contract;
using GestorCitasMaquillaje.Application.Service;
using GestorCitasMaquillaje.Infrastructure.Context;
using GestorCitasMaquillaje.Infrastructure.Interfaces;
using GestorCitasMaquillaje.Infrastructure.Repositories;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Configuración de controladores y Swagger
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Configuración de CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("BeautyStudio", policy =>
    {
        policy.WithOrigins(
            "https://localhost:7176",
            "https://localhost:7053"
        )
        .AllowAnyHeader()
        .AllowAnyMethod();
    });
});

// Conexión a la base de datos
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Repositorios (Infrastructure)
builder.Services.AddScoped<IClienteRepository, ClienteRepository>();
builder.Services.AddScoped<IMaquillistaRepository, MaquillistaRepository>();
builder.Services.AddScoped<IServicioRepository, ServicioRepository>();
builder.Services.AddScoped<ICitaRepository, CitaRepository>();

// Servicios (Application)
builder.Services.AddScoped<IClienteService, ClienteService>();
builder.Services.AddScoped<IMaquillistaService, MaquillistaService>();
builder.Services.AddScoped<IServicioService, ServicioService>();
builder.Services.AddScoped<ICitaService, CitaService>();

var app = builder.Build();

// Configuración de Swagger
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseRouting();

// Activar CORS
app.UseCors("BeautyStudio");

app.UseAuthorization();

app.MapControllers();

app.Run();
