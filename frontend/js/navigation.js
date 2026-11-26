import { api } from "./api.js";
import { Session } from "./session.js";

export const roleLabels = { buyer: "Cliente", seller: "Vendedor", admin: "Administrador" };

let userRequest;

export function currentUser() {
  const token = Session.get()?.token;
  if (!token) return Promise.resolve(null);

  userRequest ??= api("/auth/me", { auth: true }).then((user) => {
    if (Session.get()?.token !== token) return null;
    Session.set({ token, user });
    return user;
  }).catch((error) => {
    userRequest = null;
    if (error.status !== 401) throw error;
    return null;
  });
  return userRequest;
}

export async function requireUser(roles) {
  const user = await currentUser();
  if (!user) location.replace("Login.html");
  else if (roles && !roles.includes(user.role)) location.replace("Catalogo.html");
  else return user;
  return null;
}

export function redirectForAccess(error) {
  if (error.status === 401) location.replace("Login.html");
  else if (error.status === 403) location.replace("Catalogo.html");
}

export function setListCount(count) {
  const counter = document.getElementById("list-count");
  if (counter) counter.textContent = ` (${count})`;
}

export async function setupNavigation({ loadFavorites = true } = {}) {
  const link = document.querySelector("[data-session-link]");
  if (!link) return;

  const updateLink = () => {
    link.textContent = Session.get()?.token ? "Salir" : "Entrar";
  };
  updateLink();
  link.addEventListener("click", () => Session.clear());

  try {
    const user = await currentUser();
    if (!user) return;
    document.querySelector("[data-profile-link]").hidden = false;
    document.querySelector("[data-admin-link]").hidden = user.role !== "admin";
    if (loadFavorites && document.getElementById("list-count")) {
      const favorites = await api("/favorites", { auth: true });
      setListCount(favorites.length);
    }
  } catch (error) {
    if (error.status === 401) {
      document.querySelector("[data-profile-link]").hidden = true;
      document.querySelector("[data-admin-link]").hidden = true;
    }
  } finally {
    updateLink();
  }
}
