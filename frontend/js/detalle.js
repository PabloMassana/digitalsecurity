import { api } from "./api.js";
import { h, showMessage } from "./dom.js";
import { canEditMovie, paintPoster } from "./movie-display.js";
import { currentUser, redirectForAccess, setListCount, setupNavigation } from "./navigation.js";

const id = new URLSearchParams(location.search).get("id");
const message = document.getElementById("detail-message");

setupNavigation({ loadFavorites: false });

async function setupActions(movie) {
  const favorite = document.getElementById("fav");
  const edit = document.getElementById("edit-movie");
  const status = document.getElementById("favorite-message");
  const user = await currentUser();

  if (canEditMovie(user, movie)) {
    edit.href = `movie-update.html?id=${encodeURIComponent(movie.id)}`;
    edit.hidden = false;
  }
  if (!user) {
    favorite.textContent = "Inicia sesión para guardar";
    favorite.addEventListener("click", () => { location.href = "Login.html"; });
    favorite.disabled = false;
    return;
  }

  const favorites = await api("/favorites", { auth: true });
  let saved = favorites.some((item) => item.id === movie.id);
  let count = favorites.length;

  function updateFavorite() {
    favorite.textContent = saved ? "Quitar de mi lista" : "Guardar en mi lista";
    favorite.classList.toggle("saved", saved);
    favorite.setAttribute("aria-pressed", String(saved));
    setListCount(count);
  }

  updateFavorite();
  favorite.disabled = false;
  favorite.addEventListener("click", async () => {
    favorite.disabled = true;
    showMessage(status);
    try {
      await api(`/favorites/${encodeURIComponent(movie.id)}`, { method: saved ? "DELETE" : "PUT", auth: true });
      saved = !saved;
      count += saved ? 1 : -1;
      updateFavorite();
    } catch (error) {
      redirectForAccess(error);
      showMessage(status, error.message);
    } finally {
      favorite.disabled = false;
    }
  });
}

try {
  if (!id) throw new Error("Selecciona una película del catálogo.");
  const movie = await api(`/movies/${encodeURIComponent(id)}`);
  document.title = `${movie.title} | Videoclub Nocturno`;
  document.getElementById("movie-title").textContent = movie.title;
  document.getElementById("movie-tagline").textContent = movie.tagline;
  document.querySelector(".poster-rating").textContent = movie.rating;
  document.querySelector(".poster-rating").hidden = !movie.rating;
  document.getElementById("movie-meta").replaceChildren(...[movie.year, movie.genre, movie.runtime].filter(Boolean).map((text) => h("span", {}, text)));
  document.querySelector(".synopsis").textContent = movie.synopsis || movie.description;
  document.querySelector(".cast").replaceChildren(...movie.cast.map((person) => h("span", {}, person)));
  paintPoster(document.querySelector(".detail-poster"), movie);
  document.getElementById("layout").hidden = false;
  showMessage(message);
  setupActions(movie).catch((error) => {
    redirectForAccess(error);
    showMessage(document.getElementById("favorite-message"), error.message);
  });
} catch (error) {
  showMessage(message, error.message);
}
