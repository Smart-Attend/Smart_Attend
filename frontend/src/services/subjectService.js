import api from "../api/api";

export const getAllSubjects = async () => {
  const response = await api.get("/subjects");
  return response.data;
};

export const addSubject = async (subject) => {
  const response = await api.post("/subjects", subject);
  return response.data;
};

export const updateSubject = async (id, subject) => {
  const response = await api.put(`/subjects/${id}`, subject);
  return response.data;
};

export const deleteSubject = async (id) => {
  const response = await api.delete(`/subjects/${id}`);
  return response.data;
};