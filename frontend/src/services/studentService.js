import api from "../api/api";

export const getAllStudents = async () => {
  const response = await api.get("/students");
  return response.data;
};

export const addStudent = async (student) => {
  const response = await api.post("/students", student);
  return response.data;
};

export const updateStudent = async (id, student) => {
  const response = await api.put(`/students/${id}`, student);
  return response.data;
};

export const deleteStudent = async (id) => {
  const response = await api.delete(`/students/${id}`);
  return response.data;
};

export const registerFace = async (id) => {
  const response = await api.post(`/students/${id}/register-face`);
  return response.data;
};

export const registerFaceWithImages = async (id, images) => {
  const response = await api.post(`/students/${id}/register-face-images`, { images });
  return response.data;
};

export const permanentDeleteStudent = async (id) => {
  const response = await api.delete(`/students/${id}/permanent`);
  return response.data;
};

export const getDeletedStudents = async () => {
  const response = await api.get("/students/deleted");
  return response.data;
};

export const restoreStudent = async (id) => {
  const response = await api.put(`/students/${id}/restore`);
  return response.data;
};