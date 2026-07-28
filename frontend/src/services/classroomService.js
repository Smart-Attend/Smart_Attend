import api from "../api/api";

export const getAllClassrooms = async () => {
  const response = await api.get("/classrooms");
  return response.data;
};

export const addClassroom = async (classroom) => {
  const response = await api.post("/classrooms", classroom);
  return response.data;
};

export const updateClassroom = async (id, classroom) => {
  const response = await api.put(`/classrooms/${id}`, classroom);
  return response.data;
};

export const deleteClassroom = async (id) => {
  const response = await api.delete(`/classrooms/${id}`);
  return response.data;
};