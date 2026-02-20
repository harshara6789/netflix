/* ========================================
   MyFlix - JavaScript Logic
   ======================================== */

const OMDB_API_KEY = '74795522';
const OMDB_BASE_URL = 'https://www.omdbapi.com';
const USERS_KEY = 'myflix_users';
const SESSION_KEY = 'myflix_session';
const REMEMBER_KEY = 'myflix_remember';

// ========================================
// UTILITY: Toast Notifications
// ========================================
function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  if (!toast) return;

  toast.textContent = message;
  toast.className = `toast ${type} show`;

  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

// ========================================
// SIGNUP PAGE
// ========================================
function initSignupPage() {
  const form = document.getElementById('signup-form');
  if (!form) return;

  const fullNameInput = document.getElementById('fullName');
  const emailInput = document.getElementById('email');
  const passwordInput = document.getElementById('password');
  const confirmPasswordInput = document.getElementById('confirmPassword');
  const signupBtn = document.getElementById('signup-btn');

  function clearErrors() {
    document.querySelectorAll('.input-error').forEach(el => el.textContent = '');
    document.querySelectorAll('.input-group').forEach(el => el.classList.remove('has-error'));
  }

  function setError(inputId, message) {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(`${inputId}-error`);
    const group = input?.closest('.input-group');
    if (errorEl) errorEl.textContent = message;
    if (group) group.classList.add('has-error');
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearErrors();

    const fullName = fullNameInput.value.trim();
    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    let isValid = true;

    // Validation
    if (!fullName || fullName.length < 2) {
      setError('fullName', 'Please enter a valid name (min 2 characters)');
      isValid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      setError('email', 'Email is required');
      isValid = false;
    } else if (!emailRegex.test(email)) {
      setError('email', 'Please enter a valid email address');
      isValid = false;
    }

    if (password.length < 6) {
      setError('password', 'Password must be at least 6 characters');
      isValid = false;
    }

    if (password !== confirmPassword) {
      setError('confirmPassword', 'Passwords do not match');
      isValid = false;
    }

    if (!isValid) return;

    // Check if email exists
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    if (users.some(u => u.email === email)) {
      setError('email', 'An account with this email already exists');
      return;
    }

    // Save user
    signupBtn.classList.add('loading');
    signupBtn.disabled = true;

    users.push({
      fullName,
      email,
      password,
      createdAt: new Date().toISOString()
    });
    localStorage.setItem(USERS_KEY, JSON.stringify(users));

    setTimeout(() => {
      signupBtn.classList.remove('loading');
      signupBtn.disabled = false;
      showToast('Account created successfully! Redirecting to login...', 'success');
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 1500);
    }, 800);
  });
}

// ========================================
// LOGIN PAGE
// ========================================
function initLoginPage() {
  const form = document.getElementById('login-form');
  if (!form) return;

  const emailInput = document.getElementById('login-email');
  const passwordInput = document.getElementById('login-password');
  const rememberCheckbox = document.getElementById('remember-me');
  const passwordToggle = document.getElementById('password-toggle');
  const loginBtn = document.getElementById('login-btn');

  // Password toggle
  if (passwordToggle) {
    passwordToggle.addEventListener('click', () => {
      const group = passwordInput.closest('.input-group');
      const type = passwordInput.type;
      passwordInput.type = type === 'password' ? 'text' : 'password';
      group?.classList.toggle('show-password', type === 'password');
    });
  }

  // Restore remembered email
  const remembered = localStorage.getItem(REMEMBER_KEY);
  if (remembered) {
    try {
      const data = JSON.parse(remembered);
      emailInput.value = data.email || '';
      rememberCheckbox.checked = true;
    } catch (_) {}
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    document.getElementById('login-email-error').textContent = '';
    document.getElementById('login-password-error').textContent = '';
    document.querySelectorAll('.input-group').forEach(el => el.classList.remove('has-error'));

    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;

    if (!email) {
      document.getElementById('login-email-error').textContent = 'Email is required';
      emailInput.closest('.input-group')?.classList.add('has-error');
      return;
    }

    if (!password) {
      document.getElementById('login-password-error').textContent = 'Password is required';
      passwordInput.closest('.input-group')?.classList.add('has-error');
      return;
    }

    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const user = users.find(u => u.email === email && u.password === password);

    loginBtn.classList.add('loading');
    loginBtn.disabled = true;

    setTimeout(() => {
      loginBtn.classList.remove('loading');
      loginBtn.disabled = false;

      if (user) {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify({
          email: user.email,
          fullName: user.fullName,
          loggedAt: new Date().toISOString()
        }));

        if (rememberCheckbox.checked) {
          localStorage.setItem(REMEMBER_KEY, JSON.stringify({ email: user.email }));
        } else {
          localStorage.removeItem(REMEMBER_KEY);
        }

        showToast('Welcome back, ' + user.fullName + '!', 'success');
        setTimeout(() => {
          window.location.href = 'dashboard.html';
        }, 800);
      } else {
        showToast('Invalid email or password', 'error');
        document.getElementById('login-password-error').textContent = 'Invalid email or password';
        passwordInput.closest('.input-group')?.classList.add('has-error');
      }
    }, 1000);
  });
}

