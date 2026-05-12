using Microsoft.Playwright;

namespace RetailTests.Pages;

/// <summary>
/// Every page object inherits from here.
/// Holds the page reference and common navigation helpers.
/// </summary>
public abstract class BasePage
{
    protected readonly IPage Page;

    protected BasePage(IPage page)
    {
        Page = page;
    }

    public async Task WaitForNetworkIdle() =>
        await Page.WaitForLoadStateAsync(LoadState.NetworkIdle);
}
