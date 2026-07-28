import api from "../api/api";

export const getAllAssignments = async () => {
  const response = await api.get("/teacher-assignments");
  return response.data;
};

export const addAssignment = async (assignment) => {
  const response = await api.post("/teacher-assignments", assignment);
  return response.data;
};

export const updateAssignment = async (id, assignment) => {
  const response = await api.put(`/teacher-assignments/${id}`, assignment);
  return response.data;
};

export const deleteAssignment = async (id) => {
  const response = await api.delete(`/teacher-assignments/${id}`);
  return response.data;
};