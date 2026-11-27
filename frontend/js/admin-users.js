import { api } from "./api.js";
import { h, showMessage } from "./dom.js";
import { redirectForAccess, roleLabels, setupNavigation } from "./navigation.js";
import { Session } from "./session.js";

const form = document.querySelector(".users-toolbar");
const main = document.querySelector("main");
const table = main.querySelector(".users-table-wrap");
const rows = table.querySelector("tbody");
const total = document.getElementById("users-total");
const loadMessage = document.getElementById("users-load-message");
const message = document.getElementById("users-message");
const dateFormat = new Intl.DateTimeFormat("es-SV");
const roleStyles = { buyer: "cliente", seller: "vendedor" };

async function loadUsers() {
  if (!Session.get()?.token) {
    location.replace("Login.html");
    return;
  }

  const button = form.querySelector("button");
  if (button.disabled) return;
  button.disabled = true;
  try {
    const params = new URLSearchParams(new FormData(form));
    const users = await api(`/admin/users?${params}`, { auth: true });
    rows.replaceChildren(...users.map((user) => h("tr", {},
      h("td", { class: "user-identity" }, h("strong", {}, user.username)),
      h("td", { class: "user-email" }, user.email),
      h("td", {}, h("span", { class: `role-badge ${roleStyles[user.role] || ""}` }, roleLabels[user.role])),
      h("td", {}, user.createdAt ? dateFormat.format(new Date(user.createdAt)) : "—"))));
    total.textContent = users.length;
    table.hidden = !users.length;
    showMessage(message, users.length ? "" : "No hay usuarios que coincidan con la búsqueda.");
    showMessage(loadMessage);
    main.hidden = false;
  } catch (error) {
    if ([401, 403].includes(error.status)) main.hidden = true;
    redirectForAccess(error);
    showMessage(main.hidden ? loadMessage : message, error.message);
  } finally {
    button.disabled = false;
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  loadUsers();
});

setupNavigation();
loadUsers();
