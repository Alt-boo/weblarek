import { Component } from '../base/Component';
import { ensureElement } from '../../utils/utils';
import { categoryMap } from '../../utils/constants';

/** Обработчик, который карточка получает в конструкторе */
export interface ICardActions {
    onClick?: () => void;
}

/** Абстрактная карточка: общий функционал заголовка, цены и категории. */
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
        this.priceElement.textContent = value === null ? 'Бесценно' : `${value} синапсов`;
    }

    /** Установить текст категории и модификатор фона из categoryMap */
    protected setCategory(element: HTMLElement, value: string): void {
        element.textContent = value;
        Object.values(categoryMap).forEach((modifier) => element.classList.remove(modifier));
        const modifier = categoryMap[value as keyof typeof categoryMap];
        if (modifier) {
            element.classList.add(modifier);
        }
    }
}