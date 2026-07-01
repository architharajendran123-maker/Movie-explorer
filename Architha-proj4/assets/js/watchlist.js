// watchlist.js - Handle local storage watchlist and rendering
import { searchMovies, getImageUrl, fetchTrendingMovies, fetchMovieDetails } from './api.js';

document.addEventListener('DOMContentLoaded', () => {
  // Setup Watchlist from LocalStorage
  let watchlist = JSON.parse(localStorage.getItem('watchlist')) || [];

  // Home Page Trending
  const trendingContainer = document.getElementById('trendingMovies');
  if (trendingContainer) {
    loadTrending();
  }

  // Movies Page Search & Watchlist
  const searchForm = document.getElementById('searchForm');
  const searchInput = document.getElementById('searchInput');
  const searchResults = document.getElementById('searchResults');
  const watchlistResults = document.getElementById('watchlistResults');
  
  if (searchForm) {
    searchForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const query = searchInput.value.trim();
      if (query) {
        const movies = await searchMovies(query);
        renderMovies(movies, searchResults);
      }
    });
  }

  if (watchlistResults) {
    renderWatchlist('all');

    // Filters
    const filterBtns = document.querySelectorAll('.filter-btn');
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderWatchlist(btn.dataset.filter);
      });
    });
  }

  // --- Functions ---
  async function loadTrending() {
    const movies = await fetchTrendingMovies();
    renderMovies(movies, trendingContainer);
  }

  function renderMovies(movies, container) {
    if (!container) return;
    container.innerHTML = '';
    
    if (movies.length === 0) {
      container.innerHTML = '<p>No movies found.</p>';
      return;
    }

    movies.forEach(movie => {
      const isInWatchlist = watchlist.some(m => m.id === movie.id);
      
      const card = document.createElement('div');
      card.className = 'movie-card';
      card.innerHTML = `
        <img src="${getImageUrl(movie.poster_path)}" alt="${movie.title}" loading="lazy">
        <button class="watchlist-btn ${isInWatchlist ? 'in-watchlist' : ''}" data-id="${movie.id}">
          <i class="fas ${isInWatchlist ? 'fa-check' : 'fa-plus'}"></i>
        </button>
        <div class="movie-info">
          <h3 class="movie-title">${movie.title}</h3>
          <span class="movie-year">${movie.release_date ? movie.release_date.split('-')[0] : 'N/A'}</span>
          <span class="movie-rating" style="float: right"><i class="fas fa-star" style="color: gold"></i> ${movie.vote_average?.toFixed(1) || 'N/A'}</span>
        </div>
      `;

      // Click card for modal
      card.addEventListener('click', (e) => {
        if (!e.target.closest('.watchlist-btn')) {
          openModal(movie);
        }
      });

      // Watchlist toggle
      const btn = card.querySelector('.watchlist-btn');
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleWatchlist(movie, btn);
      });

      container.appendChild(card);
    });
  }

  function toggleWatchlist(movie, btnElement) {
    const index = watchlist.findIndex(m => m.id === movie.id);
    
    if (index > -1) {
      // Remove
      watchlist.splice(index, 1);
      if(btnElement) {
        btnElement.classList.remove('in-watchlist');
        btnElement.innerHTML = '<i class="fas fa-plus"></i>';
      }
    } else {
      // Add (default status: watching)
      watchlist.push({ ...movie, watchStatus: 'watching' });
      if(btnElement) {
        btnElement.classList.add('in-watchlist');
        btnElement.innerHTML = '<i class="fas fa-check"></i>';
      }
    }
    
    localStorage.setItem('watchlist', JSON.stringify(watchlist));
    
    // Refresh watchlist view if we are on the movies page
    if (watchlistResults) {
      const activeFilter = document.querySelector('.filter-btn.active').dataset.filter;
      renderWatchlist(activeFilter);
    }
  }

  function renderWatchlist(filterStatus) {
    if (!watchlistResults) return;
    
    let filteredList = watchlist;
    if (filterStatus !== 'all') {
      filteredList = watchlist.filter(m => m.watchStatus === filterStatus);
    }
    
    watchlistResults.innerHTML = '';
    
    if (filteredList.length === 0) {
      watchlistResults.innerHTML = `<p>No movies in ${filterStatus} list.</p>`;
      return;
    }

    filteredList.forEach(movie => {
      const card = document.createElement('div');
      card.className = 'movie-card';
      card.innerHTML = `
        <img src="${getImageUrl(movie.poster_path)}" alt="${movie.title}" loading="lazy">
        <div class="movie-info">
          <h3 class="movie-title">${movie.title}</h3>
          
          <div style="margin-top: 10px; display: flex; gap: 10px; flex-wrap: wrap;">
            <button class="btn-primary" style="padding: 5px 10px; font-size: 0.8rem; background: var(--secondary-color);" data-action="status">
              ${movie.watchStatus === 'watching' ? 'Mark Watched' : 'Mark Watching'}
            </button>
            <button class="btn-primary" style="padding: 5px 10px; font-size: 0.8rem; background: var(--primary-color);" data-action="remove">
              Remove
            </button>
          </div>
        </div>
      `;

      card.querySelector('[data-action="status"]').addEventListener('click', (e) => {
        e.stopPropagation();
        const index = watchlist.findIndex(m => m.id === movie.id);
        if (index > -1) {
          watchlist[index].watchStatus = watchlist[index].watchStatus === 'watching' ? 'watched' : 'watching';
          localStorage.setItem('watchlist', JSON.stringify(watchlist));
          renderWatchlist(filterStatus);
        }
      });

      card.querySelector('[data-action="remove"]').addEventListener('click', (e) => {
        e.stopPropagation();
        toggleWatchlist(movie, null);
      });
      
      card.addEventListener('click', () => openModal(movie));

      watchlistResults.appendChild(card);
    });
  }

  // Modal Logic
  const modal = document.getElementById('movieModal');
  const modalBody = document.getElementById('modalBody');
  
  if (modal) {
    const closeBtn = modal.querySelector('.close-modal');
    closeBtn.addEventListener('click', () => {
      modal.classList.remove('active');
    });

    window.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('active');
      }
    });
  }

  async function openModal(movieData) {
    if (!modal) return;
    
    // Fetch full details if needed, or use existing data
    const movie = await fetchMovieDetails(movieData.id) || movieData;
    
    modalBody.innerHTML = `
      <img src="${getImageUrl(movie.poster_path)}" alt="${movie.title}" class="modal-poster">
      <div class="modal-info">
        <h2>${movie.title}</h2>
        <div class="modal-meta">
          <span><i class="far fa-calendar"></i> ${movie.release_date || 'N/A'}</span>
          <span><i class="fas fa-star" style="color: gold"></i> ${movie.vote_average?.toFixed(1) || 'N/A'}</span>
          <span><i class="fas fa-globe"></i> ${movie.original_language?.toUpperCase() || 'N/A'}</span>
        </div>
        <p class="modal-overview">${movie.overview || 'No overview available.'}</p>
        
        <div class="modal-actions">
          ${!watchlist.some(m => m.id === movie.id) 
            ? `<button class="btn-primary" id="modalAddBtn">Add to Watchlist</button>`
            : `<button class="btn-primary" style="background: var(--secondary-color);" id="modalAddBtn">In Watchlist</button>`
          }
        </div>
      </div>
    `;
    
    const addBtn = document.getElementById('modalAddBtn');
    if (addBtn) {
      addBtn.addEventListener('click', () => {
        toggleWatchlist(movie, null);
        modal.classList.remove('active');
      });
    }

    modal.classList.add('active');
  }
});
