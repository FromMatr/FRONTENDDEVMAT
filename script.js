/*
  MovieReview Hub
  Este archivo controla la interacción del sitio:
  - Renderiza películas en pantalla.
  - Manipula el DOM.
  - Aplica búsqueda y filtros.
  - Muestra detalles en un modal.
  - Guarda favoritas en localStorage.
  - Guarda comentarios en localStorage.
*/

// Base de datos local simulada de películas
const movies = [
  {
    id: 1,
    title: "Horizonte Galáctico",
    date: "2026-03-14",
    genre: "Ciencia ficción",
    duration: "132 minutos",
    rating: 4.7,
    actors: ["Laura Méndez", "Carlos Ríos", "Andrés Torres"],
    image: "https://picsum.photos/seed/galaxia/900/600",
    synopsis:
      "Una tripulación viaja a los límites de la galaxia para descubrir una señal desconocida que podría cambiar el futuro de la humanidad.",
    review:
      "Una película visualmente atractiva, con una historia interesante y buenos efectos especiales. Su ritmo es constante y mantiene la atención del espectador."
  },
  {
    id: 2,
    title: "Ciudad en Silencio",
    date: "2026-02-02",
    genre: "Suspenso",
    duration: "118 minutos",
    rating: 4.4,
    actors: ["Mariana López", "Felipe Vargas", "Diana Cruz"],
    image: "https://picsum.photos/seed/suspenso/900/600",
    synopsis:
      "Una periodista investiga una serie de desapariciones en una ciudad donde nadie parece querer hablar.",
    review:
      "El ambiente oscuro y la tensión narrativa hacen que esta película sea ideal para quienes disfrutan el misterio y el suspenso."
  },
  {
    id: 3,
    title: "El Último Tren",
    date: "2025-12-20",
    genre: "Drama",
    duration: "105 minutos",
    rating: 4.1,
    actors: ["Julián Castro", "Sofía Peña", "Mateo Herrera"],
    image: "https://picsum.photos/seed/tren/900/600",
    synopsis:
      "Dos desconocidos se encuentran en un viaje nocturno y comparten historias que cambiarán sus vidas.",
    review:
      "Un drama humano, sencillo y emotivo. Destaca por sus diálogos y por la evolución de sus personajes principales."
  },
  {
    id: 4,
    title: "Furia Urbana",
    date: "2026-01-10",
    genre: "Acción",
    duration: "126 minutos",
    rating: 4.5,
    actors: ["Ricardo Molina", "Camila Duarte", "Esteban León"],
    image: "https://picsum.photos/seed/accion/900/600",
    synopsis:
      "Un exagente debe proteger a su familia mientras enfrenta una red criminal que controla la ciudad.",
    review:
      "Tiene escenas de acción bien construidas, persecuciones intensas y una narrativa directa. Es una opción entretenida para los amantes del género."
  },
  {
    id: 5,
    title: "Mundos de Papel",
    date: "2025-11-05",
    genre: "Animación",
    duration: "96 minutos",
    rating: 4.8,
    actors: ["Voces de Ana Salazar", "Tomás Gil", "Valeria Soto"],
    image: "https://picsum.photos/seed/animacion/900/600",
    synopsis:
      "Una niña descubre que sus dibujos tienen vida y debe proteger un mundo imaginario creado por ella misma.",
    review:
      "Una película familiar con una propuesta visual creativa, mensaje positivo y una historia llena de imaginación."
  },
  {
    id: 6,
    title: "Código Aurora",
    date: "2026-04-01",
    genre: "Ciencia ficción",
    duration: "140 minutos",
    rating: 4.9,
    actors: ["Natalia Gómez", "Iván Torres", "Samuel Pardo"],
    image: "https://picsum.photos/seed/aurora/900/600",
    synopsis:
      "Una inteligencia artificial experimental despierta y empieza a cuestionar las decisiones de sus creadores.",
    review:
      "Una propuesta moderna que mezcla tecnología, ética y ciencia ficción. Su historia invita a reflexionar sobre el futuro de la inteligencia artificial."
  }
];

