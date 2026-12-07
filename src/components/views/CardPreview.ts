import { Card, ICardActions } from './Card';
import { ensureElement } from '../../utils/utils';
import { CDN_URL } from '../../utils/constants';

interface ICardPreviewData {
    title: string;
    price: number | null;
    category: string;
    image: string;
    text: string;
    buttonText: string;
    buttonDisabled: boolean;
}

/** Карточка товара в модальном окне. */
export class CardPreview extends Card<ICardPreviewData> {
    protected categoryElement: HTMLElement;
    protected imageElement: HTMLImageElement;
    protected textElement: HTMLElement;
    protected buttonElement: HTMLButtonElement;

    constructor(container: HTMLElement, actions?: ICardActions) {
        super(container);

        this.categoryElement = ensureElement<HTMLElement>('.card__category', container);
        this.imageElement = ensureElement<HTMLImageElement>('.card__image', container);
        this.textElement = ensureElement<HTMLElement>('.card__text', container);
        this.buttonElement = ensureElement<HTMLButtonElement>('.card__button', container);

        if (actions?.onClick) {
            const onClick = actions.onClick;
            this.buttonElement.addEventListener('click', () => onClick());
        }
    }

    set category(value: string) {
        this.setCategory(this.categoryElement, value);
    }

    set image(value: string) {
        this.setImage(this.imageElement, `${CDN_URL}${value}`);
    }

    set text(value: string) {
        this.textElement.textContent = value;
    }

    set buttonText(value: string) {
        this.buttonElement.textContent = value;
    }

    set buttonDisabled(value: boolean) {
        this.buttonElement.disabled = value;
    }
}