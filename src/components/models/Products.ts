import { IProduct } from '../../types';
import { IEvents } from '../base/Events';

/**
 * Модель каталога товаров.
 * Отвечает за хранение массива всех товаров и выбранного для просмотра товара.
 */
export class Products {
    private items: IProduct[] = [];
    private preview: IProduct | null = null;

    // Брокер событий передаётся снаружи (инверсия зависимостей)
    constructor(private events: IEvents) {}

    /** Сохранить массив товаров */
    setItems(items: IProduct[]): void {
        this.items = items;
        // Любое изменение данных сообщает об этом событием
        this.events.emit('catalog:changed', { items: this.items });
    }

    /** Получить массив товаров */
    getItems(): IProduct[] {
        return this.items;
    }

    /** Получить товар по id */
    getItem(id: string): IProduct | undefined {
        return this.items.find(item => item.id === id);
    }

    /** Сохранить товар для подробного отображения */
    setPreview(item: IProduct): void {
        this.preview = item;
        this.events.emit('preview:changed', { item: this.preview });
    }

    /** Получить товар для подробного отображения */
    getPreview(): IProduct | null {
        return this.preview;
    }
}