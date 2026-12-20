import { test, expect } from '@playwright/test';

/**
 * North-star scenario (the "Twist"):
 * Fresh first-year student -> earns verified skill badge from 10-min micro-challenge ->
 * finds "First ₹500" beginner gig -> applies -> gets shortlisted -> hired ->
 * submits work -> employer approves & pays -> sees "₹500" PAID receipt!
 */
test('north-star flow: badge -> First ₹500 gig -> apply -> submit -> PAID ₹500', async ({ page }) => {
  await page.goto('http://localhost:3000/');

  // 1. Earn verified skill badge
  await page.getByRole('link', { name: /Skill Challenge/i }).click();
  await expect(page.getByText('10-Minute Skill Micro-Challenges')).toBeVisible();
  await page.getByText('POV: Your 11 PM assignment just met its match ☕').click();
  await page.getByRole('button', { name: /Check & Earn Badge/i }).first().click();
  await expect(page.getByText(/PASSED! Verified PROVEN badge/i)).toBeVisible();

  // 2. Discover First ₹500 BrewCraft Café gig
  await page.getByRole('link', { name: /First ₹500 Rail/i }).click();
  await page.getByRole('link', { name: /Write 3 Instagram Captions for BrewCraft Café/i }).first().click();

  // 3. Apply
  await page.getByRole('button', { name: /Submit Quick Application/i }).click();
  await expect(page).toHaveURL(/\/my-gigs/);

  // 4. Shortlist -> Hire -> Submit Work -> Approve & Pay
  await page.getByRole('button', { name: /Simulate: Shortlist/i }).click();
  await page.getByRole('button', { name: /Simulate: Hire/i }).click();
  await page.getByRole('button', { name: /Submit Work for Review/i }).click();
  await page.getByRole('button', { name: /Simulate: Employer Approve & Pay/i }).click();

  // 5. Verify PAID receipt
  await expect(page.getByRole('link', { name: /View Receipt/i })).toBeVisible({ timeout: 5000 });
  await page.getByRole('link', { name: /View Receipt/i }).click();
  await expect(page.getByText(/You earned your first ₹500!/i)).toBeVisible();
  await expect(page.getByText('PAID')).toBeVisible();
});
