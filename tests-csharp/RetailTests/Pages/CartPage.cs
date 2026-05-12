using Microsoft.Playwright;

namespace RetailTests.Pages;

/// <summary>
/// Page Object for the cart — /cart
/// </summary>
public class CartPage : BasePage
{
    private ILocator EmptyState   => Page.GetByTestId("cart-empty");
    private ILocator CartTotal    => Page.GetByTestId("cart-total");
    private ILocator CheckoutBtn  => Page.GetByTestId("btn-checkout");

    public CartPage(IPage page) : base(page) { }

    public async Task GoTo() => await Page.GotoAsync("/cart");

    public async Task RemoveItem(string productId) =>
        await Page.GetByTestId($"btn-remove-{productId}").ClickAsync();

    public async Task SetItemQty(string productId, int qty)
    {
        var input = Page.GetByTestId($"qty-{productId}");
        await input.FillAsync(qty.ToString());
        await input.PressAsync("Tab"); // trigger update
        await Page.WaitForTimeoutAsync(300);
    }

    public async Task ProceedToCheckout() => await CheckoutBtn.ClickAsync();

    // ── Queries ───────────────────────────────────────────────────────────────

    public ILocator CartItem(string productId) =>
        Page.GetByTestId($"cart-item-{productId}");

    public async Task<bool> IsEmpty()    => await EmptyState.IsVisibleAsync();
    public async Task<string> GetTotal() => await CartTotal.InnerTextAsync();

    public async Task<int> GetItemCount() =>
        await Page.Locator("[data-testid^='cart-item-']").CountAsync();
}
