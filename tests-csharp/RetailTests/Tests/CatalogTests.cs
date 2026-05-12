using FluentAssertions;
using NUnit.Framework;
using RetailTests.Helpers;

namespace RetailTests.Tests;

/// <summary>
/// Tests for the product catalog — search, filter, browse.
///
/// INTERVIEW TALKING POINT:
///   These tests don't need a logged-in user for read-only catalog pages,
///   but we still reset state between tests to avoid stock levels changing
///   from other test suites running before this one.
/// </summary>
[TestFixture]
public class CatalogTests : TestBase
{
    [Test]
    [Description("All 10 products show on the home page by default")]
    public async Task ShowsAllProductsOnLoad()
    {
        await Home.GoTo();

        var count = await Home.GetProductCount();
        count.Should().Be(10);
    }

    [Test]
    [Description("Category filter — Electronics shows exactly 4 products")]
    public async Task FilterByElectronicsShowsFourProducts()
    {
        await Home.GoTo();
        await Home.FilterByCategory("Electronics");

        var count = await Home.GetProductCount();
        count.Should().Be(4);
    }

    [Test]
    [Description("Search for 'yoga' returns the Yoga Mat")]
    public async Task SearchReturnsMatchingProduct()
    {
        await Home.GoTo();
        await Home.Search("yoga");

        var count = await Home.GetProductCount();
        count.Should().Be(1);

        var card = Home.ProductCard("p9");
        await Expect(card).ToBeVisibleAsync();
    }

    [Test]
    [Description("Search with no results shows an empty state")]
    public async Task SearchWithNoResultsShowsEmptyState()
    {
        await Home.GoTo();
        await Home.Search("zzznomatch");

        var count = await Home.GetProductCount();
        count.Should().Be(0);
    }

    [Test]
    [Description("Clicking View navigates to the product detail page")]
    public async Task ViewButtonNavigatesToProductPage()
    {
        await Home.GoTo();
        await Home.ViewProduct("p1");

        Page.Url.Should().Contain("/products/p1");
        var name = await Product.GetName();
        name.Should().Contain("Wireless Headphones");
    }
}
