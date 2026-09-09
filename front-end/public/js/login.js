const form = document.querySelector("#login-form");

async function login(username, password) {
  const res = await fetch("http://localhost:3000/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  const data = await res.json();

  console.log(data.data);
  if (data.data.user) {
    localStorage.setItem("token", data.data.user.token);
    alert(data.data.result);
    window.location.href = "/admin/products";
    return;
  }

  alert(data.data.result);
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;
  login(username, password);
});
