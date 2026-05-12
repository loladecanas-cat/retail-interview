using Microsoft.Playwright;

namespace RetailTests.Pages;

/// <summary>
/// Page Object for the order confirmation page — /orders/{id}
/// </summary>
public class OrderConfirmPage : BasePage
{
    private ILocator OrderId         => Page.GetByTestId("order-id");
    private ILocator OrderStatus     => Page.GetByTestId("order-status");
    private ILocator OrderSummary    => Page.GetByTestId("order-summary");
    private ILocator ContinueBtn     => Page.GetByTestId("btn-continue-shopping");
    private ILocator MyOrdersBtn     => Page.GetByTestId("btn-my-orders");

    public OrderConfirmPage(IPage page) : base(page) { }

    public async Task<string> GetOrderId()     => await OrderId.InnerTextAsync();
    public async Task<string> GetOrderStatus() => await OrderStatus.InnerTextAsync();
    public async Task<string> GetSummary()     => await OrderSummary.InnerTextAsync();

    public async Task ContinueShopping() => await ContinueBtn.ClickAsync();
    public async Task GoToMyOrders()     => await MyOrdersBtn.ClickAsync();

    /// <summary>
    /// Extracts the ORD-xxxx reference from the current URL or the page element.
    /// </summary>
    public async Task<string> GetOrderReference()
    {
        var text = await GetOrderId();
        // text is like "ORD-0001"
        return text.Trim();
    }
}
