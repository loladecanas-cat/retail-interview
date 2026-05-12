using Microsoft.Playwright;
using Microsoft.Playwright.NUnit;
using NUnit.Framework;
using RetailTests.Pages;

namespace RetailTests.Helpers;

/// <summary>
/// Base class for all UI tests.
/// - Spins up a Playwright browser/page per test
/// - Resets API state before each test
/// - Provides pre-built page objects and API helper
/// - Injects a logged-in user into localStorage so tests don't go through the UI login
///
/// INTERVIEW TALKING POINT:
///   This is the "test fixture" pattern — every test gets a clean slate,
///   a real browser, and a pre-authenticated user. No shared state between tests.
/// </summary>
[TestFixture]
public abstract class TestBase : PageTest
{
    // Sets the base URL for all relative navigations (e.g. GoTo("/cart"))
    // Equivalent to `baseURL` in playwright.config.ts
    public override BrowserNewContextOptions ContextOptions() => new()
    {
        BaseURL = "http://localhost:3000",
    };

    protected ApiHelper Api = null!;
    protected UserResponse CurrentUser = null!;

    // Page objects — created fresh per test
    protected HomePage         Home         = null!;
    protected ProductPage      Product      = null!;
    protected CartPage         Cart         = null!;
    protected CheckoutPage     Checkout     = null!;
    protected OrderConfirmPage OrderConfirm = null!;

    [SetUp]
    public async Task SetUpTest()
    {
        Api = new ApiHelper();

        // Wipe all server-side state
        await Api.Reset();

        // Create a unique user for this test
        var email = $"test-{Guid.NewGuid():N}@retail.test";
        CurrentUser = await Api.CreateUser(email);

        // Inject user into browser localStorage so we bypass the UI login
        // Same pattern as TypeScript fixtures: loginAs() → localStorage.setItem('rt_user', ...)
        await Page.GotoAsync("http://localhost:3000/");
        await Page.EvaluateAsync(
            "u => localStorage.setItem('rt_user', JSON.stringify(u))",
            new { id = CurrentUser.Id, email = CurrentUser.Email }
        );

        // Instantiate page objects pointing at the same browser page
        Home         = new HomePage(Page);
        Product      = new ProductPage(Page);
        Cart         = new CartPage(Page);
        Checkout     = new CheckoutPage(Page);
        OrderConfirm = new OrderConfirmPage(Page);
    }

    /// <summary>
    /// Seeds the cart via API (no UI) and navigates to the checkout page.
    /// Useful as a shared setup step in checkout tests.
    /// </summary>
    protected async Task SeedCartAndGoToCheckout(string productId = "p1", int qty = 1)
    {
        await Api.AddToCart(CurrentUser.Id, productId, qty);
        await Checkout.GoTo();
    }
}
