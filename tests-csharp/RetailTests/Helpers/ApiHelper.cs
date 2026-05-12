using System.Net.Http.Json;
using System.Text.Json;

namespace RetailTests.Helpers;

/// <summary>
/// Direct HTTP calls to the backend API — used to seed state without going through the UI.
/// This is the C# equivalent of the TypeScript fixture helpers (loginAs, addToCart, etc.)
/// </summary>
public class ApiHelper
{
    private const string BaseUrl = "http://localhost:3001/api";
    private readonly HttpClient _http = new();

    // ── Users ─────────────────────────────────────────────────────────────────

    public async Task<UserResponse> CreateUser(string email)
    {
        var res = await _http.PostAsJsonAsync($"{BaseUrl}/users", new { email });
        res.EnsureSuccessStatusCode();
        return (await res.Content.ReadFromJsonAsync<UserResponse>())!;
    }

    // ── Cart ──────────────────────────────────────────────────────────────────

    public async Task AddToCart(string userId, string productId, int qty = 1)
    {
        var res = await _http.PostAsJsonAsync(
            $"{BaseUrl}/cart/items?user_id={userId}",
            new { product_id = productId, qty });
        res.EnsureSuccessStatusCode();
    }

    // ── Orders ────────────────────────────────────────────────────────────────

    public async Task<OrderResponse> PlaceOrder(string userId)
    {
        var res = await _http.PostAsJsonAsync($"{BaseUrl}/orders", new
        {
            user_id = userId,
            payment = new
            {
                card_name   = "Test User",
                card_number = "4111111111116767",
                card_expiry = "12/28",
                card_cvv    = "123"
            }
        });
        res.EnsureSuccessStatusCode();
        return (await res.Content.ReadFromJsonAsync<OrderResponse>())!;
    }

    public async Task<OrderResponse> AdvanceOrderStatus(string orderId)
    {
        var res = await _http.PostAsync($"{BaseUrl}/orders/{orderId}/advance", null);
        res.EnsureSuccessStatusCode();
        return (await res.Content.ReadFromJsonAsync<OrderResponse>())!;
    }

    public async Task<ProductResponse> GetProduct(string productId)
    {
        var res = await _http.GetAsync($"{BaseUrl}/products/{productId}");
        res.EnsureSuccessStatusCode();
        return (await res.Content.ReadFromJsonAsync<ProductResponse>())!;
    }

    // ── State ─────────────────────────────────────────────────────────────────

    /// <summary>
    /// Wipes all in-memory state. Call this in [SetUp] or [OneTimeSetUp].
    /// In an enterprise system this would be a DB transaction rollback or test schema reset.
    /// </summary>
    public async Task Reset()
    {
        var res = await _http.PostAsync($"{BaseUrl}/reset", null);
        res.EnsureSuccessStatusCode();
    }
}

// ── Response models ───────────────────────────────────────────────────────────
// Minimal DTOs — just the fields tests actually assert on.

public record UserResponse(string Id, string Email);

public record OrderResponse(string Id, string Status, decimal Total);

public record ProductResponse(string Id, string Name, int Stock, decimal Price);
