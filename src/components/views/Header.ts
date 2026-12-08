import { Component } from "../base/Component";
import { IEvents } from "../base/Events";
import { ensureElement } from "../../utils/utils";

interface IHeaderData {
  counter: number;
}

/** Шапка страницы: иконка корзины со счётчиком. */
export class Header extends Component<IHeaderData> {
  protected counterElement: HTMLElement;
  protected basketButton: HTMLButtonElement;

  constructor(
    container: HTMLElement,
    protected events: IEvents,
  ) {
    super(container);

    this.counterElement = ensureElement<HTMLElement>(
      ".header__basket-counter",
      container,
    );
    this.basketButton = ensureElement<HTMLButtonElement>(
      ".header__basket",
      container,
    );

    // Нажатие на иконку корзины
    this.basketButton.addEventListener("click", () => {
      this.events.emit("basket:open");
    });
  }

  /** Установить значение счётчика */
  set counter(value: number) {
    this.counterElement.textContent = String(value);
  }
}
