public sealed class CartService
{
    private readonly IReadOnlyDictionary<int, Product> _products;
    private readonly object _lock = new();
    private readonly List<CartLine> _lines = [];
    private string? _promoCode;

    private static readonly Dictionary<string, decimal> PromoDiscountPercent =
        new(StringComparer.OrdinalIgnoreCase)
        {
            ["SlotTech10"] = 10m,
            ["SlotTech50"] = 50m,
        };

    public CartService(IEnumerable<Product> products)
    {
        _products = products.ToDictionary(p => p.Id);
    }

    public CartResponse GetCart()
    {
        lock (_lock)
        {
            return BuildResponse();
        }
    }

    public CartResponse AddItem(int productId, int quantity)
    {
        if (quantity < 1)
            throw new ArgumentOutOfRangeException(nameof(quantity));
        if (!_products.ContainsKey(productId))
            throw new KeyNotFoundException();

        lock (_lock)
        {
            var line = _lines.FirstOrDefault(l => l.ProductId == productId);
            if (line is null)
                _lines.Add(new CartLine { ProductId = productId, Quantity = quantity });
            else
                line.Quantity += quantity;
            return BuildResponse();
        }
    }

    public CartResponse RemoveOneItem(int productId)
    {
        lock (_lock)
        {
            var line = _lines.FirstOrDefault(l => l.ProductId == productId);
            if (line is null)
                return BuildResponse();
            if (line.Quantity <= 1)
                _lines.Remove(line);
            else
                line.Quantity--;
            return BuildResponse();
        }
    }

    public CartResponse Clear()
    {
        lock (_lock)
        {
            _lines.Clear();
            _promoCode = null;
            return BuildResponse();
        }
    }

    public PromoResult ApplyPromo(string code)
    {
        lock (_lock)
        {
            if (string.IsNullOrWhiteSpace(code))
                return new PromoResult(false, "Podaj kod rabatowy.", BuildResponse());

            var trimmed = code.Trim();
            if (!PromoDiscountPercent.ContainsKey(trimmed))
                return new PromoResult(false, "Nieprawidłowy kod rabatowy.", BuildResponse());

            _promoCode = trimmed;
            return new PromoResult(true, null, BuildResponse());
        }
    }

    private CartResponse BuildResponse()
    {
        var items = _lines
            .Where(l => _products.ContainsKey(l.ProductId))
            .Select(l =>
            {
                var p = _products[l.ProductId];
                return new CartItemDto(p.Id, p.Name, p.Price, l.Quantity);
            })
            .ToList();

        var subtotal = items.Sum(i => i.Price * i.Quantity);

        var discountPercent = 0m;
        if (_promoCode is not null &&
            PromoDiscountPercent.TryGetValue(_promoCode, out var pct))
            discountPercent = pct;

        var discountAmount = Math.Round(
            subtotal * discountPercent / 100m, 2, MidpointRounding.AwayFromZero);
        var total = Math.Round(subtotal - discountAmount, 2, MidpointRounding.AwayFromZero);

        return new CartResponse(items, subtotal, discountPercent, discountAmount, total, _promoCode);
    }

    private sealed class CartLine
    {
        public int ProductId { get; init; }
        public int Quantity { get; set; }
    }
}

public record CartItemDto(int Id, string Name, decimal Price, int Quantity);

public record CartResponse(
    IReadOnlyList<CartItemDto> Items,
    decimal Subtotal,
    decimal DiscountPercent,
    decimal DiscountAmount,
    decimal Total,
    string? PromoCode);

public record AddCartItemRequest(int ProductId, int Quantity = 1);

public record PromoRequest(string Code);

public record PromoResult(bool Valid, string? Message, CartResponse Cart);