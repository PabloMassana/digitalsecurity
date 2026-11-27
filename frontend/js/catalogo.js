import { api } from "./api.js";
import { showMessage } from "./dom.js";
import { movieCard } from "./movie-display.js";
import { currentUser, setupNavigation } from "./navigation.js";

const grid = document.getElementById("movie-grid");
const search = document.getElementById("movie-search");
const genre = document.getElementById("genre-filter");
const count = document.getElementById("movie-count");
const message = document.getElementById("empty-results");
const decades = document.querySelectorAll("[data-decade]");

let movies;
let decade = "all";

function render() {
  if (!movies) return;
  const query = search.value.trim().toLowerCase();
  const filtered = movies.filter((movie) => {
    const matchesQuery = `${movie.title} ${movie.genre}`.toLowerCase().includes(query);
    const matchesGenre = !genre.value || movie.genre === genre.value;
    const matchesDecade = decade === "all" || Math.floor(movie.year / 10) * 10 === Number(decade);
    return matchesQuery && matchesGenre && matchesDecade;
  });
  grid.replaceChildren(...filtered.map((movie) => movieCard(movie)));
  count.textContent = `${filtered.length} ${filtered.length === 1 ? "película" : "películas"}`;
  showMessage(message, filtered.length ? "" : "No hay películas que coincidan con los filtros.");
}

search.addEventListener("input", render);
genre.addEventListener("change", render);
for (const button of decades) {
  button.addEventListener("click", () => {
    decade = button.dataset.decade;
    for (const choice of decades) choice.setAttribute("aria-pressed", String(choice === button));
    render();
  });
}

setupNavigation();
currentUser().then((user) => {
  document.getElementById("create-movie").hidden = !["seller", "admin"].includes(user?.role);
}).catch(() => {});

try {
  movies = await api("/movies");
  const genres = [...new Set(movies.map((movie) => movie.genre))].sort((a, b) => a.localeCompare(b, "es"));
  for (const name of genres) genre.add(new Option(name, name));
  render();
} catch (error) {
  showMessage(message, error.message);
}
