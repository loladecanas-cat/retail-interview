using Microsoft.Playwright;

namespace RetailTests.Pages;

/// <summary>
/// Page Object for the product catalog — http://localhost:3000/
/// Encapsulates all locators and actions on this page.
/// </summary>
public class HomePage : BasePage
{
    // ── Locators ──────────────────────────────────────────────────────────────
    private ILocator EmailInput      => Page.GetByTestId("email-input");
    private ILocator LoginButton     => Page.GetByTestId("btn-login");
    private ILocator SearchInput     => Page.GetByTestId("search-input");
    private ILocator UserEmail       => Page.GetByTestId("user-email");

    // Category filters
    private ILocator FilterAll        => Page.GetByTestId("filter-all");
    private ILocator FilterElectronics => Page.GetByTestId("filter-electronics");
    private ILocator FilterClothing    => Page.GetByTestId("filter-clothing");
    private ILocator FilterHome        => Page.GetByTestId("filter-home");
    private ILocator FilterSports      => Page.GetByTestId("filter-sports");

    public HomePage(IPage page) : base(page) { }

    // ── Actions ───────────────────────────────────────────────────────────────

    public async Task GoTo() => await Page.GotoAsync("/");

    public async Task Login(string email)
    {
        await EmailInput.FillAsync(email);
        await LoginButton.ClickAsync();
        await Page.WaitForSelectorAsync("[data-testid='user-email']");
    }

    public async Task Search(string query)
    {
        await SearchInput.FillAsync(query);
        // Input triggers live search — wait for results to settle
        await Page.WaitForTimeoutAsync(300);
    }

    public async Task FilterByCategory(string category)
    {
        var filter = category.ToLower() switch
        {
            "electronics"   => FilterElectronics,
            "clothing"      => FilterClothing,
            "home & garden" => FilterHome,
            "sports"        => FilterSports,
            _               => FilterAll,
        };
        await filter.ClickAsync();
        await Page.WaitForTimeoutAsync(200);
    }

    public async Task ViewProduct(string productId) =>
        await Page.GetByTestId($"btn-view-{productId}").ClickAsync();

    // ── Queries ───────────────────────────────────────────────────────────────

    public ILocator ProductCards =>
        Page.Locator("[data-testid^='product-card-']");

    public ILocator ProductCard(string productId) =>
        Page.GetByTestId($"product-card-{productId}");

    public async Task<string> GetLoggedInEmail() =>
        await UserEmail.InnerTextAsync();

    public async Task<int> GetProductCount() =>
        await ProductCards.CountAsync();
}
