import api from "../api/api";

export const getAllTeachers = async () => {
  const response = await api.get("/teachers");
  return response.data;
};

export const addTeacher = async (teacher) => {
  const response = await api.post("/teachers", teacher);
  return response.data;
};

export const updateTeacher = async (id, teacher) => {
  const response = await api.put(`/teachers/${id}`, teacher);
  return response.data;
};

export const deleteTeacher = async (id) => {
  await api.delete(`/teachers/${id}`);
};