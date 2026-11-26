import { test } from '@playwright/test';

// Add a test.fail() only after a defect is reproduced and its expected behaviour is documented.
// Do not invent a defect or leave this test marked as an expected failure without evidence.
test('placeholder: add regression for a confirmed exploratory defect', async () => {
  test.skip(true, 'No reproducible exploratory defect has been confirmed yet.');
});
