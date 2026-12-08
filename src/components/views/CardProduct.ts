import { Card } from './Card';
import { ensureElement } from '../../utils/utils';
import { categoryMap } from '../../utils/constants';
import { IProduct } from '../../types';

/** Данные карточки с категорией и изображением: часть полей товара */
export type ICardProductData = Pick<IProduct, 'title' | 'price' | 'category' | 'image'>;

/** Родитель карточек, у которых есть категория и изображение. */
export abstract class CardProduct<T> extends Card<T> {
    protected categoryElement: HTMLElement;
    protected imageElement: HTMLImageElement;

    protected constructor(container: HTMLElement) {
        super(container);
        this.categoryElement = ensureElement<HTMLElement>('.card__category', container);
        this.imageElement = ensureElement<HTMLImageElement>('.card__image', container);
    }

    set category(value: string) {
        this.categoryElement.textContent = value;
        Object.values(categoryMap).forEach((modifier) =>
            this.categoryElement.classList.remove(modifier));
        const modifier = categoryMap[value as keyof typeof categoryMap];
        if (modifier) {
            this.categoryElement.classList.add(modifier);
        }
    }

    set image(value: string) {
        this.setImage(this.imageElement, value);
    }
}