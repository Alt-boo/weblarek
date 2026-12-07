import { Component } from '../base/Component';
import { IEvents } from '../base/Events';
import { ensureElement } from '../../utils/utils';

interface IModalData {
    content: HTMLElement;
}

/** Модальное окно. Наследников не имеет, содержимое передаётся готовым элементом. */
export class Modal extends Component<IModalData> {
    protected closeButton: HTMLButtonElement;
    protected contentElement: HTMLElement;

    constructor(container: HTMLElement, protected events: IEvents) {
        super(container);

        // Ищем элементы один раз в конструкторе
        this.closeButton = ensureElement<HTMLButtonElement>('.modal__close', container);
        this.contentElement = ensureElement<HTMLElement>('.modal__content', container);

        // Клик по крестику
        this.closeButton.addEventListener('click', () => {
            this.events.emit('modal:close');
        });

        // Клик по подложке (вне окна)
        container.addEventListener('click', (event: MouseEvent) => {
            if (event.target === container) {
                this.events.emit('modal:close');
            }
        });
    }

    /** Заменить содержимое окна */
    set content(value: HTMLElement) {
        this.contentElement.replaceChildren(value);
    }

    /** Показать окно */
    open(): void {
        this.container.classList.add('modal_active');
    }

    /** Скрыть окно */
    close(): void {
        this.container.classList.remove('modal_active');
    }
}