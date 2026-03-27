import { useEffect, useMemo, useState } from "react";
import "./index.css";

const API_KEY = "bb1a7005f85a43b8e8278581db2f7fbf";
const BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_BASE = "https://image.tmdb.org/t/p/w500";

function MovieCard({ movie }) {
  const posterUrl = movie.poster_path
    ? `${IMAGE_BASE}${movie.poster_path}`
    : "https://via.placeholder.com/300x450?text=No+Image";

  return (
    <div className="movie-card">
      <img src={posterUrl} alt={movie.title} className="movie-poster" />
      <h2 className="movie-title">{movie.title}</h2>
      <p className="movie-info">Release Date: {movie.release_date || "N/A"}</p>
      <p className="movie-info">Rating: {movie.vote_average ?? "N/A"}</p>
    </div>
  );
}

export default function App() {
  const [movies, setMovies] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchMovies() {
      setLoading(true);
      setError("");

      try {
        const endpoint = search.trim()
          ? `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(
              search
            )}&page=${page}`
          : `${BASE_URL}/movie/popular?api_key=${API_KEY}&page=${page}`;

        const response = await fetch(endpoint);
        if (!response.ok) {
          throw new Error("Failed to fetch movies");
        }

        const data = await response.json();
        setMovies(data.results || []);
        setTotalPages(data.total_pages || 1);
      } catch (err) {
        setError("Could not load movies.");
        setMovies([]);
        setTotalPages(1);
      } finally {
        setLoading(false);
      }
    }

    fetchMovies();
  }, [page, search]);

  const sortedMovies = useMemo(() => {
    const copy = [...movies];

    if (sortBy === "release_date") {
      copy.sort(
        (a, b) => new Date(b.release_date || 0) - new Date(a.release_date || 0)
      );
    } else if (sortBy === "rating") {
      copy.sort((a, b) => (b.vote_average || 0) - (a.vote_average || 0));
    }

    return copy;
  }, [movies, sortBy]);

  function handleSearchChange(e) {
    setSearch(e.target.value);
    setPage(1);
  }

  function handleSortChange(e) {
    setSortBy(e.target.value);
  }

  function goToPreviousPage() {
    if (page > 1) {
      setPage((prev) => prev - 1);
    }
  }

  function goToNextPage() {
    if (page < totalPages) {
      setPage((prev) => prev + 1);
    }
  }

  return (
    <div className="app">
      <header className="hero">
        <h1>Movie Explorer</h1>
      </header>

      <section className="controls">
        <input
          type="text"
          placeholder="Search for a movie..."
          value={search}
          onChange={handleSearchChange}
        />

        <select value={sortBy} onChange={handleSortChange}>
          <option value="">Sort By</option>
          <option value="release_date">Release Date</option>
          <option value="rating">Average Rating</option>
        </select>
      </section>

      <main className="movie-grid">
        {loading && <p className="status-text">Loading movies...</p>}
        {error && <p className="status-text">{error}</p>}
        {!loading &&
          !error &&
          sortedMovies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
      </main>

      <footer className="pagination">
        <button onClick={goToPreviousPage} disabled={page === 1}>
          Previous
        </button>

        <span>
          Page {page} of {totalPages}
        </span>

        <button onClick={goToNextPage} disabled={page === totalPages}>
          Next
        </button>
      </footer>
    </div>
  );
}