using FluentAssertions;
using NUnit.Framework;
using RetailTests.Helpers;

namespace RetailTests.Tests;

/// <summary>
/// Tests for the async order status pipeline.
/// pending → processing → dispatched → delivered
///
/// INTERVIEW TALKING POINT:
///   This is the async/event-driven testing pattern. In production, an order
///   processing service (message queue consumer) would advance the status.
///   We expose POST /api/orders/{id}/advance as a TEST SEAM — a controlled
///   hook that lets us trigger the async transition deterministically.
///
///   In a real system with SQS/Service Bus, I'd either:
///   a) Call the queue directly from the test and poll for status via API
///   b) Use an internal advance endpoint like this one
///   c) Stub the queue consumer in integration tests
///
///   The key principle: assert on OBSERVABLE OUTCOMES, not on time.
///   Never use Thread.Sleep to wait for async operations.
/// </summary>
[TestFixture]
public class OrderStatusTests : TestBase
{
    private string _orderId = null!;

    [SetUp]
    public async Task PlaceAnOrder()
    {
        // Seed: add to cart and place order via API
        await Api.AddToCart(CurrentUser.Id, "p9", 1); // Yoga Mat
        var order = await Api.PlaceOrder(CurrentUser.Id);
        _orderId = order.Id;
    }

    [Test]
    [Description("New order starts with 'pending' status")]
    public async Task NewOrder_StartsAsPending()
    {
        await Page.GotoAsync($"/orders/{_orderId}");
        var status = await OrderConfirm.GetOrderStatus();
        status.Should().BeEquivalentTo("pending");
    }

    [Test]
    [Description("Advancing status moves order from pending to processing")]
    public async Task AdvanceOnce_MovesToProcessing()
    {
        // Trigger the async transition via the test seam
        await Api.AdvanceOrderStatus(_orderId);

        // Navigate to the order page and assert the UI reflects the new status
        await Page.GotoAsync($"/orders/{_orderId}");
        var status = await OrderConfirm.GetOrderStatus();
        status.Should().BeEquivalentTo("processing");
    }

    [Test]
    [Description("Full pipeline: pending → processing → dispatched → delivered")]
    public async Task FullPipeline_ReachesDelivered()
    {
        await Api.AdvanceOrderStatus(_orderId); // → processing
        await Api.AdvanceOrderStatus(_orderId); // → dispatched
        await Api.AdvanceOrderStatus(_orderId); // → delivered

        await Page.GotoAsync($"/orders/{_orderId}");
        var status = await OrderConfirm.GetOrderStatus();
        status.Should().BeEquivalentTo("delivered");
    }
}
