import { fetchData, makeCol } from "./utils.js";
import { makeField, makeDropDown } from "./form-helpers.js";
import { showModal } from "./modal.js";

async function getRoles() {
  const data = await fetchData("http://localhost:3000/roles");
  return data.data.roles;
}

class User {
  constructor(object) {
    this.id = object.id || null;
    this.username = object.username || "";
    this.email = object.email || "";
    this.firstname = object.firstname || "";
    this.surname = object.surname || "";
    this.address = object.address || "";
    this.city = object.city || "";
    this.phone = object.phone || "";
    this.roleId = object.roleId || 2;
    this.endpoint = "http://localhost:3000/auth/users";
  }

  get name() {
    return this.username;
  }

  async buildFields(form) {
    const usernameInput = makeField("Username", this.username, form);
    const emailInput = makeField("Email", this.email, form);
    const fNameInput = makeField("First Name", this.firstname, form);
    const sNameInput = makeField("Surname", this.surname, form);
    const addressInput = makeField("Address", this.address, form);
    const cityInput = makeField("City", this.city, form);
    const phoneInput = makeField("Phone", this.phone, form);

    const roles = await getRoles();
    const roleLabel = document.createElement("label");
    roleLabel.innerText = "Role";
    const roleInput = await makeDropDown(roles, "Role", this.roleId);
    form.append(roleLabel, roleInput);

    return {
      usernameInput,
      emailInput,
      fNameInput,
      sNameInput,
      addressInput,
      cityInput,
      phoneInput,
      roleInput,
    };
  }

  getPayload(inputs) {
    return {
      id: this.id,
      username: inputs.usernameInput.value,
      email: inputs.emailInput.value,
      firstname: inputs.fNameInput.value,
      surname: inputs.sNameInput.value,
      address: inputs.addressInput.value,
      city: inputs.cityInput.value,
      phone: inputs.phoneInput.value,
      roleId: inputs.roleInput.value,
    };
  }
}

const mainTable = document.getElementById("main-table");

function makeButtons(user) {
  const col = document.createElement("td");

  const editButton = document.createElement("button");
  editButton.setAttribute("type", "button");
  editButton.setAttribute("class", "btn btn-primary me-2");
  editButton.innerText = "Edit";
  editButton.addEventListener("click", () => {
    showModal(user, "edit");
  });

  const deleteButton = document.createElement("button");
  deleteButton.setAttribute("type", "button");
  deleteButton.setAttribute("class", "btn btn-danger");
  deleteButton.innerText = "Delete";
  deleteButton.addEventListener("click", () => {
    showModal(user, "delete");
  });

  col.append(editButton, deleteButton);
  return col;
}

function renderUsers(users) {
  const oldTbodys = mainTable.querySelectorAll("tbody");
  oldTbodys.forEach((tb) => tb.remove());
  const tbody = document.createElement("tbody");

  users.forEach((user) => {
    const row = document.createElement("tr");
    row.classList.add("py-1");

    row.append(makeCol(user.id));
    row.append(makeCol(user.username));
    row.append(makeCol(user.roleId == 1 ? "Admin" : "User"));
    row.append(makeCol(user.firstname));
    row.append(makeCol(user.surname));
    row.append(makeCol(user.email));
    row.append(makeCol(user.address));
    row.append(makeCol(user.city));
    row.append(makeCol(user.phone));
    row.append(makeButtons(user));

    tbody.append(row);
  });
  mainTable.append(tbody);
}

async function getUsers() {
  const data = await fetchData("http://localhost:3000/auth/users");
  if (data.statuscode === 200) {
    const users = [];
    data.data.users.forEach((user) => {
      const instance = new User(user);
      users.push(instance);
    });

    users.sort((a, b) => a.id - b.id);
    renderUsers(users);
  }
}

getUsers();
