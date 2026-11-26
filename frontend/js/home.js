import { api } from "./api.js";
import { h, showMessage } from "./dom.js";
import { detailUrl, paintPoster } from "./movie-display.js";
import { setupNavigation } from "./navigation.js";

const byId = (id) => document.getElementById(id);
const message = byId("featured-message");

setupNavigation();

try {
  const movies = (await api("/movies")).slice(0, 6);
  if (movies.length) {
    let index = 0;
    const pad = (number) => String(number).padStart(2, "0");

    function render() {
      const movie = movies[index];
      paintPoster(byId("art"), movie);
      byId("year").textContent = movie.year;
      byId("num").textContent = "NUEVO INGRESO";
      byId("title").textContent = movie.title;
      byId("tagline").textContent = movie.tagline;
      byId("meta").replaceChildren(...[movie.genre, movie.runtime, movie.rating].filter(Boolean).map((text) => h("span", {}, text)));
      byId("synopsis").textContent = movie.synopsis || movie.description;
      byId("link").href = detailUrl(movie.id);
      byId("counter").textContent = `${pad(index + 1)} / ${pad(movies.length)}`;
    }

    function move(step) {
      index = (index + step + movies.length) % movies.length;
      render();
    }

    byId("prev").addEventListener("click", () => move(-1));
    byId("next").addEventListener("click", () => move(1));
    render();
    document.querySelector(".featured-vhs").hidden = false;
    document.querySelector(".carousel-controls").hidden = movies.length === 1;
    showMessage(message);
  } else {
    showMessage(message, "Todavía no hay películas en el catálogo.");
  }
} catch (error) {
  showMessage(message, error.message);
}
