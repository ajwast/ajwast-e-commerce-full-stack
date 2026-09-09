export function makeField(labelContent, value, form) {
  const label = document.createElement("label");
  label.innerText = labelContent;
  const input = document.createElement("input");
  input.value = value;
  input.classList.add("form-control", "mb-2");
  form.append(label, input);
  return input;
}

export async function makeDropDown(data, name, value) {
  const dropDown = document.createElement("select");
  dropDown.id = name;
  dropDown.classList.add("form-select", "mb-2");
  data.forEach((element) => {
    const item = document.createElement("option");
    item.innerText = element.name;
    item.value = element.id;
    if (element.name === value || element.id == value) {
      item.selected = true;
    }
    dropDown.append(item);
  });

  return dropDown;
}
