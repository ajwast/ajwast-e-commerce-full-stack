import { fetchData, makeCol } from "./utils.js";
import { makeField } from "./form-helpers.js";
import { showModal } from "./modal.js";

class Category {
  constructor(object) {
    this.id = object.id || null;
    this.name = object.name || "";
    this.endpoint = "http://localhost:3000/categories";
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

function makeButtons(category) {
  const col = document.createElement("td");

  const editButton = document.createElement("button");
  editButton.setAttribute("type", "button");
  editButton.setAttribute("class", "btn btn-primary me-2");
  editButton.innerText = "Edit";
  editButton.addEventListener("click", () => {
    showModal(category, "edit");
  });

  const deleteButton = document.createElement("button");
  deleteButton.setAttribute("type", "button");
  deleteButton.setAttribute("class", "btn btn-danger");
  deleteButton.innerText = "Delete";
  deleteButton.addEventListener("click", () => {
    showModal(category, "delete");
  });

  col.append(editButton, deleteButton);
  return col;
}

function renderCategories(categories) {
  const oldTbodys = mainTable.querySelectorAll("tbody");
  oldTbodys.forEach((tb) => tb.remove());
  const tbody = document.createElement("tbody");

  categories.forEach((category) => {
    const row = document.createElement("tr");
    row.classList.add("py-1");

    row.append(makeCol(category.id));
    row.append(makeCol(category.name));
    row.append(makeButtons(category));

    tbody.append(row);
  });
  mainTable.append(tbody);
}

async function getCategories() {
  const data = await fetchData("http://localhost:3000/categories");
  if (data.statuscode === 200) {
    const categories = [];
    data.data.categories.forEach((category) => {
      const instance = new Category(category);
      categories.push(category);
    });
    categories.sort((a, b) => a.id - b.id);
    renderCategories(categories);
  }
}

const createBtn = document.getElementById("new-category");
if (createBtn) {
  createBtn.addEventListener("click", () => {
    showModal(new Category({}), "create");
  });
}

getCategories();
