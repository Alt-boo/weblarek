import { Form } from "./Form";
import { IEvents } from "../base/Events";
import { IBuyer } from "../../types";
import { ensureElement } from "../../utils/utils";

export type IContactsFormData = Pick<IBuyer, "email" | "phone">;

/** Форма второго шага: email и телефон. */
export class ContactsForm extends Form<IContactsFormData> {
  protected emailInput: HTMLInputElement;
  protected phoneInput: HTMLInputElement;

  constructor(form: HTMLFormElement, events: IEvents) {
    super(form, events);

    this.emailInput = ensureElement<HTMLInputElement>(
      'input[name="email"]',
      form,
    );
    this.phoneInput = ensureElement<HTMLInputElement>(
      'input[name="phone"]',
      form,
    );
  }

  set email(value: string) {
    this.emailInput.value = value;
  }

  set phone(value: string) {
    this.phoneInput.value = value;
  }
}
