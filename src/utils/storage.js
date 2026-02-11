const USER_KEY = "civic_user";

/**
 * Save logged-in user to localStorage
 * @param {Object} user - object returned from backend
 */
export const saveUser = (user) => {
  if (!user || typeof user !== "object") return;

  const userData = {
    id: user.userId ?? user.id ?? null, // always store as 'id'
    name: user.name || "",
    email: user.email || "",
    role: user.role || "CITIZEN",
    departmentName: user.departmentName || "",
  };

  localStorage.setItem(USER_KEY, JSON.stringify(userData));
};

/**
 * Get logged-in user from localStorage
 * @returns {Object|null}
 */
export const getUser = () => {
  try {
    const user = localStorage.getItem(USER_KEY);
    return user ? JSON.parse(user) : null;
  } catch (err) {
    console.error("Failed to parse user from localStorage:", err);
    return null;
  }
};

/**
 * Remove user from localStorage (logout)
 */
export const clearUser = () => {
  localStorage.removeItem(USER_KEY);
};

/**
 * Check if user is logged in
 * @returns {boolean}
 */
export const isUserLoggedIn = () => {
  return !!getUser();
};

/**
 * Get logged-in user's role
 * @returns {string|null}
 */
export const getUserRole = () => {
  const user = getUser();
  return user?.role ?? null;
};
