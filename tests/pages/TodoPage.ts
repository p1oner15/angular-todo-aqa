import { type Page, type Locator } from '@playwright/test';

/**
 * Селекторы основаны на реальной HTML-разметке angular-todo-app.
 * Чтобы обновить — меняй только SELECTORS, методы остаются нетронутыми.
 */
const SELECTORS = {
  newTodoInput:    'input.task-input',
  addButton:       'button.add-button',
  todoItems:       '.task-list .task-item',
  todoTitle:       '.task-title',
  todoCheckbox:    'input.task-checkbox',
  editButton:      'button.edit-button',
  deleteButton:    'button.delete-button',
  editInput:       'input.edit-input',
  saveButton:      'button.save-button',
  filterAll:       '.filters button:nth-child(1)',
  filterActive:    '.filters button:nth-child(2)',
  filterCompleted: '.filters button:nth-child(3)',
} as const;

const API_URL = 'https://jsonplaceholder.typicode.com/todos';

export class TodoPage {
  readonly page: Page;
  readonly newTodoInput: Locator;
  readonly addButton: Locator;
  readonly todoItems: Locator;
  readonly filterAll: Locator;
  readonly filterActive: Locator;
  readonly filterCompleted: Locator;

  constructor(page: Page) {
    this.page = page;
    this.newTodoInput  = page.locator(SELECTORS.newTodoInput);
    this.addButton     = page.locator(SELECTORS.addButton);
    this.todoItems     = page.locator(SELECTORS.todoItems);
    this.filterAll     = page.locator(SELECTORS.filterAll);
    this.filterActive  = page.locator(SELECTORS.filterActive);
    this.filterCompleted = page.locator(SELECTORS.filterCompleted);
  }

  async goto() {
    await this.page.goto('/');
    // Ждём первоначальной загрузки задач из API
    await this.todoItems.first().waitFor({ state: 'visible', timeout: 15_000 });
  }

  /** Добавляет задачу через поле ввода + Enter, ждёт ответа POST */
  async addTodo(title: string) {
    const responsePromise = this.page.waitForResponse(
      (res) => res.url().startsWith(API_URL) && res.request().method() === 'POST',
      { timeout: 10_000 }
    );
    await this.newTodoInput.fill(title);
    await this.newTodoInput.press('Enter');
    await responsePromise;
  }

  /** Возвращает элемент задачи по индексу */
  getItem(index: number): Locator {
    return this.todoItems.nth(index);
  }

  /** Возвращает элементы задачи, содержащие указанный текст */
  getItemByTitle(title: string): Locator {
    return this.todoItems.filter({ hasText: title });
  }

  /** Получает заголовок задачи по индексу */
  async getTitleText(index: number): Promise<string> {
    return (await this.todoItems.nth(index).locator(SELECTORS.todoTitle).textContent()) ?? '';
  }

  /** Ставит/снимает галочку выполнения, ждёт PUT */
  async toggleComplete(index: number) {
    const responsePromise = this.page.waitForResponse(
      (res) => res.url().includes('jsonplaceholder') && res.request().method() === 'PUT',
      { timeout: 10_000 }
    );
    await this.todoItems.nth(index).locator(SELECTORS.todoCheckbox).click();
    await responsePromise;
  }

  /** Удаляет задачу по индексу, ждёт DELETE */
  async deleteTodo(index: number) {
    const responsePromise = this.page.waitForResponse(
      (res) => res.url().includes('jsonplaceholder') && res.request().method() === 'DELETE',
      { timeout: 10_000 }
    );
    await this.todoItems.nth(index).locator(SELECTORS.deleteButton).click();
    await responsePromise;
  }

  /** Редактирует задачу: клик Edit → очистить → ввести → Enter */
  async editTodoWithEnter(index: number, newTitle: string) {
    const item = this.todoItems.nth(index);
    await item.locator(SELECTORS.editButton).click();
    const input = item.locator(SELECTORS.editInput);
    // Ждём появления поля ввода (Angular рендерит editMode после клика)
    await input.waitFor({ state: 'visible' });

    // responsePromise ставим ДО нажатия Enter, чтобы не пропустить ответ
    const responsePromise = this.page.waitForResponse(
      (res) => res.url().includes('jsonplaceholder') && res.request().method() === 'PUT',
      { timeout: 10_000 }
    );
    await input.clear();
    await input.fill(newTitle);
    await input.press('Enter');
    await responsePromise;
    // Ждём пока Angular скроет editInput (currentTask = null)
    await input.waitFor({ state: 'hidden', timeout: 5_000 });
  }

  /** Редактирует задачу: клик Edit → очистить → ввести → клик Save */
  async editTodoWithSaveButton(index: number, newTitle: string) {
    const item = this.todoItems.nth(index);
    await item.locator(SELECTORS.editButton).click();
    const input = item.locator(SELECTORS.editInput);
    await input.waitFor({ state: 'visible' });

    const responsePromise = this.page.waitForResponse(
      (res) => res.url().includes('jsonplaceholder') && res.request().method() === 'PUT',
      { timeout: 10_000 }
    );
    await input.clear();
    await input.fill(newTitle);
    await item.locator(SELECTORS.saveButton).click();
    await responsePromise;
    await input.waitFor({ state: 'hidden', timeout: 5_000 });
  }

  /** Проверяет, помечена ли задача выполненной (по CSS-классу) */
  async isCompleted(index: number): Promise<boolean> {
    return this.todoItems.nth(index)
      .locator(SELECTORS.todoTitle)
      .evaluate((el) => el.classList.contains('completed'));
  }
}
