using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Mvc.Testing;

namespace ProductApi.Tests;

public class CartEndpointTests
{
    [Fact]
    public async Task Koszyk_na_start_jest_pusty()
    {
        await using var app = new WebApplicationFactory<Program>();
        var client = app.CreateClient();

        var cart = await client.GetFromJsonAsync<CartResponse>("/api/cart");

        Assert.NotNull(cart);
        Assert.Empty(cart.Items);
        Assert.Equal(0m, cart.Subtotal);
        Assert.Equal(0m, cart.Total);
    }

    [Fact]
    public async Task Koszyk_dodanie_i_usuniecie()
    {
        await using var app = new WebApplicationFactory<Program>();
        var client = app.CreateClient();

        var add = await client.PostAsJsonAsync("/api/cart/items", new { productId = 1, quantity = 1 });
        Assert.Equal(HttpStatusCode.OK, add.StatusCode);

        var cart = await add.Content.ReadFromJsonAsync<CartResponse>();
        Assert.NotNull(cart);
        Assert.Single(cart.Items);
        Assert.Equal(1, cart.Items[0].Quantity);

        await client.DeleteAsync("/api/cart/items/1");
        cart = await client.GetFromJsonAsync<CartResponse>("/api/cart");
        Assert.NotNull(cart);
        Assert.Empty(cart.Items);
    }

    [Fact]
    public async Task Promo_slottech10_daje_rabat()
    {
        await using var app = new WebApplicationFactory<Program>();
        var client = app.CreateClient();

        await client.PostAsJsonAsync("/api/cart/items", new { productId = 2, quantity = 1 });

        var promo = await client.PostAsJsonAsync("/api/cart/promo", new { code = "SlotTech10" });
        var body = await promo.Content.ReadFromJsonAsync<PromoResult>();

        Assert.NotNull(body);
        Assert.True(body.Valid);
        Assert.Equal(10m, body.Cart.DiscountPercent);
        Assert.Equal(3.00m, body.Cart.DiscountAmount);
        Assert.Equal(26.99m, body.Cart.Total);
    }

    [Fact]
    public async Task Promo_slottech50_daje_rabat()
    {
        await using var app = new WebApplicationFactory<Program>();
        var client = app.CreateClient();

        await client.PostAsJsonAsync("/api/cart/items", new { productId = 2, quantity = 1 });

        var promo = await client.PostAsJsonAsync("/api/cart/promo", new { code = "SlotTech50" });
        var body = await promo.Content.ReadFromJsonAsync<PromoResult>();

        Assert.NotNull(body);
        Assert.True(body.Valid);
        Assert.Equal(50m, body.Cart.DiscountPercent);
        Assert.Equal(15.00m, body.Cart.DiscountAmount);
        Assert.Equal(14.99m, body.Cart.Total);
    }
}