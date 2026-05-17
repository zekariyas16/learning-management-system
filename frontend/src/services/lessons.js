export function lessonsService(api) {
  return {
    async get(lessonId) {
      const { data } = await api.get(`/lessons/${lessonId}`);
      return data;
    },
  };
}

