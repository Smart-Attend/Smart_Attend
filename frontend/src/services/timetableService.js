import api from "../api/api";

export const getAllTimetables = async () => {
    const response = await api.get("/timetable");
    return response.data;
};

export const addTimetable = async (timetable) => {
    const response = await api.post("/timetable", timetable);
    return response.data;
};

export const updateTimetable = async (id, timetable) => {
    const response = await api.put(`/timetable/${id}`, timetable);
    return response.data;
};

export const deleteTimetable = async (id) => {
    await api.delete(`/timetable/${id}`);
};

export const getTodayTimetable = async (teacherId) => {
    const response = await api.get(
        `/timetable/teacher/${teacherId}/today`
    );
    return response.data;
};