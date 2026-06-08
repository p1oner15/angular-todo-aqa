import { test, expect } from '@playwright/test';
import { TodoPage } from './pages/TodoPage';

test.describe('Todo App — позитивные сценарии', () => {
  let todo: TodoPage;

  test.beforeEach(async ({ page }) => {
    todo = new TodoPage(page);
    await todo.goto();
  });

  // TC-01: Создание задачи
  test('TC-01: создать задачу и увидеть её в списке', async () => {
    const countBefore = await todo.todoItems.count();

    await todo.addTodo('Buy groceries');

    await expect(todo.todoItems).toHaveCount(countBefore + 1);
    // addTask делает unshift — новая задача первая
    await expect(todo.getItemByTitle('Buy groceries')).toBeVisible();
  });

  // TC-02: Отметить задачу выполненной
  test('TC-02: отметить задачу выполненной через чекбокс', async () => {
    await todo.addTodo('Write tests');

    // Новая задача появляется первой (unshift)
    await todo.toggleComplete(0);

    expect(await todo.isCompleted(0)).toBe(true);
  });

  // TC-03: Удаление задачи
  test('TC-03: удалить задачу кнопкой Delete', async () => {
    await todo.addTodo('Task to delete');

    const countBefore = await todo.todoItems.count();
    await todo.deleteTodo(0);

    await expect(todo.todoItems).toHaveCount(countBefore - 1);
    await expect(todo.getItemByTitle('Task to delete')).toHaveCount(0);
  });

  // TC-04: Редактирование задачи через Enter
  // Используем уже загруженную задачу (настоящий ID 1-10), а не свежесозданную (id=201),
  // потому что JSONPlaceholder некорректно возвращает тело PUT для несуществующих ресурсов.
  test('TC-04: обновить заголовок задачи через Edit → Enter', async () => {
    const originalTitle = await todo.getTitleText(0);
    const updatedTitle = `Updated-${Date.now()}`;

    await todo.editTodoWithEnter(0, updatedTitle);

    await expect(todo.getItemByTitle(updatedTitle)).toBeVisible();
    await expect(todo.getItemByTitle(originalTitle)).toHaveCount(0);
  });

  // TC-05: Фильтр Active
  test('TC-05: фильтр "Active" показывает только незавершённые задачи', async () => {
    await todo.addTodo('Active task');
    await todo.addTodo('Done task');

    // 'Done task' появляется первой (unshift), отмечаем её
    await todo.toggleComplete(0);

    await todo.filterActive.click();

    await expect(todo.getItemByTitle('Done task')).toHaveCount(0);
    await expect(todo.getItemByTitle('Active task')).toBeVisible();
  });

  // TC-06: Фильтр Completed
  test('TC-06: фильтр "Completed" показывает только завершённые задачи', async () => {
    await todo.addTodo('Not done');
    await todo.addTodo('Finished');

    // 'Finished' идёт первой, отмечаем
    await todo.toggleComplete(0);

    await todo.filterCompleted.click();

    await expect(todo.getItemByTitle('Finished')).toBeVisible();
    await expect(todo.getItemByTitle('Not done')).toHaveCount(0);
  });
});

test.describe('Todo App — негативные и граничные сценарии', () => {
  let todo: TodoPage;

  test.beforeEach(async ({ page }) => {
    todo = new TodoPage(page);
    await todo.goto();
  });

  // TC-07: Пустой ввод не создаёт задачу
  test('TC-07: пустой и whitespace-ввод не создаёт задачу', async () => {
    const countBefore = await todo.todoItems.count();

    // Пустая строка — Enter
    await todo.newTodoInput.fill('');
    await todo.newTodoInput.press('Enter');

    // Только пробелы — Enter
    await todo.newTodoInput.fill('   ');
    await todo.newTodoInput.press('Enter');

    // Ждём небольшой таймаут: если задача всё же создаётся, она появится здесь
    await todo.page.waitForTimeout(500);

    await expect(todo.todoItems).toHaveCount(countBefore);
  });

  // TC-08: Очень длинный заголовок (500 символов) — граничный случай
  test('TC-08: задача с 500-символьным заголовком создаётся без краша', async () => {
    const longTitle = 'A'.repeat(500);
    const countBefore = await todo.todoItems.count();

    await todo.addTodo(longTitle);

    // Задача создана (нет краша)
    await expect(todo.todoItems).toHaveCount(countBefore + 1);
    // Заголовок не пустой — отображается хотя бы часть текста
    const text = await todo.getTitleText(0);
    expect(text.trim().length).toBeGreaterThan(0);
  });

  // TC-09: Редактирование через кнопку Save (используем задачу с реальным ID)
  test('TC-09: обновить заголовок задачи через Edit → Save', async () => {
    const originalTitle = await todo.getTitleText(0);
    const savedTitle = `Saved-${Date.now()}`;

    await todo.editTodoWithSaveButton(0, savedTitle);

    await expect(todo.getItemByTitle(savedTitle)).toBeVisible();
    await expect(todo.getItemByTitle(originalTitle)).toHaveCount(0);
  });
});
