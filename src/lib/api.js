import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

const isBrowser = typeof window !== 'undefined';
const AUTH_URLS = ['/auth/login', '/auth/register', '/token/refresh'];

api.interceptors.request.use((config) => {
  const token = isBrowser ? localStorage.getItem('access_token') : null;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;
    const isAuthCall = AUTH_URLS.some((u) => original?.url?.startsWith(u));
    if (isBrowser && err.response?.status === 401 && original && !original._retry && !isAuthCall) {
      original._retry = true;
      const refresh = localStorage.getItem('refresh_token');
      if (refresh) {
        try {
          const res = await axios.post('/api/token/refresh', { refresh });
          localStorage.setItem('access_token', res.data.access);
          if (res.data.refresh) localStorage.setItem('refresh_token', res.data.refresh);
          original.headers.Authorization = `Bearer ${res.data.access}`;
          return api(original);
        } catch {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  register: (d) => api.post('/auth/register', d),
  login: (d) => api.post('/auth/login', d),
  logout: (d) => api.post('/auth/logout', d),
  profile: () => api.get('/auth/profile'),
  updateProfile: (d) => api.patch('/auth/profile', d),
  toggleWishlist: (id) => api.post(`/auth/wishlist/${id}`),
};

export const storeAPI = {
  getBooks: (params) => api.get('/store/books', { params }),
  getBook: (slug) => api.get(`/store/books/${slug}`),
  getCategories: () => api.get('/store/categories'),
  getFeatured: () => api.get('/store/featured'),
  addReview: (slug, d) => api.post(`/store/books/${slug}/reviews`, d),
};

export const ordersAPI = {
  getOrders: () => api.get('/orders'),
  getOrder: (id) => api.get(`/orders/${id}`),
  createOrder: (d) => api.post('/orders/create', d),
  verifyPayment: (d) => api.post('/orders/verify', d),
  getRentals: () => api.get('/orders/rentals'),
};

export const blogAPI = {
  getPosts: (params) => api.get('/blog/posts', { params }),
  getPost: (slug) => api.get(`/blog/posts/${slug}`),
  getCategories: () => api.get('/blog/categories'),
  addComment: (slug, d) => api.post(`/blog/posts/${slug}/comments`, d),
};

export default api;