// Variables de estado
let currentMovieId = null;
let favorites = JSON.parse(localStorage.getItem("movieFavorites")) || [];
let comments = JSON.parse(localStorage.getItem("movieComments")) || {};

// Elementos del DOM
const moviesGrid = document.getElementById("moviesGrid");
const searchInput = document.getElementById("searchInput");
const genreFilter = document.getElementById("genreFilter");
const ratingFilter = document.getElementById("ratingFilter");
const sortSelect = document.getElementById("sortSelect");
const clearFiltersBtn = document.getElementById("clearFiltersBtn");
const resultCounter = document.getElementById("resultCounter");
const emptyState = document.getElementById("emptyState");

const favoriteList = document.getElementById("favoriteList");
const emptyFavorites = document.getElementById("emptyFavorites");

const detailImage = document.getElementById("detailImage");
const detailTitle = document.getElementById("detailTitle");
const detailDate = document.getElementById("detailDate");
const detailGenre = document.getElementById("detailGenre");
const detailDuration = document.getElementById("detailDuration");
const detailActors = document.getElementById("detailActors");
const detailRating = document.getElementById("detailRating");
const detailSynopsis = document.getElementById("detailSynopsis");
const detailReview = document.getElementById("detailReview");
const favoriteButton = document.getElementById("favoriteButton");

const commentForm = document.getElementById("commentForm");
const userNameInput = document.getElementById("userNameInput");
const commentInput = document.getElementById("commentInput");
const commentsList = document.getElementById("commentsList");

// Evento principal cuando el documento ya está cargado
document.addEventListener("DOMContentLoaded", () => {
  applyFilters();
  renderFavorites();

  searchInput.addEventListener("input", applyFilters);
  genreFilter.addEventListener("change", applyFilters);
  ratingFilter.addEventListener("change", applyFilters);
  sortSelect.addEventListener("change", applyFilters);

  clearFiltersBtn.addEventListener("click", clearFilters);

  favoriteButton.addEventListener("click", () => {
    if (currentMovieId !== null) {
      toggleFavorite(currentMovieId);
      updateFavoriteButton(currentMovieId);
      applyFilters();
      renderFavorites();
    }
  });

  commentForm.addEventListener("submit", saveComment);
});

