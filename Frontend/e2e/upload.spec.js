import { test, expect } from '@playwright/test';

test.describe('Dashboard and Upload Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Automatically login before each test by mocking the API and local storage
    await page.route('**/auth/login', async route => {
      const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
      const payload = btoa(JSON.stringify({ 
        id: "fake_id", 
        username: "testuser", 
        exp: Math.floor(Date.now() / 1000) + 3600 
      }));
      const signature = "fake_signature";
      
      const json = {
        token: `${header}.${payload}.${signature}`,
        user: { id: 'fake_id', username: 'testuser', email: 'test@example.com' }
      };
      await route.fulfill({ json });
    });

    // Mock the images list API
    await page.route('**/api/images*', async route => {
      const json = {
        images: [],
        page: 1,
        pages: 1,
        total: 0
      };
      await route.fulfill({ json });
    });

    await page.goto('/login');
    await page.getByLabel('Email').fill('test@example.com');
    await page.locator('input[type="password"]').fill('password123');
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page).toHaveURL(/.*dashboard/);
  });

  test('should display the dashboard and allow file selection', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Upload an image' })).toBeVisible();
    await expect(page.getByText('No images yet. Upload one to get started.')).toBeVisible();

    // Mock the upload API
    await page.route('**/api/upload', async route => {
      const json = {
        message: 'Upload successful',
        image: { id: 'img1', imageUrl: 'fake-url.jpg' }
      };
      await route.fulfill({ json });
    });

    // We can't actually upload a file to the mock without a file, 
    // but we can set the file input and verify the button state.
    const fileInput = page.locator('input[type="file"]');
    
    // Create a dummy file buffer
    const buffer = Buffer.from('fake image content');
    
    // Set the input files
    await fileInput.setInputFiles({
      name: 'test-image.jpg',
      mimeType: 'image/jpeg',
      buffer
    });

    // Verify the upload button is enabled
    const uploadButton = page.getByRole('button', { name: 'Upload Image' });
    await expect(uploadButton).toBeEnabled();

    // Wait for the mock to resolve and the images query to refetch
    await page.route('**/api/images*', async route => {
      const json = {
        images: [{ id: 'img1', imageUrl: 'https://via.placeholder.com/150' }],
        page: 1,
        pages: 1,
        total: 1
      };
      await route.fulfill({ json });
    });

    // Click upload and wait for the refetch
    const responsePromise = page.waitForResponse('**/api/images*');
    await uploadButton.click();
    await responsePromise;

    // After upload, the query invalidates and refetches, and we should see "Secure document"
    await expect(page.getByRole('button', { name: 'Secure document' })).toBeVisible();
  });
});
