
import {
  test as base,
  expect,
  type APIRequestContext
} from '@playwright/test';

type TestFixtures = {
  apiRequest: APIRequestContext;
};

export const test = base.extend<TestFixtures>({
  apiRequest: async ({ playwright }, use) => {
    const context = await playwright.request.newContext({
      baseURL: 'https://restful-booker.herokuapp.com',
      extraHTTPHeaders: {
        Accept: 'application/json'
      }
    });

    await use(context);

    await context.dispose();
  }
});

export { expect };
