import { fetchData, makeCol } from "./utils.js";
import { makeField } from "./form-helpers.js";
import { showModal } from "./modal.js";

class Brand {
  constructor(object) {
    this.id = object.id || null;
    this.name = object.name || "";
    this.endpoint = "http://localhost:3000/brands";
  }

  async buildFields(form) {
    const nameInput = makeField("Name", this.name, form);
    return { nameInput };
  }

  getPayload(inputs) {
    return { name: inputs.nameInput.value };
  }
}

const mainTable = document.getElementById("main-table");

function makeButtons(brand) {
  const col = document.createElement("td");

  const editButton = document.createElement("button");
  editButton.setAttribute("type", "button");
  editButton.setAttribute("class", "btn btn-primary me-2");
  editButton.innerText = "Edit";
  editButton.addEventListener("click", () => {
    showModal(brand, "edit");
  });

  const deleteButton = document.createElement("button");
  deleteButton.setAttribute("type", "button");
  deleteButton.setAttribute("class", "btn btn-danger");
  deleteButton.innerText = "Delete";
  deleteButton.addEventListener("click", () => {
    showModal(brand, "delete");
  });

  col.append(editButton, deleteButton);
  return col;
}

function renderBrands(brands) {
  const oldTbodys = mainTable.querySelectorAll("tbody");
  oldTbodys.forEach((tb) => tb.remove());
  const tbody = document.createElement("tbody");

  brands.forEach((brand) => {
    const row = document.createElement("tr");
    row.classList.add("py-1");

    row.append(makeCol(brand.id));
    row.append(makeCol(brand.name));
    row.append(makeButtons(brand));

    tbody.append(row);
  });
  mainTable.append(tbody);
}

async function getBrands() {
  const data = await fetchData("http://localhost:3000/brands");
  if (data.statuscode === 200) {
    const brands = [];
    data.data.brands.forEach((brand) => {
      const instance = new Brand(brand);
      brands.push(instance);
    });
    renderBrands(brands);
  }
}

const createBtn = document.getElementById("new-brand");
if (createBtn) {
  createBtn.addEventListener("click", () => {
    showModal(new Brand({}), "create");
  });
}

getBrands();
