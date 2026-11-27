import { api } from "./api.js";
import { onSubmit } from "./dom.js";
import { Session } from "./session.js";

const form = document.querySelector(".auth-form");
const message = form.querySelector(".auth-error");

onSubmit(form, message, async (fields) => {
  const password = fields.get("password");
  if (form.id === "register-form") {
    const username = fields.get("username");
    const email = fields.get("email");
    await api("/auth/register", { method: "POST", body: { username, email, password } });
    location.href = "Login.html";
  } else {
    const username = fields.get("identifier");
    const { token, user } = await api("/auth/login", { method: "POST", body: { username, password } });
    Session.set({ token, user });
    location.href = "Catalogo.html";
  }
});
