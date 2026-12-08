import { Component } from '../base/Component';
import { IEvents } from '../base/Events';
import { ensureElement } from '../../utils/utils';

export interface IFormState {
    valid: boolean;
    errors: string;
}

/**
 * Абстрактная форма: кнопка отправки, блок ошибок,
 * генерация событий изменения полей и отправки.
 * Имя событий берётся из атрибута name формы.
 */
export abstract class Form<T> extends Component<T & IFormState> {
    protected submitButton: HTMLButtonElement;
    protected errorsElement: HTMLElement;

    protected constructor(protected form: HTMLFormElement, protected events: IEvents) {
        super(form);

        this.submitButton = ensureElement<HTMLButtonElement>('button[type="submit"]', form);
        this.errorsElement = ensureElement<HTMLElement>('.form__errors', form);

        // Изменение любого поля ввода
        this.form.addEventListener('input', (event: Event) => {
            const target = event.target as HTMLInputElement;
            this.events.emit(`${this.form.name}:change`, {
                field: target.name,
                value: target.value
            });
        });

        // Отправка формы
        this.form.addEventListener('submit', (event: Event) => {
            event.preventDefault();
            this.events.emit(`${this.form.name}:submit`);
        });
    }

    /** Доступность кнопки отправки */
    set valid(value: boolean) {
        this.submitButton.disabled = !value;
    }

    /** Текст ошибок */
    set errors(value: string) {
        this.errorsElement.textContent = value;
    }
}