import api from "../api/api";

export const startAttendance = async (timetableId) => {
    const response = await api.post(
        `/sessions/start/${timetableId}`
    );

    return response.data;
};

export const getSession = async (sessionId) => {
    const response = await api.get(`/sessions/${sessionId}`);
    return response.data;
};

export const getAttendanceBySession = async (sessionId) => {
    const response = await api.get(
        `/attendance/session/${sessionId}`
    );

    return response.data;
};

export const stopAttendance = async (sessionId) => {

    const response = await api.put(
        `/sessions/${sessionId}/stop`
    );

    return response.data;

};

export const getAttendanceReport = async (sessionId) => {

    const response = await api.get(
        `/attendance/report/${sessionId}`
    );

    return response.data;
};

