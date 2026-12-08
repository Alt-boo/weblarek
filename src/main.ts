import "./scss/styles.scss";

import { API_URL, CDN_URL } from "./utils/constants";
import { cloneTemplate, ensureElement } from "./utils/utils";
import { IBuyer, TPayment } from './types';

import { Api } from "./components/base/Api";
import { EventEmitter } from "./components/base/Events";
import { AppApi } from "./components/communication/AppApi";

import { Products } from "./components/models/Products";
import { Basket } from "./components/models/Basket";
import { Buyer } from "./components/models/Buyer";

import { Header } from "./components/views/Header";
import { Gallery } from "./components/views/Gallery";
import { Modal } from "./components/views/Modal";
import { CardCatalog } from "./components/views/CardCatalog";
import { CardPreview } from "./components/views/CardPreview";
import { CardBasket } from "./components/views/CardBasket";
import { BasketView } from "./components/views/BasketView";
import { IFormState } from "./components/views/Form";
import { OrderForm, IOrderFormData } from "./components/views/OrderForm";
import {
  ContactsForm,
  IContactsFormData,
} from "./components/views/ContactsForm";
import { OrderSuccess } from "./components/views/OrderSuccess";

/* ---------- Типы данных событий ---------- */

interface IProductEvent {
  id: string;
}

// Изменение конкретного поля покупателя: тип значения зависит от поля
type BuyerFieldChange<K extends keyof IBuyer> = {
    [F in K]: { field: F; value: IBuyer[F] };
}[K];

type OrderFieldChange = BuyerFieldChange<'payment' | 'address'>;
type ContactsFieldChange = BuyerFieldChange<'email' | 'phone'>;

// Проверка значения способа оплаты, пришедшего из события
function isPayment(value: unknown): value is TPayment {
    return value === 'card' || value === 'cash';
}

/* ---------- Создание экземпляров ---------- */

// Брокер событий
const events = new EventEmitter();

// Модели получают брокер через конструктор
const productsModel = new Products(events);
const basketModel = new Basket(events);
const buyerModel = new Buyer(events);

// Слой коммуникации
const appApi = new AppApi(new Api(API_URL));

// Представления, которые существуют всё время работы приложения
const header = new Header(ensureElement<HTMLElement>(".header"), events);
const gallery = new Gallery(ensureElement<HTMLElement>(".gallery"));
const modal = new Modal(ensureElement<HTMLElement>("#modal-container"));
const basketView = new BasketView(
  cloneTemplate<HTMLElement>("#basket"),
  events,
);
const orderForm = new OrderForm(
  cloneTemplate<HTMLFormElement>("#order"),
  events,
);
const contactsForm = new ContactsForm(
  cloneTemplate<HTMLFormElement>("#contacts"),
  events,
);
const success = new OrderSuccess(
  cloneTemplate<HTMLElement>("#success"),
  events,
);
const cardPreview = new CardPreview(cloneTemplate<HTMLElement>('#card-preview'), {
    // Обработчик действия представления: сообщает о нажатии кнопки в превью;
    // добавление или удаление товара выполняет обработчик product:toggle
    onClick: () => events.emit('product:toggle')
});

/* ---------- Подготовка данных для представлений ---------- */

// Собирает признак валидности и текст ошибок для заданных полей покупателя
function getFormValidation(fields: (keyof IBuyer)[]): IFormState {
  const allErrors = buyerModel.validate();
  const messages = fields
    .map((field) => allErrors[field])
    .filter((message): message is string => Boolean(message));

  return {
    valid: messages.length === 0,
    errors: messages.join(". "),
  };
}

// Данные для первой формы
function getOrderFormState(): IOrderFormData & IFormState {
  const buyer = buyerModel.getData();
  return {
    payment: buyer.payment,
    address: buyer.address,
    ...getFormValidation(["payment", "address"]),
  };
}

// Данные для второй формы
function getContactsFormState(): IContactsFormData & IFormState {
  const buyer = buyerModel.getData();
  return {
    email: buyer.email,
    phone: buyer.phone,
    ...getFormValidation(["email", "phone"]),
  };
}

// Обновляет разметку корзины по данным моделей
function renderBasket(): void {
    const cards = basketModel.getItems().map((item, index) => {
        const card = new CardBasket(cloneTemplate<HTMLElement>('#card-basket'), {
            // Обработчик действия представления: при клике на кнопку удаления
            // сообщает через брокер, какую строку корзины (id) нужно удалить
            onClick: () => events.emit('basket:remove', { id: item.id })
        });
        return card.render({
            index: index + 1,
            title: item.title,
            price: item.price
        });
    });

    basketView.render({
        items: cards,
        total: basketModel.getTotalPrice(),
        orderDisabled: basketModel.getCount() === 0
    });
}

