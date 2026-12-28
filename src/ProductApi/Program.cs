var builder = WebApplication.CreateBuilder(args);

var version = Environment.GetEnvironmentVariable("APP_VERSION") ?? "1.0.0";

var products = new List<Product>
{
    new(1, "Laptop", 999.99m),
    new(2, "Mysz", 29.99m),
    new(3, "Klawiatura mechaniczna", 199.99m),
    new(4, "Monitor 27\"", 899.99m),
    new(5, "Słuchawki", 149.99m)
};

builder.Services.AddSingleton<IEnumerable<Product>>(products);
builder.Services.AddSingleton<CartService>();

var app = builder.Build();

app.Use(async (context, next) =>
{
    var logger = context.RequestServices.GetRequiredService<ILogger<Program>>();
    logger.LogInformation("{Method} {Path}", context.Request.Method, context.Request.Path);
    await next();
});

app.MapGet("/", () => Results.Ok(new { message = "Product API", version }));
app.MapGet("/health", () => Results.Ok(new { status = "healthy", version }));
app.MapGet("/api/products", () => products);

app.MapGet("/api/cart", (CartService cart) => cart.GetCart());

app.MapPost("/api/cart/items", (AddCartItemRequest body, CartService cart) =>
{
    try
    {
        return Results.Ok(cart.AddItem(body.ProductId, body.Quantity));
    }
    catch (KeyNotFoundException)
    {
        return Results.NotFound();
    }
});

app.MapDelete("/api/cart/items/{productId:int}", (int productId, CartService cart) =>
    Results.Ok(cart.RemoveOneItem(productId)));

app.MapDelete("/api/cart", (CartService cart) => Results.Ok(cart.Clear()));

app.MapPost("/api/cart/promo", (PromoRequest body, CartService cart) =>
    Results.Ok(cart.ApplyPromo(body.Code)));

app.Run();

public record Product(int Id, string Name, decimal Price);

public partial class Program { }