import { fetchData, makeCol } from "./utils.js";
import { makeField } from "./form-helpers.js";
import { showModal } from "./modal.js";

class Membership {
  constructor(object) {
    this.id = object.id || null;
    this.name = object.name || "";
    this.discount = object.discount || 0;
    this.threshold = object.threshold || 0;
    this.endpoint = "http://localhost:3000/membership";
  }

  async buildFields(form) {
    const nameInput = makeField("Name", this.name, form);
    const discountInput = makeField("Discount (%)", this.discount, form);
    const thresholdInput = makeField("Threshold", this.threshold, form);

    return { nameInput, discountInput, thresholdInput };
  }

  getPayload(inputs) {
    return {
      name: inputs.nameInput.value,
      discount: inputs.discountInput.value,
      threshold: inputs.thresholdInput.value,
    };
  }
}

const mainTable = document.getElementById("main-table");

function makeButtons(membership) {
  const col = document.createElement("td");

  const editButton = document.createElement("button");
  editButton.setAttribute("type", "button");
  editButton.setAttribute("class", "btn btn-primary me-2");
  editButton.innerText = "Edit";
  editButton.addEventListener("click", () => {
    showModal(membership, "edit");
  });

  const deleteButton = document.createElement("button");
  deleteButton.setAttribute("type", "button");
  deleteButton.setAttribute("class", "btn btn-danger");
  deleteButton.innerText = "Delete";
  deleteButton.addEventListener("click", () => {
    showModal(membership, "delete");
  });

  col.append(editButton, deleteButton);
  return col;
}

function renderMemberships(memberships) {
  const oldTbodys = mainTable.querySelectorAll("tbody");
  oldTbodys.forEach((tb) => tb.remove());
  const tbody = document.createElement("tbody");

  memberships.forEach((membership) => {
    const row = document.createElement("tr");
    row.classList.add("py-1");

    row.append(makeCol(membership.id));
    row.append(makeCol(membership.name));
    row.append(makeCol(membership.discount + "%"));
    row.append(makeCol(membership.threshold));
    row.append(makeButtons(membership));

    tbody.append(row);
  });
  mainTable.append(tbody);
}

async function getMemberships() {
  const data = await fetchData("http://localhost:3000/membership");
  if (data.statuscode === 200) {
    const memberships = [];
    data.data.memberships.forEach((status) => {
      const instance = new Membership(status);
      memberships.push(instance);
    });

    memberships.sort((a, b) => a.id - b.id);
    renderMemberships(memberships);
  }
}

const createBtn = document.getElementById("new-membership");
if (createBtn) {
  createBtn.addEventListener("click", () => {
    showModal(new Membership({}), "create");
  });
}

getMemberships();
