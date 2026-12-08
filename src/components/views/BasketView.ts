import { Component } from '../base/Component';
import { IEvents } from '../base/Events';
import { ensureElement } from '../../utils/utils';
import { currency } from '../../utils/constants';

interface IBasketViewData {
    items: HTMLElement[];
    total: number;
    orderDisabled: boolean;
}

/** Корзина. Надпись «Корзина пуста» выводится стилями, когда список пуст. */
export class BasketView extends Component<IBasketViewData> {
    protected listElement: HTMLElement;
    protected priceElement: HTMLElement;
    protected orderButton: HTMLButtonElement;

    constructor(container: HTMLElement, protected events: IEvents) {
        super(container);

        this.listElement = ensureElement<HTMLElement>('.basket__list', container);
        this.priceElement = ensureElement<HTMLElement>('.basket__price', container);
        this.orderButton = ensureElement<HTMLButtonElement>('.basket__button', container);

        this.orderButton.addEventListener('click', () => {
            this.events.emit('basket:order');
        });
    }

    set items(value: HTMLElement[]) {
        this.listElement.replaceChildren(...value);
    }

    set total(value: number) {
    this.priceElement.textContent = `${value} ${currency}`;
}

    set orderDisabled(value: boolean) {
        this.orderButton.disabled = value;
    }
}