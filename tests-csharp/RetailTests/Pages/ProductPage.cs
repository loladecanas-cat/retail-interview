using Microsoft.Playwright;

namespace RetailTests.Pages;

/// <summary>
/// Page Object for the product detail page — /products/{id}
/// </summary>
public class ProductPage : BasePage
{
    private ILocator ProductName    => Page.GetByTestId("product-name");
    private ILocator ProductPrice   => Page.GetByTestId("product-price");
    private ILocator ProductStock   => Page.GetByTestId("product-stock");
    private ILocator ProductCategory => Page.GetByTestId("product-category");
    private ILocator QtyInput       => Page.GetByTestId("qty-input");
    private ILocator AddToCartBtn   => Page.GetByTestId("btn-add-to-cart");
    private ILocator OutOfStockMsg  => Page.GetByTestId("out-of-stock");
    private ILocator AddSuccess     => Page.GetByTestId("add-success");

    public ProductPage(IPage page) : base(page) { }

    public async Task GoTo(string productId) =>
        await Page.GotoAsync($"/products/{productId}");

    public async Task SetQuantity(int qty)
    {
        await QtyInput.FillAsync(qty.ToString());
    }

    public async Task AddToCart() => await AddToCartBtn.ClickAsync();

    public async Task<string> GetName()     => await ProductName.InnerTextAsync();
    public async Task<string> GetPrice()    => await ProductPrice.InnerTextAsync();
    public async Task<string> GetStock()    => await ProductStock.InnerTextAsync();
    public async Task<string> GetCategory() => await ProductCategory.InnerTextAsync();

    public async Task<bool> IsOutOfStock()  => await OutOfStockMsg.IsVisibleAsync();
    public async Task<bool> IsAddToCartDisabled() =>
        await AddToCartBtn.IsDisabledAsync();

    public async Task WaitForAddSuccess() =>
        await AddSuccess.WaitForAsync(new() { State = WaitForSelectorState.Visible });
}
