
var builder = WebApplication.CreateBuilder(args);

// Configuración de MVC
builder.Services.AddControllersWithViews();

// Conexión con la API de Beauty Studio
builder.Services.AddHttpClient("BeautyAPI", client =>
{
    client.BaseAddress = new Uri("https://localhost:7200/");
});

var app = builder.Build();

// Configuración del entorno
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    app.UseHsts();
}

app.UseHttpsRedirection();
app.UseStaticFiles();

app.UseRouting();

app.UseAuthorization();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");

app.Run();
