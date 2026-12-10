import ingredients from '../fixtures/ingredients.json';
import order from '../fixtures/order.json';

const [bun, filling] = ingredients.data;
const constructor = '[data-cy="constructor"]';
const dialog = '[role="dialog"]';

function addIngredient(name: string): void {
  cy.contains('li a', name).closest('li').contains('button', 'Добавить').click();
}

function openIngredient(): void {
  cy.contains('li a', filling.name).click();
  cy.get(dialog)
    .should('be.visible')
    .within(() => {
      cy.contains('h3', filling.name).should('be.visible');
      cy.contains('li', 'Калории').should('contain.text', filling.calories.toString());
    });
}

describe('Конструктор бургера', () => {
  beforeEach(() => {
    cy.intercept('**/api/**', (request) => {
      throw new Error('Неожиданный запрос к API: ' + request.url);
    });
    cy.intercept('GET', '**/api/ingredients', { fixture: 'ingredients' }).as(
      'ingredients'
    );
  });

  describe('Выбор ингредиентов', () => {
    beforeEach(() => {
      cy.visit('/');
      cy.wait('@ingredients');
    });

    it('добавляет обе половины булки и выбранную начинку', () => {
      addIngredient(bun.name);
      addIngredient(filling.name);
      cy.get(constructor).within(() => {
        cy.contains(bun.name + ' (верх)').should('be.visible');
        cy.contains(bun.name + ' (низ)').should('be.visible');
        cy.contains('li', filling.name).should('be.visible');
      });
    });

    it('показывает данные выбранной начинки и закрывает окно крестиком', () => {
      openIngredient();
      cy.get(dialog).find('button[aria-label="Закрыть"]').click();
      cy.get(dialog).should('not.exist');
      cy.location('pathname').should('eq', '/');
    });

    it('закрывает карточку ингредиента по клику на оверлей', () => {
      openIngredient();
      cy.get('[data-cy="overlay"]').click('topLeft');
      cy.get(dialog).should('not.exist');
      cy.location('pathname').should('eq', '/');
    });
  });

  describe('Оформление заказа', () => {
    afterEach(() => {
      cy.clearAllCookies();
      cy.clearAllLocalStorage();
    });

    it('отправляет состав бургера с авторизацией, показывает номер и очищает конструктор', () => {
      cy.intercept('GET', '**/api/auth/user', { fixture: 'user' }).as('user');
      cy.intercept('POST', '**/api/orders', { fixture: 'order' }).as('order');
      cy.visit('/', {
        onBeforeLoad(win) {
          win.document.cookie = 'accessToken=Bearer%20test-access; path=/';
          win.localStorage.setItem('refreshToken', 'test-refresh');
        },
      });
      cy.wait(['@user', '@ingredients']);
      addIngredient(bun.name);
      addIngredient(filling.name);
      cy.contains('button', 'Оформить заказ').click();
      cy.wait('@order').then(({ request }) => {
        expect(request.headers.authorization).to.equal('Bearer test-access');
        expect(request.body.ingredients).to.deep.equal([bun._id, filling._id, bun._id]);
      });
      cy.get(dialog)
        .should('be.visible')
        .within(() => {
          cy.get('h2').should('have.text', String(order.order.number));
          cy.get('button[aria-label="Закрыть"]').click();
        });
      cy.get(dialog).should('not.exist');
      cy.get(constructor).within(() => {
        cy.contains('Выберите начинку').should('be.visible');
        cy.get('li').should('not.contain.text', filling.name);
        cy.get('div')
          .filter((_, el) => el.textContent === 'Выберите булки')
          .should('have.length', 2);
        cy.root().should('not.contain.text', bun.name);
      });
    });
  });
});
