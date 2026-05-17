export function coursesService(api) {
  return {
    async list() {
      const { data } = await api.get("/courses");
      return data;
    },
    async get(courseId) {
      const { data } = await api.get(`/courses/${courseId}`);
      return data;
    },
    async create({ title, description, thumbnailFile }) {
      const fd = new FormData();
      fd.append("title", title);
      fd.append("description", description);
      if (thumbnailFile) fd.append("thumbnail", thumbnailFile);
      const { data } = await api.post("/courses", fd);
      return data;
    },
    async addLesson({ courseId, title, videoFile, pdfFile }) {
      const fd = new FormData();
      fd.append("title", title);
      fd.append("video", videoFile);
      if (pdfFile) fd.append("pdf", pdfFile);
      const { data } = await api.post(`/courses/${courseId}/lessons`, fd);
      return data;
    },
    async deleteLesson(lessonId) {
      const { data } = await api.delete(`/lessons/${lessonId}`);
      return data;
    },
  };
}

