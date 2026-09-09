async function checkAdmin() {
  const token = localStorage.getItem("token");
  if (!token) {
    window.location.href = "/";
    return;
  }

  try {
    const res = await fetch("http://localhost:3000/auth", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (res.ok) {
      const data = await res.json();
      if (data.statuscode === 200) {
        return;
      }
    }
    window.location.href = "/";
  } catch (e) {
    console.error("Admin validation error:", e);
    window.location.href = "/";
  }
}

checkAdmin();
