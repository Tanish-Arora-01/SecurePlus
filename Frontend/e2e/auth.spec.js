import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test('should allow a user to register and login', async ({ page }) => {
    // Mock the register API
    await page.route('**/auth/register', async route => {
      const json = { success: true, message: 'User registered successfully' };
      await route.fulfill({ json });
    });

    // Mock the login API
    await page.route('**/auth/login', async route => {
      // Create a fake JWT token payload that expires in 1 hour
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

    // Navigate to home page
    await page.goto('/');
    await expect(page.getByText('Polaris')).toBeVisible();

    // Go to register page
    await page.getByRole('link', { name: 'Register' }).click();
    await expect(page.locator('h2')).toHaveText('Register for Polaris');

    // Fill registration form
    await page.getByLabel('Username').fill('testuser');
    await page.getByLabel('Email').fill('test@example.com');
    await page.locator('input[type="password"]').fill('password123');
    
    // Playwright handles the form submission
    await page.getByRole('button', { name: 'Register' }).click();

    // Since we mocked the success, we should be redirected to Login or able to go to Login
    // (Assuming the app redirects to login or shows success message)
    // We will just navigate to Login manually to be safe if redirect isn't instant
    await page.goto('/login');
    await expect(page.locator('h2')).toHaveText('Login to Polaris');

    // Fill login form
    await page.getByLabel('Email').fill('test@example.com');
    await page.locator('input[type="password"]').fill('password123');
    
    // Submit login
    await page.getByRole('button', { name: 'Login' }).click();

    // Wait for the redirect to Dashboard and verify Dashboard elements
    await expect(page).toHaveURL(/.*dashboard/);
    await expect(page.getByRole('heading', { name: 'Upload an image' })).toBeVisible();
    await expect(page.getByText('testuser')).toBeVisible();
  });
});
