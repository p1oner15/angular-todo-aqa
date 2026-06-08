import { test, expect } from '@playwright/test';
import { TodoPage } from './pages/TodoPage';

const API_URL = 'https://jsonplaceholder.typicode.com/todos';

test.describe('Todo App — API edge cases', () => {

  // TC-10: Данные не сохраняются после reload
  test('TC-10: созданная задача исчезает после перезагрузки страницы', async ({ page }) => {
    const todo = new TodoPage(page);
    await todo.goto();

    const uniqueTitle = `Ephemeral-${Date.now()}`;
    await todo.addTodo(uniqueTitle);
    await expect(todo.getItemByTitle(uniqueTitle)).toBeVisible();

    await page.reload();
    await todo.todoItems.first().waitFor({ state: 'visible', timeout: 15_000 });

    // JSONPlaceholder не хранит данные — задача должна исчезнуть
    await expect(todo.getItemByTitle(uniqueTitle)).toHaveCount(0);
  });

  // TC-11: POST-ответ содержит сгенерированный сервером ID
  test('TC-11: сервер возвращает числовой id в ответе на POST', async ({ page }) => {
    const todo = new TodoPage(page);
    await todo.goto();

    let postResponseBody: { id?: unknown } = {};

    // Перехватываем ответ ДО того как триггерим запрос
    const responsePromise = page.waitForResponse(
      (res) => res.url().startsWith(API_URL) && res.request().method() === 'POST'
    );

    await todo.newTodoInput.fill('Check POST id');
    await todo.newTodoInput.press('Enter');

    const response = await responsePromise;
    postResponseBody = await response.json();

    expect(typeof postResponseBody.id).toBe('number');
    expect(postResponseBody.id as number).toBeGreaterThan(0);
  });

  // TC-12: Приложение работает при максимальной задержке API (2 с)
  test('TC-12: приложение не зависает при задержке API 2 с', async ({ page }) => {
    // Перехватываем все запросы к JSONPlaceholder и добавляем задержку 2 с
    await page.route(`${API_URL}**`, async (route) => {
      await new Promise((r) => setTimeout(r, 2000));
      await route.continue();
    });

    const todo = new TodoPage(page);
    // goto ждёт появления элементов — это само по себе проверяет, что UI не завис
    await todo.goto();

    await todo.addTodo('Slow network task');
    await todo.toggleComplete(0);

    expect(await todo.isCompleted(0)).toBe(true);
  });

  // TC-13: Приложение деградирует корректно при недоступном API
  test('TC-13: страница не ломается при недоступном JSONPlaceholder API', async ({ page }) => {
    const jsErrors: string[] = [];
    page.on('pageerror', (err) => jsErrors.push(err.message));

    // Блокируем все запросы к API
    await page.route(`${API_URL}**`, (route) => route.abort());

    // Не используем goto() — он ждёт visible задач, которых не будет
    await page.goto('/');
    await page.waitForTimeout(4000);

    // Страница должна быть видна, без необработанных JS-ошибок
    await expect(page.locator('body')).toBeVisible();
    expect(jsErrors).toHaveLength(0);
  });
});