/* ---------- Обработчики событий моделей ---------- */

// Изменился каталог: отрисовываем карточки на главной странице
events.on("catalog:changed", () => {
  const cards = productsModel.getItems().map((item) => {
    const card = new CardCatalog(cloneTemplate<HTMLElement>("#card-catalog"), {
      // Коллбек только сообщает о клике; выбор товара выполняет обработчик card:select
      onClick: () => events.emit("card:select", { id: item.id }),
    });
    return card.render({
      title: item.title,
      price: item.price,
      category: item.category,
      image: item.image,
    });
  });

  gallery.render({ catalog: cards });
});

// Изменился товар для просмотра: показываем карточку в модальном окне
events.on('preview:changed', () => {
    const item = productsModel.getPreview();
    if (!item) return;

    // Текст и доступность кнопки зависят от цены и наличия товара в корзине
    let buttonText = basketModel.hasItem(item.id) ? 'Удалить из корзины' : 'Купить';
    if (item.price === null) {
        buttonText = 'Недоступно';
    }

    modal.render({
        content: cardPreview.render({
            title: item.title,
            price: item.price,
            category: item.category,
            image: item.image,
            text: item.description,
            buttonText,
            buttonDisabled: item.price === null
        })
    });
    modal.open();
});

// Изменилась корзина: обновляем счётчик и содержимое корзины
events.on("basket:changed", () => {
  header.render({ counter: basketModel.getCount() });
  renderBasket();
});

// Изменились данные покупателя: обновляем обе формы
events.on("buyer:changed", () => {
  orderForm.render(getOrderFormState());
  contactsForm.render(getContactsFormState());
});

/* ---------- Обработчики событий представлений ---------- */

// Выбрана карточка: сохраняем товар для просмотра
events.on<IProductEvent>("card:select", ({ id }) => {
  const item = productsModel.getItem(id);
  if (item) {
    productsModel.setPreview(item);
  }
});

// «Купить» в карточке товара
events.on<IProductEvent>("product:add", ({ id }) => {
  const item = productsModel.getItem(id);
  if (item && !basketModel.hasItem(id)) {
    basketModel.addItem(item);
  }
  modal.close();
});

// «Удалить из корзины» в карточке товара
events.on<IProductEvent>("product:remove", ({ id }) => {
  const item = productsModel.getItem(id);
  if (item) {
    basketModel.removeItem(item);
  }
  modal.close();
});

// Удаление товара кнопкой в корзине (окно остаётся открытым)
events.on<IProductEvent>("basket:remove", ({ id }) => {
  const item = productsModel.getItem(id);
  if (item) {
    basketModel.removeItem(item);
  }
});

// Открытие корзины: показываем уже подготовленную разметку
events.on('basket:open', () => {
    modal.render({ content: basketView.render() });
    modal.open();
});

// «Оформить»: показываем первую форму
events.on('basket:order', () => {
    modal.render({ content: orderForm.render() });
});

// Изменение полей форм: пишем в модель покупателя
events.on<OrderFieldChange>('order:change', (change) => {
    if (change.field === 'payment') {
        // Способ оплаты принимаем только из допустимых значений
        if (isPayment(change.value)) {
            buyerModel.setData({ payment: change.value });
        }
        return;
    }
    buyerModel.setData({ address: change.value });
});

events.on<ContactsFieldChange>('contacts:change', (change) => {
    if (change.field === 'email') {
        buyerModel.setData({ email: change.value });
    } else {
        buyerModel.setData({ phone: change.value });
    }
});

// «Далее»: показываем вторую форму
events.on('order:submit', () => {
    modal.render({ content: contactsForm.render() });
});

// «Оплатить»: отправляем заказ на сервер
events.on("contacts:submit", () => {
  appApi
    .createOrder({
      ...buyerModel.getData(),
      total: basketModel.getTotalPrice(),
      items: basketModel.getItems().map((item) => item.id),
    })
    .then((result) => {
      modal.render({ content: success.render({ total: result.total }) });
      // После успешной оплаты очищаем корзину и данные покупателя
      basketModel.clear();
      buyerModel.clear();
    })
    .catch((error) => {
      console.error("Ошибка оформления заказа:", error);
    });
});

// Закрытие окна по кнопке в сообщении об успехе
events.on('success:close', () => modal.close());

/* ---------- Стартовое состояние ---------- */

// clear() генерирует события basket:changed и buyer:changed,
// по ним представления получают начальные данные
basketModel.clear();
buyerModel.clear();

/* ---------- Загрузка каталога с сервера ---------- */

appApi.getProducts().then((data) => {
  // Полный адрес изображения готовим один раз при получении каталога
  productsModel.setItems(
    data.items.map((item) => ({ ...item, image: `${CDN_URL}${item.image}` })),
  );
});
