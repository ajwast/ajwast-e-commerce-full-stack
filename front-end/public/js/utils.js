export async function fetchData(url) {
  const token = localStorage.getItem("token");
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();

  if (data.statuscode === 401) {
    alert(data.data.result);
    window.location.href = "/";
  }
  if (data.statuscode === 500) {
    alert(data.data.result);
  }

  return data;
}

export function makeCol(element) {
  const col = document.createElement("td");
  col.innerText = element;
  return col;
}
