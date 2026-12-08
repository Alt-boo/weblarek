import { Form } from './Form';
import { IEvents } from '../base/Events';
import { IBuyer, TPayment } from '../../types';
import { ensureElement, ensureAllElements } from '../../utils/utils';

export type IOrderFormData = Pick<IBuyer, 'payment' | 'address'>;

/** Форма первого шага: способ оплаты и адрес. */
export class OrderForm extends Form<IOrderFormData> {
    protected paymentButtons: HTMLButtonElement[];
    protected addressInput: HTMLInputElement;

    constructor(form: HTMLFormElement, events: IEvents) {
        super(form, events);

        this.paymentButtons = ensureAllElements<HTMLButtonElement>('.order__buttons button', form);
        this.addressInput = ensureElement<HTMLInputElement>('input[name="address"]', form);

        // Выбор способа оплаты
        this.paymentButtons.forEach((button) => {
            button.addEventListener('click', () => {
                this.events.emit('order:change', {
                    field: 'payment',
                    value: button.name
                });
            });
        });
    }

    /** Подсветить кнопку выбранного способа оплаты */
    set payment(value: TPayment | '') {
        this.paymentButtons.forEach((button) => {
            button.classList.toggle('button_alt-active', button.name === value);
        });
    }

    set address(value: string) {
    this.addressInput.value = value;
}
}