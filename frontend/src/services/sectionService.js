import api from "../api/api";

export const getAllSections = async () => {
  const response = await api.get("/sections");
  return response.data;
};

export const addSection = async (section) => {
  const response = await api.post("/sections", section);
  return response.data;
};

export const updateSection = async (id, section) => {
  const response = await api.put(`/sections/${id}`, section);
  return response.data;
};

export const deleteSection = async (id) => {
  const response = await api.delete(`/sections/${id}`);
  return response.data;
};