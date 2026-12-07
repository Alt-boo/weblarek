import { Component } from '../base/Component';

interface IGalleryData {
    catalog: HTMLElement[];
}

/** Каталог товаров на главной странице. */
export class Gallery extends Component<IGalleryData> {
    constructor(container: HTMLElement) {
        super(container);
    }

    /** Заменить карточки в каталоге */
    set catalog(items: HTMLElement[]) {
        this.container.replaceChildren(...items);
    }
}