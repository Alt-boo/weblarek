import { ICardActions } from './Card';
import { CardProduct, ICardProductData } from './CardProduct';

/** Карточка товара в каталоге. */
export class CardCatalog extends CardProduct<ICardProductData> {
    constructor(container: HTMLElement, actions?: ICardActions) {
        super(container);

        // Клик по карточке вызывает обработчик (внутри него генерируется событие)
        if (actions?.onClick) {
            const onClick = actions.onClick;
            container.addEventListener('click', () => onClick());
        }
    }
}