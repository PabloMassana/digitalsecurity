import { api } from "./api.js";
import { h, showMessage } from "./dom.js";
import { movieCard } from "./movie-display.js";
import { redirectForAccess, requireUser, setListCount, setupNavigation } from "./navigation.js";

const grid = document.getElementById("favorites-grid");
const empty = document.querySelector(".tape-empty");
const message = document.getElementById("list-message");
let count;

function updateCount() {
  setListCount(count);
  empty.hidden = count !== 0;
}

function favoriteCard(movie) {
  const button = h("button", { type: "button", class: "primary-button", "aria-label": `Quitar ${movie.title} de mi lista` }, "Quitar de mi lista");
  const card = movieCard(movie, button);

  button.addEventListener("click", async () => {
    button.disabled = true;
    showMessage(message);
    try {
      await api(`/favorites/${encodeURIComponent(movie.id)}`, { method: "DELETE", auth: true });
      card.remove();
      count -= 1;
      updateCount();
    } catch (error) {
      redirectForAccess(error);
      showMessage(message, error.message);
      button.disabled = false;
    }
  });

  return card;
}

setupNavigation({ loadFavorites: false });

try {
  if (await requireUser()) {
    const favorites = await api("/favorites", { auth: true });
    count = favorites.length;
    grid.replaceChildren(...favorites.map(favoriteCard));
    updateCount();
    showMessage(message);
  }
} catch (error) {
  redirectForAccess(error);
  showMessage(message, error.message);
}
