import { Card, ICardActions } from './Card';
import { ensureElement } from '../../utils/utils';

interface ICardBasketData {
    title: string;
    price: number | null;
    index: number;
}

/** Карточка товара в корзине. */
export class CardBasket extends Card<ICardBasketData> {
    protected indexElement: HTMLElement;
    protected deleteButton: HTMLButtonElement;

    constructor(container: HTMLElement, actions?: ICardActions) {
        super(container);

        this.indexElement = ensureElement<HTMLElement>('.basket__item-index', container);
        this.deleteButton = ensureElement<HTMLButtonElement>('.basket__item-delete', container);

        if (actions?.onClick) {
            const onClick = actions.onClick;
            this.deleteButton.addEventListener('click', () => onClick());
        }
    }

    set index(value: number) {
        this.indexElement.textContent = String(value);
    }
}