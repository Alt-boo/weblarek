import { Component } from '../base/Component';
import { ensureElement } from '../../utils/utils';
import { currency } from '../../utils/constants';


export interface ICardActions {
    onClick?: () => void;
}

export abstract class Card<T> extends Component<T> {
    protected titleElement: HTMLElement;
    protected priceElement: HTMLElement;

    protected constructor(container: HTMLElement) {
        super(container);
        this.titleElement = ensureElement<HTMLElement>('.card__title', container);
        this.priceElement = ensureElement<HTMLElement>('.card__price', container);
    }

    set title(value: string) {
        this.titleElement.textContent = value;
    }

    set price(value: number | null) {
    this.priceElement.textContent = value === null ? 'Бесценно' : `${value} ${currency}`;
}
}