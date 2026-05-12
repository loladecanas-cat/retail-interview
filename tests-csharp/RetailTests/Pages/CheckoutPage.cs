using Microsoft.Playwright;

namespace RetailTests.Pages;

/// <summary>
/// Page Object for the checkout form — /checkout
/// </summary>
public class CheckoutPage : BasePage
{
    private ILocator GuestEmail    => Page.GetByTestId("guest-email");
    private ILocator CardName      => Page.GetByTestId("card-name");
    private ILocator CardNumber    => Page.GetByTestId("card-number");
    private ILocator CardExpiry    => Page.GetByTestId("card-expiry");
    private ILocator CardCvv       => Page.GetByTestId("card-cvv");
    private ILocator PlaceOrderBtn => Page.GetByTestId("btn-place-order");
    private ILocator OrderSummary  => Page.GetByTestId("order-summary");
    public  ILocator PaymentError  => Page.GetByTestId("payment-error");

    public CheckoutPage(IPage page) : base(page) { }

    public async Task GoTo() => await Page.GotoAsync("/checkout");

    /// <summary>
    /// Fills the full payment form and submits.
    /// Uses the magic card ending in 6767 for a successful payment.
    /// </summary>
    public async Task FillPayment(
        string cardName   = "Jane Smith",
        string cardNumber = "4111 1111 1111 6767",
        string expiry     = "12/28",
        string cvv        = "123")
    {
        await CardName.FillAsync(cardName);
        await CardNumber.FillAsync(cardNumber);
        await CardExpiry.FillAsync(expiry);
        await CardCvv.FillAsync(cvv);
    }

    public async Task PlaceOrder() => await PlaceOrderBtn.ClickAsync();

    public async Task<string> GetGuestEmail() =>
        await GuestEmail.InputValueAsync();

    public async Task<string> GetOrderSummaryText() =>
        await OrderSummary.InnerTextAsync();

    public async Task<string> GetPaymentError() =>
        await PaymentError.InnerTextAsync();

    public async Task<bool> HasPaymentError() =>
        await PaymentError.IsVisibleAsync();
}
