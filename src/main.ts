import './scss/styles.scss';

import { API_URL } from './utils/constants';
import { cloneTemplate, ensureElement } from './utils/utils';
import { IBuyer } from './types';

import { Api } from './components/base/Api';
import { EventEmitter } from './components/base/Events';
import { AppApi } from './components/communication/AppApi';

import { Products } from './components/models/Products';
import { Basket } from './components/models/Basket';
import { Buyer } from './components/models/Buyer';

import { Header } from './components/views/Header';
import { Gallery } from './components/views/Gallery';
import { Modal } from './components/views/Modal';
import { CardCatalog } from './components/views/CardCatalog';
import { CardPreview } from './components/views/CardPreview';
import { CardBasket } from './components/views/CardBasket';
import { BasketView } from './components/views/BasketView';
import { OrderForm } from './components/views/OrderForm';
import { ContactsForm } from './components/views/ContactsForm';
import { OrderSuccess } from './components/views/OrderSuccess';

/* ---------- Типы данных событий ---------- */

interface IProductEvent {
    id: string;
}

interface IFormChangeEvent {
    field: keyof IBuyer;
    value: string;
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
const header = new Header(ensureElement<HTMLElement>('.header'), events);
const gallery = new Gallery(ensureElement<HTMLElement>('.gallery'));
const modal = new Modal(ensureElement<HTMLElement>('#modal-container'), events);
const basketView = new BasketView(cloneTemplate<HTMLElement>('#basket'), events);
const orderForm = new OrderForm(cloneTemplate<HTMLFormElement>('#order'), events);
const contactsForm = new ContactsForm(cloneTemplate<HTMLFormElement>('#contacts'), events);
const success = new OrderSuccess(cloneTemplate<HTMLElement>('#success'), events);

/* ---------- Подготовка данных для представлений ---------- */

// Собирает признак валидности и текст ошибок для заданных полей покупателя
function getFormValidation(fields: (keyof IBuyer)[]) {
    const allErrors = buyerModel.validate();
    const messages = fields
        .map((field) => allErrors[field])
        .filter((message): message is string => Boolean(message));

    return {
        valid: messages.length === 0,
        errors: messages.join('. ')
    };
}

// Данные для первой формы
function getOrderFormState() {
    const buyer = buyerModel.getData();
    return {
        payment: buyer.payment,
        address: buyer.address,
        ...getFormValidation(['payment', 'address'])
    };
}

// Данные для второй формы
function getContactsFormState() {
    const buyer = buyerModel.getData();
    return {
        email: buyer.email,
        phone: buyer.phone,
        ...getFormValidation(['email', 'phone'])
    };
}

// Собирает разметку корзины из данных моделей
function renderBasket(): HTMLElement {
    const cards = basketModel.getItems().map((item, index) => {
        const card = new CardBasket(cloneTemplate<HTMLElement>('#card-basket'), {
            // Тут несостыковка в требованиях задания.
            // С одной стороны: «в Презентере не должно быть генерации событий».
            // С другой: «если в представление передаётся обработчик, он должен
            // содержать генерацию события через брокер». Карточка не хранит данные
            // поэтому обработчик создаётся здесь, где товар известен.
            // Вызывает его представление (клик), но текст emit физически находится в презентере.
            // можно заменить на прямой вызов метода модели:
            // () => basketModel.removeItem(item)
            onClick: () => events.emit('basket:remove', { id: item.id })
        });
        return card.render({
            index: index + 1,
            title: item.title,
            price: item.price
        });
    });

    return basketView.render({
        items: cards,
        total: basketModel.getTotalPrice(),
        orderDisabled: basketModel.getCount() === 0
    });
}

/* ---------- Обработчики событий моделей ---------- */

// Изменился каталог: отрисовываем карточки на главной странице
events.on('catalog:changed', () => {
    const cards = productsModel.getItems().map((item) => {
        const card = new CardCatalog(cloneTemplate<HTMLElement>('#card-catalog'), {
            // снова несостыковка требований, что и в renderBasket
            // (запрет генерации событий в презентере против обязательной генерации
            // события обработчиком из конструктора представления).
            // альт. версия без emit в презентере: () => productsModel.setPreview(item)
            onClick: () => events.emit('card:select', { id: item.id })
        });
        return card.render({
            title: item.title,
            price: item.price,
            category: item.category,
            image: item.image
        });
    });

    gallery.render({ catalog: cards });
});

// Изменился товар для просмотра: показываем карточку в модальном окне
events.on('preview:changed', () => {
    const item = productsModel.getPreview();
    if (!item) return;

    const inBasket = basketModel.hasItem(item.id);

    const card = new CardPreview(cloneTemplate<HTMLElement>('#card-preview'), {
        // та же несостыковка требований (emit в презентере).
        // Здесь дополнительно выбор события зависит от наличия товара в корзине,
        // то есть в обработчике есть небольшая логика, которой по правилам MVP
        // лучше наверное быть в презентере, а не в представлении, поэтому обработчик
        // и создаётся здесь.
        // на всякий без emit в презентере:
        // () => { inBasket ? basketModel.removeItem(item) : basketModel.addItem(item); modal.close(); }
        onClick: () => events.emit(inBasket ? 'product:remove' : 'product:add', { id: item.id })
    });

    // Текст и доступность кнопки зависят от цены и наличия товара в корзине
    let buttonText = inBasket ? 'Удалить из корзины' : 'Купить';
    if (item.price === null) {
        buttonText = 'Недоступно';
    }

    modal.render({
        content: card.render({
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
events.on('basket:changed', () => {
    header.render({ counter: basketModel.getCount() });
    renderBasket();
});

// Изменились данные покупателя: обновляем обе формы
events.on('buyer:changed', () => {
    orderForm.render(getOrderFormState());
    contactsForm.render(getContactsFormState());
});

/* ---------- Обработчики событий представлений ---------- */

// Выбрана карточка: сохраняем товар для просмотра
events.on<IProductEvent>('card:select', ({ id }) => {
    const item = productsModel.getItem(id);
    if (item) {
        productsModel.setPreview(item);
    }
});

// «Купить» в карточке товара
events.on<IProductEvent>('product:add', ({ id }) => {
    const item = productsModel.getItem(id);
    if (item && !basketModel.hasItem(id)) {
        basketModel.addItem(item);
    }
    modal.close();
});

// «Удалить из корзины» в карточке товара
events.on<IProductEvent>('product:remove', ({ id }) => {
    const item = productsModel.getItem(id);
    if (item) {
        basketModel.removeItem(item);
    }
    modal.close();
});

// Удаление товара кнопкой в корзине (окно остаётся открытым)
events.on<IProductEvent>('basket:remove', ({ id }) => {
    const item = productsModel.getItem(id);
    if (item) {
        basketModel.removeItem(item);
    }
});

// Открытие корзины
events.on('basket:open', () => {
    modal.render({ content: renderBasket() });
    modal.open();
});

// «Оформить»: показываем первую форму
events.on('basket:order', () => {
    modal.render({ content: orderForm.render(getOrderFormState()) });
});

// Изменение полей форм: пишем в модель покупателя
events.on<IFormChangeEvent>('order:change', ({ field, value }) => {
    buyerModel.setData({ [field]: value } as Partial<IBuyer>);
});

events.on<IFormChangeEvent>('contacts:change', ({ field, value }) => {
    buyerModel.setData({ [field]: value } as Partial<IBuyer>);
});

// «Далее»: показываем вторую форму
events.on('order:submit', () => {
    modal.render({ content: contactsForm.render(getContactsFormState()) });
});

// «Оплатить»: отправляем заказ на сервер
events.on('contacts:submit', () => {
    appApi
        .createOrder({
            ...buyerModel.getData(),
            total: basketModel.getTotalPrice(),
            items: basketModel.getItems().map((item) => item.id)
        })
        .then((result) => {
            modal.render({ content: success.render({ total: result.total }) });
            // После успешной оплаты очищаем корзину и данные покупателя
            basketModel.clear();
            buyerModel.clear();
        })
        .catch((error) => {
            console.error('Ошибка оформления заказа:', error);
        });
});

// Закрытие окна (крестик, подложка, кнопка в сообщении об успехе)
events.on('modal:close', () => modal.close());
events.on('success:close', () => modal.close());

/* ---------- Загрузка каталога с сервера ---------- */

appApi
    .getProducts()
    .then((data) => {
        productsModel.setItems(data.items);
    })
    .catch((error) => {
        console.error('Ошибка получения каталога:', error);
    });