// Función para evitar inyección de HTML en comentarios o textos dinámicos
function escapeHTML(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// Formatea la fecha para mostrarla en español
function formatDate(dateText) {
  const date = new Date(dateText + "T00:00:00");

  return date.toLocaleDateString("es-CO", {
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}

// Aplica búsqueda, filtros y ordenamiento
function applyFilters() {
  const searchValue = searchInput.value.toLowerCase().trim();
  const selectedGenre = genreFilter.value;
  const minimumRating = parseFloat(ratingFilter.value);
  const selectedSort = sortSelect.value;

  let filteredMovies = movies.filter((movie) => {
    const matchesSearch =
      movie.title.toLowerCase().includes(searchValue) ||
      movie.synopsis.toLowerCase().includes(searchValue) ||
      movie.actors.join(" ").toLowerCase().includes(searchValue);

    const matchesGenre =
      selectedGenre === "todos" || movie.genre === selectedGenre;

    const matchesRating = movie.rating >= minimumRating;

    return matchesSearch && matchesGenre && matchesRating;
  });

  filteredMovies = sortMovies(filteredMovies, selectedSort);

  renderMovies(filteredMovies);
}

// Ordena las películas según el criterio seleccionado
function sortMovies(movieList, sortType) {
  const sortedList = [...movieList];

  if (sortType === "recientes") {
    sortedList.sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  if (sortType === "antiguas") {
    sortedList.sort((a, b) => new Date(a.date) - new Date(b.date));
  }

  if (sortType === "mejorCalificadas") {
    sortedList.sort((a, b) => b.rating - a.rating);
  }

  if (sortType === "titulo") {
    sortedList.sort((a, b) => a.title.localeCompare(b.title));
  }

  return sortedList;
}

// Renderiza las tarjetas de películas en el DOM
function renderMovies(movieList) {
  moviesGrid.innerHTML = "";

  resultCounter.textContent = `Resultados encontrados: ${movieList.length}`;

  if (movieList.length === 0) {
    emptyState.classList.remove("d-none");
    return;
  }

  emptyState.classList.add("d-none");

  movieList.forEach((movie) => {
    const isFavorite = favorites.includes(movie.id);

    const movieColumn = document.createElement("div");

    // Clases responsive de Bootstrap:
    // col-12: móviles menores a 576px
    // col-sm-6: tablets desde 576px
    // col-md-4: escritorio desde 768px
    movieColumn.className = "col-12 col-sm-6 col-md-4";

    movieColumn.innerHTML = `
      <article class="card movie-card shadow-sm" data-id="${movie.id}">
        <img
          src="${movie.image}"
          class="movie-img"
          alt="Imagen de la película ${escapeHTML(movie.title)}"
          loading="lazy"
        />

        <div class="card-body d-flex flex-column">
          <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
            <h3 class="h5 fw-bold mb-0">${escapeHTML(movie.title)}</h3>
            <span class="badge text-bg-warning">${movie.rating.toFixed(1)}</span>
          </div>

          <p class="mb-1">
            <span class="badge genre-badge">${escapeHTML(movie.genre)}</span>
          </p>

          <p class="text-muted small mb-2">
            Estreno: ${formatDate(movie.date)}
          </p>

          <p class="card-synopsis">${escapeHTML(movie.synopsis)}</p>

          <div class="mt-auto d-flex gap-2">
            <button
              class="btn btn-primary btn-sm flex-fill"
              data-action="detail"
              data-id="${movie.id}"
            >
              Ver detalle
            </button>

            <button
              class="btn ${isFavorite ? "btn-warning" : "btn-outline-warning"} btn-sm"
              data-action="favorite"
              data-id="${movie.id}"
              aria-label="Agregar o quitar favorita"
            >
              ${isFavorite ? "★" : "☆"}
            </button>
          </div>
        </div>
      </article>
    `;

    moviesGrid.appendChild(movieColumn);
  });

  addCardEvents();
}

// Asigna eventos a los botones y tarjetas generadas dinámicamente
function addCardEvents() {
  const actionButtons = document.querySelectorAll("[data-action]");

  actionButtons.forEach((button) => {
    button.addEventListener("click", (event) => {
      event.stopPropagation();

      const movieId = Number(button.dataset.id);
      const action = button.dataset.action;

      if (action === "detail") {
        openMovieDetail(movieId);
      }

      if (action === "favorite") {
        toggleFavorite(movieId);
        applyFilters();
        renderFavorites();
      }
    });
  });

  const cards = document.querySelectorAll(".movie-card");

  cards.forEach((card) => {
    card.addEventListener("click", () => {
      const movieId = Number(card.dataset.id);
      openMovieDetail(movieId);
    });
  });
}

// Abre el modal con el detalle de una película
function openMovieDetail(movieId) {
  const movie = movies.find((item) => item.id === movieId);

  if (!movie) {
    return;
  }

  currentMovieId = movie.id;

  detailImage.src = movie.image;
  detailImage.alt = `Imagen de la película ${movie.title}`;
  detailTitle.textContent = movie.title;
  detailDate.textContent = formatDate(movie.date);
  detailGenre.textContent = movie.genre;
  detailDuration.textContent = movie.duration;
  detailActors.textContent = movie.actors.join(", ");
  detailRating.textContent = movie.rating.toFixed(1);
  detailSynopsis.textContent = movie.synopsis;
  detailReview.textContent = movie.review;

  updateFavoriteButton(movie.id);
  renderComments(movie.id);

  const movieModal = new bootstrap.Modal(document.getElementById("movieModal"));
  movieModal.show();
}

// Agrega o elimina una película de favoritas
function toggleFavorite(movieId) {
  const exists = favorites.includes(movieId);

  if (exists) {
    favorites = favorites.filter((id) => id !== movieId);
  } else {
    favorites.push(movieId);
  }

  localStorage.setItem("movieFavorites", JSON.stringify(favorites));
}

// Actualiza el texto del botón de favoritas dentro del modal
function updateFavoriteButton(movieId) {
  const isFavorite = favorites.includes(movieId);

  favoriteButton.textContent = isFavorite
    ? "Quitar de favoritas"
    : "Agregar a favoritas";

  favoriteButton.className = isFavorite
    ? "btn btn-warning"
    : "btn btn-primary";
}

// Renderiza la lista de películas favoritas
function renderFavorites() {
  favoriteList.innerHTML = "";

  const favoriteMovies = movies.filter((movie) => favorites.includes(movie.id));

  if (favoriteMovies.length === 0) {
    emptyFavorites.classList.remove("d-none");
    return;
  }

  emptyFavorites.classList.add("d-none");

  favoriteMovies.forEach((movie) => {
    const favoriteColumn = document.createElement("div");
    favoriteColumn.className = "col-12 col-sm-6 col-md-4";

    favoriteColumn.innerHTML = `
      <div class="favorite-item">
        <h3 class="fw-bold">${escapeHTML(movie.title)}</h3>
        <p class="small text-muted mb-2">
          ${escapeHTML(movie.genre)} | ${formatDate(movie.date)}
        </p>
        <button
          class="btn btn-outline-primary btn-sm me-2"
          data-favorite-detail="${movie.id}"
        >
          Ver detalle
        </button>
        <button
          class="btn btn-outline-danger btn-sm"
          data-remove-favorite="${movie.id}"
        >
          Eliminar
        </button>
      </div>
    `;

    favoriteList.appendChild(favoriteColumn);
  });

  addFavoriteEvents();
}

// Eventos para botones de la sección favoritas
function addFavoriteEvents() {
  const detailButtons = document.querySelectorAll("[data-favorite-detail]");
  const removeButtons = document.querySelectorAll("[data-remove-favorite]");

  detailButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const movieId = Number(button.dataset.favoriteDetail);
      openMovieDetail(movieId);
    });
  });

  removeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const movieId = Number(button.dataset.removeFavorite);
      toggleFavorite(movieId);
      applyFilters();
      renderFavorites();
    });
  });
}

