import { api } from "./api.js";
import { onSubmit, showMessage } from "./dom.js";
import { redirectForAccess, requireUser, roleLabels, setupNavigation } from "./navigation.js";
import { Session } from "./session.js";

const form = document.querySelector(".edit-user-form");
const fields = form.elements;
const loadMessage = document.getElementById("profile-load-message");
const message = document.getElementById("profile-message");

function fillProfile(user) {
  fields.namedItem("username").value = user.username;
  fields.namedItem("email").value = user.email;
  fields.namedItem("currentPassword").value = "";
  fields.namedItem("currentPassword").required = false;
  fields.namedItem("password").value = "";
  document.getElementById("member-initials").textContent = user.username.slice(0, 2).toUpperCase();
  document.getElementById("member-name").textContent = user.username;
  document.getElementById("member-role").textContent = roleLabels[user.role];
}

fields.namedItem("password").addEventListener("input", (event) => {
  fields.namedItem("currentPassword").required = !!event.target.value;
});

setupNavigation();

try {
  const user = await requireUser();
  if (user) {
    fillProfile(user);
    form.closest(".edit-user-layout").hidden = false;
    showMessage(loadMessage);

    onSubmit(form, message, async (fields) => {
      const body = { username: fields.get("username"), email: fields.get("email") };
      if (fields.get("password")) {
        body.password = fields.get("password");
        body.currentPassword = fields.get("currentPassword");
      }

      try {
        const { user } = await api("/auth/me", { method: "PUT", auth: true, body });
        Session.set({ token: Session.get().token, user });
        fillProfile(user);
        showMessage(message, "Perfil actualizado.");
      } catch (error) {
        redirectForAccess(error);
        throw error;
      }
    });
  }
} catch (error) {
  showMessage(loadMessage, error.message);
}
