const masterModal = document.getElementById("masterModal");

export function showModal(model, action) {
  const modalTitle = masterModal.querySelector(".modal-title");
  const modalBody = masterModal.querySelector(".modal-body");
  const modalFooter = masterModal.querySelector(".modal-footer");

  modalBody.innerHTML = "";
  modalFooter.innerHTML =
    '<button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>';

  if (action === "delete") {
    modalTitle.innerText = `Delete ${model.constructor.name}`;
    modalBody.textContent = `Are you sure you want to delete ${model.name || "this item"}?`;

    const confirmBtn = document.createElement("button");
    confirmBtn.type = "button";
    confirmBtn.className = "btn btn-danger";
    confirmBtn.innerText = "Delete";
    modalFooter.append(confirmBtn);

    confirmBtn.addEventListener("click", async () => {
      const token = localStorage.getItem("token");
      const res = await fetch(`${model.endpoint}/${model.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (data.statuscode === 200) {
        location.reload();
      } else {
        alert(data.data.result);
      }
    });
  } else if (action === "edit" || action === "create") {
    modalTitle.innerText = `${action === "edit" ? "Edit" : "Create"} ${model.constructor.name}`;
    const form = document.createElement("form");
    modalBody.append(form);

    model.buildFields(form).then((inputs) => {
      const saveBtn = document.createElement("button");
      saveBtn.type = "submit";
      saveBtn.className = "btn btn-primary mt-3";
      saveBtn.innerText = action === "edit" ? "Save Changes" : "Create";
      form.append(saveBtn);

      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const token = localStorage.getItem("token");
        const payload = model.getPayload(inputs);

        let url = model.endpoint;
        let method = action === "edit" ? "PUT" : "POST";

        if (action === "edit") {
          if (model.getEditUrl) {
            url = model.getEditUrl();
          } else {
            payload.id = model.id;
          }
        }

        const res = await fetch(url, {
          method: method,
          headers: {
            "Content-type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });

        const data = await res.json();
        if (data.statuscode === 200) {
          alert(data.data.result);
          location.reload();
        } else {
          alert(data.data.result);
        }
      });
    });
  }

  const bsModal = bootstrap.Modal.getOrCreateInstance(masterModal);
  bsModal.show();
}
