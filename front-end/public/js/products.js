import { fetchData, makeCol } from "./utils.js";
import { makeField, makeDropDown } from "./form-helpers.js";
import { showModal } from "./modal.js";

async function getBrands() {
  const data = await fetchData("http://localhost:3000/brands");
  return data.data.brands;
}

async function getCategories() {
  const data = await fetchData("http://localhost:3000/categories");
  return data.data.categories;
}

class Product {
  constructor(object) {
    this.id = object.id || null;
    this.name = object.name || "";
    this.description = object.description || "";
    this.price = object.price || "";
    this.quantity = object.quantity || "";
    this.imgurl = object.imgurl || "";
    this.brand = object.brand || "";
    this.category = object.category || "";
    this.brandId = object.brandId || null;
    this.categoryId = object.categoryId || null;
    this.isDeleted = object.isDeleted || 0;
    this.createdAt = object.createdAt || null;
    this.endpoint = "http://localhost:3000/products";
  }

  async buildFields(form) {
    const nameInput = makeField("Name", this.name, form);
    const descInput = makeField("Description", this.description, form);
    const priceInput = makeField("Price", this.price, form);
    const quantityInput = makeField("Quantity", this.quantity, form);
    const imgInput = makeField("Image URL", this.imgurl, form);

    const brands = await getBrands();
    const brandLabel = document.createElement("label");
    brandLabel.innerText = "Brands";
    const brandsDropDown = await makeDropDown(
      brands,
      "brand",
      this.brandId || this.brand,
    );
    form.append(brandLabel, brandsDropDown);

    const categories = await getCategories();
    const catLabel = document.createElement("label");
    catLabel.innerText = "Category";
    const catsDropDown = await makeDropDown(
      categories,
      "category",
      this.categoryId || this.category,
    );
    form.append(catLabel, catsDropDown);

    return {
      nameInput,
      descInput,
      priceInput,
      quantityInput,
      imgInput,
      brandsDropDown,
      catsDropDown,
    };
  }

  getPayload(inputs) {
    return {
      name: inputs.nameInput.value,
      description: inputs.descInput.value,
      price: inputs.priceInput.value,
      quantity: inputs.quantityInput.value,
      imgurl: inputs.imgInput.value,
      brandId: inputs.brandsDropDown.value,
      categoryId: inputs.catsDropDown.value,
    };
  }
}

const mainTable = document.getElementById("main-table");

function makeButtons(product) {
  const col = document.createElement("td");

  const editButton = document.createElement("button");
  editButton.setAttribute("type", "button");
  editButton.setAttribute("class", "btn btn-primary me-2");
  editButton.innerText = "Edit";

  editButton.addEventListener("click", () => {
    showModal(product, "edit");
  });

  const deleteButton = document.createElement("button");
  deleteButton.setAttribute("type", "button");
  deleteButton.setAttribute("class", "btn btn-danger");
  deleteButton.innerText = "Delete";

  deleteButton.addEventListener("click", () => {
    showModal(product, "delete");
  });

  col.append(editButton, deleteButton);
  return col;
}

function renderProducts(products) {
  const oldTbodys = mainTable.querySelectorAll("tbody");
  oldTbodys.forEach((tb) => tb.remove());
  const tbody = document.createElement("tbody");

  products.forEach((product) => {
    const row = document.createElement("tr");
    row.classList.add("py-1");
    if (product.isDeleted) {
      row.classList.add("table-danger");
    }

    row.append(makeCol(product.id));

    const nameCol = makeCol(product.name);
    nameCol.style.maxWidth = "3rem";
    row.append(nameCol);

    const descCol = makeCol(product.description);
    descCol.style.maxWidth = "7rem";
    row.append(descCol);

    row.append(makeCol(product.quantity));
    row.append(makeCol(product.price));
    row.append(makeCol(product.brand));
    row.append(makeCol(product.category));

    const imgCol = document.createElement("td");
    const img = document.createElement("img");
    img.src = product.imgurl;
    img.height = "80";
    img.classList.add("col");
    imgCol.append(img);
    row.append(imgCol);

    row.append(makeCol(product.isDeleted === 0 ? "Yes" : "No"));

    const formatDate = new Date(product.createdAt);
    row.append(makeCol(formatDate.toISOString().split("T")[0]));

    row.append(makeButtons(product));

    tbody.append(row);
  });
  mainTable.append(tbody);
}

async function getProducts() {
  const data = await fetchData("http://localhost:3000/products");
  console.log(data.data.data);
  if (data.statuscode === 200) {
    const products = [];
    data.data.data.forEach((product) => {
      const instance = new Product(product);
      products.push(instance);
    });

    products.sort((a, b) => a.id - b.id);
    renderProducts(products);
  }
}

const search = document.querySelector("#search-container form");
if (search) {
  search.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.querySelector("#name-input").value;
    const brandId = document.querySelector("#brand-input").value;
    const categoryId = document.querySelector("#cat-input").value;

    const token = localStorage.getItem("token");
    const res = await fetch("http://localhost:3000/search", {
      method: "POST",
      headers: {
        "Content-type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name, brandId, categoryId }),
    });
    const data = await res.json();
    if (data.statuscode === 200) {
      const products = [];
      data.data.products.forEach((product) => {
        const instance = new Product(product);
        products.push(product);
      });

      renderProducts(products);
    }
  });
}

const createBtn = document.getElementById("new-product");
if (createBtn) {
  createBtn.addEventListener("click", () => {
    showModal(new Product({}), "create");
  });
}

getProducts();
