var builder = WebApplication.CreateBuilder(args);
var app = builder.Build();

var version = Environment.GetEnvironmentVariable("APP_VERSION") ?? "1.0.0";

var products = new List<Product>
{
    new(1, "Laptop", 999.99m),
    new(2, "Mysz", 29.99m),
    new(3, "Klawiatura mechaniczna", 199.99m),
    new(4, "Monitor 27\"", 899.99m),
    new(5, "Słuchawki", 149.99m)
};

app.MapGet("/", () => Results.Ok(new { message = "Product API", version }));
app.MapGet("/health", () => Results.Ok(new { status = "healthy", version }));
app.MapGet("/api/products", () => products);

app.Use(async (context, next) =>
{
    var logger = context.RequestServices.GetRequiredService<ILogger<Program>>();
    logger.LogInformation("{Method} {Path}", context.Request.Method, context.Request.Path);
    await next();
});

app.Run();

public record Product(int Id, string Name, decimal Price);

public partial class Program { }