// Guarda comentarios en localStorage
function saveComment(event) {
  event.preventDefault();

  if (currentMovieId === null) {
    return;
  }

  const userName = userNameInput.value.trim();
  const commentText = commentInput.value.trim();

  if (userName === "" || commentText === "") {
    return;
  }

  const newComment = {
    name: userName,
    text: commentText,
    date: new Date().toLocaleString("es-CO")
  };

  if (!comments[currentMovieId]) {
    comments[currentMovieId] = [];
  }

  comments[currentMovieId].push(newComment);

  localStorage.setItem("movieComments", JSON.stringify(comments));

  commentForm.reset();
  renderComments(currentMovieId);
}

// Renderiza los comentarios de una película
function renderComments(movieId) {
  commentsList.innerHTML = "";

  const movieComments = comments[movieId] || [];

  if (movieComments.length === 0) {
    commentsList.innerHTML = `
      <div class="alert alert-secondary">
        Esta película aún no tiene comentarios. Sé el primero en opinar.
      </div>
    `;
    return;
  }

  movieComments.forEach((comment) => {
    const commentBox = document.createElement("div");
    commentBox.className = "comment-box";

    commentBox.innerHTML = `
      <strong>${escapeHTML(comment.name)}</strong>
      <small class="d-block">${escapeHTML(comment.date)}</small>
      <p class="mb-0 mt-2">${escapeHTML(comment.text)}</p>
    `;

    commentsList.appendChild(commentBox);
  });
}

// Limpia todos los filtros del formulario
function clearFilters() {
  searchInput.value = "";
  genreFilter.value = "todos";
  ratingFilter.value = "0";
  sortSelect.value = "recientes";

  applyFilters();
}