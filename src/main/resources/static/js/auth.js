/**
 * auth.js — Client-side authentication for InvenTrack.
 * Uses localStorage to store registered users and current session.
 * No backend changes required.
 */

const auth = (() => {
  const USERS_KEY   = 'inventrack_users';
  const SESSION_KEY = 'inventrack_session';

  // ─── Helpers ───────────────────────────────────────────────────────────────
  function getUsers() {
    try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; }
    catch { return []; }
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function hashPassword(pw) {
    // Simple obfuscation (not cryptographic — fine for a local/demo app)
    return btoa(unescape(encodeURIComponent(pw + '_inventrack')));
  }

  // ─── Public API ────────────────────────────────────────────────────────────

  /** Returns the current logged-in user object or null. */
  function getUser() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY)) || null; }
    catch { return null; }
  }

  /** Returns true if a user is currently logged in. */
  function isLoggedIn() {
    return getUser() !== null;
  }

  /**
   * Login with username/email + password.
   * Returns { ok: true } or { ok: false, error: '...' }
   */
  function login(identifier, password) {
    const users = getUsers();
    const hash  = hashPassword(password);
    const user  = users.find(
      u => (u.username.toLowerCase() === identifier.toLowerCase() ||
            u.email.toLowerCase()    === identifier.toLowerCase()) &&
           u.password === hash
    );
    if (!user) return { ok: false, error: 'Invalid username/email or password.' };

    const session = { id: user.id, username: user.username, email: user.email, avatar: user.avatar };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return { ok: true };
  }

  /**
   * Register a new user.
   * Returns { ok: true } or { ok: false, error: '...' }
   */
  function signup(username, email, password) {
    if (!username.trim() || !email.trim() || !password.trim())
      return { ok: false, error: 'All fields are required.' };

    if (password.length < 6)
      return { ok: false, error: 'Password must be at least 6 characters.' };

    const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRx.test(email))
      return { ok: false, error: 'Please enter a valid email address.' };

    const users = getUsers();
    if (users.find(u => u.username.toLowerCase() === username.toLowerCase()))
      return { ok: false, error: 'Username already taken. Please choose another.' };

    if (users.find(u => u.email.toLowerCase() === email.toLowerCase()))
      return { ok: false, error: 'An account with this email already exists.' };

    const newUser = {
      id:       Date.now(),
      username: username.trim(),
      email:    email.trim().toLowerCase(),
      password: hashPassword(password),
      avatar:   username.trim().charAt(0).toUpperCase(),
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    saveUsers(users);

    // Auto-login after signup
    const session = { id: newUser.id, username: newUser.username, email: newUser.email, avatar: newUser.avatar };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return { ok: true };
  }

  /** Logs out the current user and redirects to login page. */
  function logout() {
    localStorage.removeItem(SESSION_KEY);
    window.location.href = '/login.html';
  }

  /**
   * Route guard — call at the top of every protected page.
   * Redirects to /login.html if no session exists.
   */
  function guard() {
    if (!isLoggedIn()) {
      window.location.replace('/login.html');
    }
  }

  /**
   * Renders the user avatar + name in .sidebar-user elements,
   * and attaches logout handler to #sidebar-logout.
   */
  function renderSidebarUser() {
    const user = getUser();
    if (!user) return;

    const avatarEl = document.getElementById('sidebar-avatar');
    const nameEl   = document.getElementById('sidebar-username');
    const emailEl  = document.getElementById('sidebar-email');
    const logoutBtn = document.getElementById('sidebar-logout');

    if (avatarEl)   avatarEl.textContent  = user.avatar || user.username.charAt(0).toUpperCase();
    if (nameEl)     nameEl.textContent    = user.username;
    if (emailEl)    emailEl.textContent   = user.email;
    if (logoutBtn)  logoutBtn.addEventListener('click', logout);
  }

  return { getUser, isLoggedIn, login, signup, logout, guard, renderSidebarUser };
})();
