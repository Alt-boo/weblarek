import { IBuyer, BuyerErrors } from '../../types';
import { IEvents } from '../base/Events';

/**
 * Модель покупателя.
 * Хранит данные покупателя: вид оплаты, адрес, телефон, email.
 */
export class Buyer {
    private data: IBuyer = {
        payment: '',
        email: '',
        phone: '',
        address: ''
    };

    constructor(private events: IEvents) {}

    /** Сохранить произвольные данные покупателя (частичное обновление) */
    setData(data: Partial<IBuyer>): void {
        this.data = { ...this.data, ...data };
        this.events.emit('buyer:changed', this.getData());
    }

    /** Получить все данные покупателя */
    getData(): IBuyer {
        return { ...this.data };
    }

    /** Очистить данные покупателя */
    clear(): void {
        this.data = {
            payment: '',
            email: '',
            phone: '',
            address: ''
        };
        this.events.emit('buyer:changed', this.getData());
    }

    /**
     * Валидация данных покупателя.
     * Возвращает объект с сообщениями об ошибках по полям, у которых есть проблемы.
     */
    validate(): BuyerErrors {
        const errors: BuyerErrors = {};

        if (!this.data.payment) {
            errors.payment = 'Не выбран вид оплаты';
        }
        if (!this.data.address.trim()) {
            errors.address = 'Укажите адрес доставки';
        }
        if (!this.data.email.trim()) {
            errors.email = 'Укажите email';
        }
        if (!this.data.phone.trim()) {
            errors.phone = 'Укажите телефон';
        }

        return errors;
    }
}