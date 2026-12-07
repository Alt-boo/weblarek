import { Card, ICardActions } from './Card';
import { ensureElement } from '../../utils/utils';
import { CDN_URL } from '../../utils/constants';

interface ICardCatalogData {
    title: string;
    price: number | null;
    category: string;
    image: string;
}

/** Карточка товара в каталоге. */
export class CardCatalog extends Card<ICardCatalogData> {
    protected categoryElement: HTMLElement;
    protected imageElement: HTMLImageElement;

    constructor(container: HTMLElement, actions?: ICardActions) {
        super(container);

        this.categoryElement = ensureElement<HTMLElement>('.card__category', container);
        this.imageElement = ensureElement<HTMLImageElement>('.card__image', container);

        // Клик по карточке вызывает обработчик (внутри него генерируется событие)
        if (actions?.onClick) {
            const onClick = actions.onClick;
            container.addEventListener('click', () => onClick());
        }
    }

    set category(value: string) {
        this.setCategory(this.categoryElement, value);
    }

    set image(value: string) {
        this.setImage(this.imageElement, `${CDN_URL}${value}`);
    }
}