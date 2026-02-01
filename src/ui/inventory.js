export class InventoryBar {
  constructor(root, items) {
    this.root = root;
    this.items = items;
    this.selectedIndex = 0;
    this._slots = [];

    this._render();
    this.setSelected(0);
  }

  _render() {
    this.root.innerHTML = "";
    const bar = document.createElement("div");
    bar.className = "inventory-bar";

    this.items.forEach((item, index) => {
      const slot = document.createElement("div");
      slot.className = "inventory-slot";
      slot.dataset.index = String(index);

      if (item) {
        const icon = document.createElement("div");
        icon.className = "inventory-icon";
        icon.style.backgroundImage = `url(${item.icon})`;
        slot.appendChild(icon);

        const label = document.createElement("div");
        label.className = "inventory-label";
        label.textContent = String(index + 1);
        slot.appendChild(label);
      }

      bar.appendChild(slot);
      this._slots.push(slot);
    });

    this.root.appendChild(bar);
  }

  setSelected(index) {
    const clamped = ((index % this.items.length) + this.items.length) % this.items.length;
    this.selectedIndex = clamped;

    this._slots.forEach((slot, slotIndex) => {
      if (slotIndex === clamped) {
        slot.classList.add("is-selected");
      } else {
        slot.classList.remove("is-selected");
      }
    });
  }

  selectNext() {
    this.setSelected(this.selectedIndex + 1);
  }

  selectPrev() {
    this.setSelected(this.selectedIndex - 1);
  }

  handleNumberKey(number) {
    const index = number - 1;
    if (index >= 0 && index < this.items.length) {
      this.setSelected(index);
    }
  }

  getSelectedType() {
    const item = this.items[this.selectedIndex];
    return item ? item.type : null;
  }
}
