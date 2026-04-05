import { test, expect } from '@playwright/test';

test.describe('Game Filtering', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Wait for the games grid or empty state to ensure games have loaded
    await expect(page.getByTestId('game-filters')).toBeVisible();
  });

  test('should display filter controls with accessible labels', async ({ page }) => {
    await test.step('Verify category filter is visible and labelled', async () => {
      const categoryFilter = page.getByTestId('category-filter');
      await expect(categoryFilter).toBeVisible();
      await expect(page.getByLabel('Filter by category')).toBeVisible();
    });

    await test.step('Verify publisher filter is visible and labelled', async () => {
      const publisherFilter = page.getByTestId('publisher-filter');
      await expect(publisherFilter).toBeVisible();
      await expect(page.getByLabel('Filter by publisher')).toBeVisible();
    });

    await test.step('Verify clear filters button is not visible with no active filters', async () => {
      await expect(page.getByTestId('clear-filters-button')).not.toBeVisible();
    });
  });

  test('should filter games by category', async ({ page }) => {
    let initialCount: number;
    let selectedOptionText: string | null;

    await test.step('Record initial game count', async () => {
      await expect(page.getByTestId('games-grid')).toBeVisible();
      initialCount = await page.getByTestId('game-card').count();
      expect(initialCount).toBeGreaterThan(0);
    });

    await test.step('Select a category from the dropdown', async () => {
      const categoryFilter = page.getByTestId('category-filter');
      const options = categoryFilter.locator('option:not([value=""])');
      const firstOption = options.first();
      selectedOptionText = await firstOption.textContent();
      const firstOptionValue = await firstOption.getAttribute('value');
      await categoryFilter.selectOption({ value: firstOptionValue! });
    });

    await test.step('Verify games grid updates and URL reflects filter', async () => {
      await expect(page.getByTestId('games-grid')).toBeVisible();
      await expect(page).toHaveURL(/category_id=/);
    });

    await test.step('Verify clear filters button appears', async () => {
      await expect(page.getByTestId('clear-filters-button')).toBeVisible();
    });
  });

  test('should filter games by publisher', async ({ page }) => {
    await test.step('Ensure games are loaded', async () => {
      await expect(page.getByTestId('games-grid')).toBeVisible();
    });

    await test.step('Select a publisher from the dropdown', async () => {
      const publisherFilter = page.getByTestId('publisher-filter');
      const firstOption = publisherFilter.locator('option:not([value=""])').first();
      const firstOptionValue = await firstOption.getAttribute('value');
      await publisherFilter.selectOption({ value: firstOptionValue! });
    });

    await test.step('Verify URL reflects publisher filter', async () => {
      await expect(page).toHaveURL(/publisher_id=/);
    });

    await test.step('Verify clear filters button appears', async () => {
      await expect(page.getByTestId('clear-filters-button')).toBeVisible();
    });
  });

  test('should apply category and publisher filters in combination', async ({ page }) => {
    await test.step('Ensure games are loaded', async () => {
      await expect(page.getByTestId('games-grid')).toBeVisible();
    });

    await test.step('Select a category', async () => {
      const categoryFilter = page.getByTestId('category-filter');
      const firstOption = categoryFilter.locator('option:not([value=""])').first();
      await categoryFilter.selectOption({ value: (await firstOption.getAttribute('value'))! });
    });

    await test.step('Select a publisher', async () => {
      const publisherFilter = page.getByTestId('publisher-filter');
      const firstOption = publisherFilter.locator('option:not([value=""])').first();
      await publisherFilter.selectOption({ value: (await firstOption.getAttribute('value'))! });
    });

    await test.step('Verify URL contains both filter parameters', async () => {
      await expect(page).toHaveURL(/category_id=/);
      await expect(page).toHaveURL(/publisher_id=/);
    });
  });

  test('should clear all filters when clear button is clicked', async ({ page }) => {
    await test.step('Ensure games are loaded', async () => {
      await expect(page.getByTestId('games-grid')).toBeVisible();
    });

    await test.step('Apply a category filter', async () => {
      const categoryFilter = page.getByTestId('category-filter');
      const firstOption = categoryFilter.locator('option:not([value=""])').first();
      await categoryFilter.selectOption({ value: (await firstOption.getAttribute('value'))! });
      await expect(page.getByTestId('clear-filters-button')).toBeVisible();
    });

    await test.step('Click clear filters and verify filters are reset', async () => {
      await page.getByTestId('clear-filters-button').click();
      await expect(page.getByTestId('clear-filters-button')).not.toBeVisible();
    });

    await test.step('Verify URL no longer contains filter params', async () => {
      await expect(page).not.toHaveURL(/category_id=/);
      await expect(page).not.toHaveURL(/publisher_id=/);
    });

    await test.step('Verify game list is restored', async () => {
      await expect(page.getByTestId('games-grid')).toBeVisible();
    });
  });

  test('should restore filter state from URL query parameters on page load', async ({ page }) => {
    await test.step('Load page with pre-set category_id in URL', async () => {
      // First get a valid category ID by checking the dropdown options
      await page.goto('/');
      await expect(page.getByTestId('category-filter')).toBeVisible();
      const firstOption = page.getByTestId('category-filter').locator('option:not([value=""])').first();
      const categoryId = await firstOption.getAttribute('value');

      // Navigate with that filter in the URL
      await page.goto(`/?category_id=${categoryId}`);
    });

    await test.step('Verify category filter select reflects the URL parameter', async () => {
      const categoryFilter = page.getByTestId('category-filter');
      await expect(categoryFilter).not.toHaveValue('');
    });

    await test.step('Verify clear filters button is shown', async () => {
      await expect(page.getByTestId('clear-filters-button')).toBeVisible();
    });
  });
});
