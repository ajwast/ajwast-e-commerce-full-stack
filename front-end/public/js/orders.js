import { fetchData, makeCol } from "./utils.js";
import { makeDropDown } from "./form-helpers.js";
import { showModal } from "./modal.js";

class Order {
  constructor(object) {
    this.id = object.id;
    this.orderNumber = object.orderNumber;
    this.userId = object.userId;
    this.membershipName = object.membership.name;
    this.createdAt = object.createdAt;
    this.statusName = object.order_status.name;
    this.statusId = object.statusId;
    this.endpoint = "http://localhost:3000/orders";
  }

  get name() {
    return `Order ${this.orderNumber}`;
  }

  getEditUrl() {
    return `${this.endpoint}/status/${this.id}`;
  }

  async buildFields(form) {
    const statusLabel = document.createElement("label");
    statusLabel.innerText = "Order Status";

    // Hardcoded statuses based on seed data as there is no endpoint for them
    const statuses = [
      { id: 1, name: "In Progress" },
      { id: 2, name: "Ordered" },
      { id: 3, name: "Completed" },
    ];

    const statusDropDown = await makeDropDown(
      statuses,
      "status",
      this.statusId,
    );
    form.append(statusLabel, statusDropDown);

    return { statusDropDown };
  }

  getPayload(inputs) {
    return {
      statusId: inputs.statusDropDown.value,
    };
  }
}

const mainTable = document.getElementById("main-table");

function makeButtons(order) {
  const col = document.createElement("td");

  const editButton = document.createElement("button");
  editButton.setAttribute("type", "button");
  editButton.setAttribute("class", "btn btn-primary me-2");
  editButton.innerText = "Edit";
  editButton.addEventListener("click", () => {
    showModal(order, "edit");
  });

  const deleteButton = document.createElement("button");
  deleteButton.setAttribute("type", "button");
  deleteButton.setAttribute("class", "btn btn-danger");
  deleteButton.innerText = "Delete";
  deleteButton.addEventListener("click", () => {
    showModal(order, "delete");
  });

  col.append(editButton, deleteButton);
  return col;
}

function renderOrders(orders) {
  const oldTbodys = mainTable.querySelectorAll("tbody");
  oldTbodys.forEach((tb) => tb.remove());
  const tbody = document.createElement("tbody");

  orders.forEach((order) => {
    const row = document.createElement("tr");
    row.classList.add("py-1");

    row.append(makeCol(order.id));
    row.append(makeCol(order.orderNumber));
    row.append(makeCol(order.userId));
    row.append(makeCol(order.membershipName));
    row.append(makeCol(order.createdAt));
    row.append(makeCol(order.statusName));
    row.append(makeButtons(order));

    tbody.append(row);
  });
  mainTable.append(tbody);
}

async function getOrders() {
  const data = await fetchData("http://localhost:3000/orders");
  if (data.statuscode === 200) {
    const orders = [];
    data.data.allOrders.forEach((order) => {
      const instance = new Order(order);
      orders.push(instance);
    });

    orders.sort((a, b) => a.id - b.id);
    renderOrders(orders);
  }
}

getOrders();
