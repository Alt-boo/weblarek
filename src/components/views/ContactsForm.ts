import { Form } from './Form';
import { IEvents } from '../base/Events';
import { ensureElement } from '../../utils/utils';

interface IContactsFormData {
    email: string;
    phone: string;
}

/** Форма второго шага: email и телефон. */
export class ContactsForm extends Form<IContactsFormData> {
    protected emailInput: HTMLInputElement;
    protected phoneInput: HTMLInputElement;

    constructor(form: HTMLFormElement, events: IEvents) {
        super(form, events);

        this.emailInput = ensureElement<HTMLInputElement>('input[name="email"]', form);
        this.phoneInput = ensureElement<HTMLInputElement>('input[name="phone"]', form);
    }

    set email(value: string) {
        if (this.emailInput.value !== value) {
            this.emailInput.value = value;
        }
    }

    set phone(value: string) {
        if (this.phoneInput.value !== value) {
            this.phoneInput.value = value;
        }
    }
}