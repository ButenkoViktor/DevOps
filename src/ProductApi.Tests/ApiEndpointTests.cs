using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Mvc.Testing;

namespace ProductApi.Tests;

public class ApiEndpointTests
{
    [Fact]
    public async Task Root_zwraca_200()
    {
        await using var app = new WebApplicationFactory<Program>();
        var client = app.CreateClient();

        var response = await client.GetAsync("/");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task Products_zwraca_co_najmniej_5_produktow()
    {
        await using var app = new WebApplicationFactory<Program>();
        var client = app.CreateClient();

        var products = await client.GetFromJsonAsync<List<Product>>("/api/products");

        Assert.NotNull(products);
        Assert.True(products.Count >= 5);
    }
}

public record Product(int Id, string Name, decimal Price);