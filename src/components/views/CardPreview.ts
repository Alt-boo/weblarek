import { ICardActions } from './Card';
import { CardProduct, ICardProductData } from './CardProduct';
import { ensureElement } from '../../utils/utils';

interface ICardPreviewData extends ICardProductData {
    text: string;
    buttonText: string;
    buttonDisabled: boolean;
}

/** Карточка товара в модальном окне. */
export class CardPreview extends CardProduct<ICardPreviewData> {
    protected textElement: HTMLElement;
    protected buttonElement: HTMLButtonElement;

    constructor(container: HTMLElement, actions?: ICardActions) {
        super(container);

        this.textElement = ensureElement<HTMLElement>('.card__text', container);
        this.buttonElement = ensureElement<HTMLButtonElement>('.card__button', container);

        if (actions?.onClick) {
            const onClick = actions.onClick;
            this.buttonElement.addEventListener('click', () => onClick());
        }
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