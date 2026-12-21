// API base URL: set VITE_API_BASE_URL in Frontend/.env to point at your
// own backend (e.g. http://localhost:5000/api/). Without it, the live
// backend is used so the deployed site keeps working as before.
export const BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "https://task-manager-759y.onrender.com/api/";
