export function authService(api) {
  return {
    async login({ email, password }) {
      const { data } = await api.post("/auth/login", { email, password }, { skipAuthRefresh: true });
      return data; // { accessToken, user }
    },
    async register({ name, email, password, role }) {
      const { data } = await api.post("/auth/register", { name, email, password, role }, { skipAuthRefresh: true });
      return data;
    },
    async refresh() {
      const { data } = await api.post("/auth/refresh", null, { skipAuthRefresh: true });
      return data;
    },
    async logout() {
      const { data } = await api.post("/auth/logout", null, { skipAuthRefresh: true });
      return data;
    },
  };
}

