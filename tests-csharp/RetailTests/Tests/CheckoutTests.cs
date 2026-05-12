using FluentAssertions;
using NUnit.Framework;
using RetailTests.Helpers;

namespace RetailTests.Tests;

/// <summary>
/// Tests for the checkout flow — happy path and payment validation.
///
/// INTERVIEW TALKING POINT:
///   We seed cart state via the API (SeedCartAndGoToCheckout) rather than
///   going through the UI. This is the shift-left API-first approach:
///   checkout tests only care about checkout behaviour, not cart UI behaviour.
///   Decoupling test concerns = faster tests, clearer failures.
/// </summary>
[TestFixture]
public class CheckoutTests : TestBase
{
    [Test]
    [Description("Happy path: full checkout creates an order with ORD- reference")]
    public async Task HappyPath_CompletesOrderAndShowsReference()
    {
        await SeedCartAndGoToCheckout("p1");

        // Guest email is pre-filled from session
        var email = await Checkout.GetGuestEmail();
        email.Should().Be(CurrentUser.Email);

        // Fill payment with magic card
        await Checkout.FillPayment();
        await Checkout.PlaceOrder();

        // Redirected to confirmation page
        await Page.WaitForURLAsync(url => url.Contains("/orders/ORD-"));
        var orderId = await OrderConfirm.GetOrderReference();
        orderId.Should().StartWith("ORD-");

        var status = await OrderConfirm.GetOrderStatus();
        status.Should().BeEquivalentTo("pending");
    }

    [Test]
    [Description("Card not ending in 6767 is declined")]
    public async Task InvalidCard_ShowsDeclinedError()
    {
        await SeedCartAndGoToCheckout("p1");

        await Checkout.FillPayment(cardNumber: "4111 1111 1111 1234");
        await Checkout.PlaceOrder();

        await Expect(Checkout.PaymentError).ToBeVisibleAsync();
        var error = await Checkout.GetPaymentError();
        error.Should().Contain("Payment declined");

        // Must stay on checkout page — not navigate away
        Page.Url.Should().Contain("/checkout");
    }

    [Test]
    [Description("Missing card name shows validation error")]
    public async Task MissingCardName_ShowsError()
    {
        await SeedCartAndGoToCheckout("p1");

        await Checkout.FillPayment(cardName: "");
        await Checkout.PlaceOrder();

        await Expect(Checkout.PaymentError).ToBeVisibleAsync();
    }

    [Test]
    [Description("Short card number shows validation error")]
    public async Task ShortCardNumber_ShowsError()
    {
        await SeedCartAndGoToCheckout("p1");

        await Checkout.FillPayment(cardNumber: "4111");
        await Checkout.PlaceOrder();

        var error = await Checkout.GetPaymentError();
        error.Should().Contain("16-digit");
    }

    [Test]
    [Description("Invalid expiry format shows validation error")]
    public async Task InvalidExpiry_ShowsError()
    {
        await SeedCartAndGoToCheckout("p1");

        await Checkout.FillPayment(expiry: "13");
        await Checkout.PlaceOrder();

        var error = await Checkout.GetPaymentError();
        error.Should().Contain("MM/YY", because: "expiry must follow MM/YY format");
    }

    [Test]
    [Description("Missing CVV shows validation error")]
    public async Task MissingCvv_ShowsError()
    {
        await SeedCartAndGoToCheckout("p1");

        await Checkout.FillPayment(cvv: "");
        await Checkout.PlaceOrder();

        await Expect(Checkout.PaymentError).ToBeVisibleAsync();
    }

    [Test]
    [Description("Stock decrements by order quantity after successful checkout")]
    public async Task StockDecrements_AfterSuccessfulOrder()
    {
        // Get stock before ordering
        var before = await Api.GetProduct("p1");

        // Seed 2x units and order
        await Api.AddToCart(CurrentUser.Id, "p1", 2);
        await Checkout.GoTo();
        await Checkout.FillPayment();
        await Checkout.PlaceOrder();
        await Page.WaitForURLAsync(url => url.Contains("/orders/ORD-"));

        // Verify stock went down by 2
        var after = await Api.GetProduct("p1");
        after.Stock.Should().Be(before.Stock - 2);
    }
}
