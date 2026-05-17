export function enrollmentsService(api) {
  return {
    async enroll(courseId) {
      const { data } = await api.post("/enrollments", { course_id: courseId });
      return data;
    },
    async myLearning() {
      const { data } = await api.get("/enrollments/me");
      return data;
    },
  };
}