// ========================================
// DASHBOARD
// ========================================
function initDashboardPage() {
  // Auth guard
  const session = sessionStorage.getItem(SESSION_KEY);
  if (!session) {
    window.location.href = 'login.html';
    return;
  }

  let currentUser;
  try {
    currentUser = JSON.parse(session);
  } catch (_) {
    window.location.href = 'login.html';
    return;
  }

  // Display user name
  const userNameEl = document.getElementById('user-name');
  if (userNameEl) userNameEl.textContent = currentUser.fullName || currentUser.email;

  // Logout
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      sessionStorage.removeItem(SESSION_KEY);
      showToast('You have been logged out', 'success');
      setTimeout(() => {
        window.location.href = 'login.html';
      }, 500);
    });
  }

  // Navbar scroll effect
  const navbar = document.querySelector('.navbar');
  window.addEventListener('scroll', () => {
    navbar?.classList.toggle('scrolled', window.scrollY > 50);
  });

  // OMDB API
  async function fetchMovies(searchTerm) {
    const url = `${OMDB_BASE_URL}/?apikey=${OMDB_API_KEY}&s=${encodeURIComponent(searchTerm)}`;
    const res = await fetch(url);
    return res.json();
  }

  async function fetchMovieDetails(imdbID) {
    const url = `${OMDB_BASE_URL}/?apikey=${OMDB_API_KEY}&i=${imdbID}`;
    const res = await fetch(url);
    return res.json();
  }

  const moviesGrid = document.getElementById('movies-grid');
  const loadingState = document.getElementById('loading-state');
  const emptyState = document.getElementById('empty-state');
  const sectionHeading = document.getElementById('section-heading');
  const movieSearch = document.getElementById('movie-search');
  const searchBtn = document.getElementById('search-btn');

  function renderMovies(movies) {
    if (!movies || movies.length === 0) {
      loadingState?.classList.add('hidden');
      emptyState?.style.setProperty('display', 'flex');
      emptyState?.classList.remove('hidden');
      moviesGrid?.querySelectorAll('.movie-card').forEach(card => card.remove());
      return;
    }

    loadingState?.classList.add('hidden');
    emptyState?.classList.add('hidden');
    emptyState?.style.setProperty('display', 'none');

    moviesGrid?.querySelectorAll('.movie-card').forEach(card => card.remove());

    movies.forEach((movie, index) => {
      const card = document.createElement('div');
      card.className = 'movie-card';
      card.style.animationDelay = `${index * 0.05}s`;
      card.innerHTML = `
        ${movie.Poster && movie.Poster !== 'N/A'
          ? `<img class="movie-card-poster" src="${movie.Poster}" alt="${movie.Title}">`
          : `<div class="movie-card-placeholder">🎬</div>`
        }
        <div class="movie-card-info">
          <h3 class="movie-card-title">${movie.Title}</h3>
          <div class="movie-card-meta">
            <span>${movie.Year}</span>
            <span class="movie-card-type">${movie.Type || 'movie'}</span>
          </div>
        </div>
      `;
      card.addEventListener('click', () => openMovieModal(movie.imdbID));
      moviesGrid?.appendChild(card);
    });
  }

  async function openMovieModal(imdbID) {
    const modal = document.getElementById('movie-modal');
    const overlay = modal?.querySelector('.modal-overlay');
    const closeBtn = document.getElementById('modal-close');

    modal?.classList.add('active');
    document.body.style.overflow = 'hidden';

    const details = await fetchMovieDetails(imdbID);

    const posterImg = document.getElementById('modal-poster');
    const posterPlaceholder = document.getElementById('poster-placeholder');
    if (details.Poster && details.Poster !== 'N/A') {
      posterImg.src = details.Poster;
      posterImg.style.display = '';
      if (posterPlaceholder) posterPlaceholder.style.display = 'none';
    } else {
      posterImg.src = '';
      posterImg.style.display = 'none';
      if (posterPlaceholder) posterPlaceholder.style.display = 'flex';
    }
    document.getElementById('modal-poster').alt = details.Title;
    document.getElementById('modal-title').textContent = details.Title || 'N/A';
    document.getElementById('modal-year').textContent = details.Year || 'N/A';
    document.getElementById('modal-type').textContent = (details.Type || 'movie').charAt(0).toUpperCase() + (details.Type || 'movie').slice(1);
    document.getElementById('modal-rating').textContent = details.imdbRating ? `IMDB ${details.imdbRating}` : '';
    document.getElementById('modal-genre').textContent = details.Genre || 'N/A';
    document.getElementById('modal-plot').textContent = details.Plot || 'No plot available.';
    document.getElementById('modal-director').textContent = details.Director || 'N/A';
    document.getElementById('modal-actors').textContent = details.Actors || 'N/A';

    function closeModal() {
      modal?.classList.remove('active');
      document.body.style.overflow = '';
    }

    closeBtn?.addEventListener('click', closeModal, { once: true });
    overlay?.addEventListener('click', closeModal, { once: true });
  }

  async function searchMovies(term) {
    if (!term.trim()) return;

    sectionHeading.textContent = `Results for "${term}"`;
    loadingState?.classList.remove('hidden');
    emptyState?.style.setProperty('display', 'none');
    moviesGrid?.querySelectorAll('.movie-card').forEach(card => card.remove());

    const data = await fetchMovies(term);

    if (data.Response === 'True') {
      renderMovies(data.Search);
    } else {
      loadingState?.classList.add('hidden');
      emptyState?.style.setProperty('display', 'flex');
      emptyState?.classList.remove('hidden');
    }
  }

  async function loadDefaultMovies() {
    sectionHeading.textContent = 'Movies for You';
    const data = await fetchMovies('Avengers');

    if (data.Response === 'True') {
      renderMovies(data.Search);

      // Set hero to first movie
      const first = data.Search[0];
      const details = await fetchMovieDetails(first.imdbID);

      const heroBg = document.getElementById('hero-bg');
      const heroTitle = document.getElementById('hero-title');
      const heroYear = document.getElementById('hero-year');
      const heroRating = document.getElementById('hero-rating');
      const heroDescription = document.getElementById('hero-description');

      if (heroBg) {
        heroBg.style.backgroundImage = details.Poster && details.Poster !== 'N/A'
          ? `url(${details.Poster})`
          : 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)';
      }
      if (heroTitle) heroTitle.textContent = details.Title || 'Featured';
      if (heroYear) heroYear.textContent = details.Year || '';
      if (heroRating) heroRating.textContent = details.imdbRating ? `★ ${details.imdbRating}` : '';
      if (heroDescription) heroDescription.textContent = details.Plot || '';
    } else {
      loadingState?.classList.add('hidden');
      emptyState?.style.setProperty('display', 'flex');
      emptyState?.classList.remove('hidden');
    }
  }

  searchBtn?.addEventListener('click', () => searchMovies(movieSearch?.value?.trim() || 'batman'));
  movieSearch?.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchMovies(movieSearch?.value?.trim() || 'batman');
  });

  loadDefaultMovies();
}

// ========================================
// PAGE INIT
// ========================================
document.addEventListener('DOMContentLoaded', () => {
  const body = document.body;
  if (body.id === 'signup-page') initSignupPage();
  else if (body.id === 'login-page') initLoginPage();
  else if (body.id === 'dashboard-page') initDashboardPage();
});
