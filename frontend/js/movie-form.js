import { api } from "./api.js";
import { onSubmit, showMessage } from "./dom.js";
import { canEditMovie, detailUrl, paintPoster } from "./movie-display.js";
import { redirectForAccess, requireUser, setupNavigation } from "./navigation.js";

const form = document.querySelector(".movie-form");
const loadMessage = document.getElementById("movie-load-message");
const message = form.querySelector(".auth-error");
const editing = form.hasAttribute("data-edit");
const id = new URLSearchParams(location.search).get("id");
const endpoint = editing ? `/movies/${encodeURIComponent(id)}` : "/movies";
const fields = form.elements;

function fillForm(movie) {
  for (const name of ["title", "year", "runtime", "genre", "rating", "tagline", "synopsis"]) {
    const field = fields.namedItem(name);
    const value = movie[name];
    if (field instanceof HTMLSelectElement && value && !Array.from(field.options).some((option) => option.value === value)) {
      field.add(new Option(value, value));
    }
    field.value = value;
  }
  fields.namedItem("cast").value = movie.cast.join(", ");
  for (const color of fields.namedItem("color")) color.checked = color.value === movie.color;

  document.querySelector(".back-button").href = detailUrl(movie.id);
  document.querySelector(".cancel-link").href = detailUrl(movie.id);
  document.querySelector(".tape-preview h2").textContent = movie.title;
  document.querySelector(".tape-preview .year-stamp").textContent = movie.year;
  paintPoster(document.querySelector(".sleeve-art"), movie);
}

setupNavigation();

try {
  const user = await requireUser(["seller", "admin"]);
  if (user) {
    fields.namedItem("year").max = new Date().getFullYear() + 2;
    if (editing) {
      if (!id) throw new Error("Selecciona una película para editar.");
      const movie = await api(endpoint);
      if (!canEditMovie(user, movie)) {
        location.replace(detailUrl(movie.id));
        throw new Error("Solo puedes editar tus propias películas.");
      }
      fillForm(movie);
    }
    form.hidden = false;
    showMessage(loadMessage);

    onSubmit(form, message, async (body) => {
      const image = body.get("image");
      if (!image.name) body.delete("image");
      else if (image.size > 2 * 1024 * 1024) throw new Error("La imagen no puede superar 2 MB.");
      body.set("cast", JSON.stringify(body.get("cast").split(",").map((name) => name.trim()).filter(Boolean)));

      try {
        const { movie } = await api(endpoint, { method: editing ? "PUT" : "POST", body, auth: true });
        location.href = detailUrl(movie.id);
      } catch (error) {
        redirectForAccess(error);
        throw error;
      }
    });
  }
} catch (error) {
  showMessage(loadMessage, error.message);
}
