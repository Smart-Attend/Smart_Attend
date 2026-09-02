import api from "../api/api";

const getHeaders = (teacherId) => {
    return teacherId ? { headers: { "X-Teacher-Id": teacherId } } : {};
};

// Step 1A: Initialize Single Session (Camera stays OFF)
// Teacher selects room before clicking start session
export const startSession = async (timetableId, roomId = null, teacherId = null) => {
    const payload = roomId ? { roomId } : {};
    const response = await api.post(
        `/sessions/start/${timetableId}`,
        payload,
        getHeaders(teacherId)
    );
    return response.data;
};

// Step 1B: Combine Multiple Sections into a Single Session
export const combineSections = async (combineData, teacherId = null) => {
    const response = await api.post(
        "/sessions/combine",
        combineData,
        getHeaders(teacherId)
    );
    return response.data;
};

// Step 2: Start AI Face Recognition (Camera ON)
export const startAttendance = async (sessionId, teacherId = null) => {
    const response = await api.post(
        `/sessions/${sessionId}/start-attendance`,
        {},
        getHeaders(teacherId)
    );
    return response.data;
};

// Complete Session Manually (Mark All Students Present)
export const completeSessionManually = async (sessionId, teacherId = null) => {
    const response = await api.post(
        `/sessions/${sessionId}/complete-manual`,
        {},
        getHeaders(teacherId)
    );
    return response.data;
};

// Cancel Session (Not Conducted)
export const cancelSession = async (sessionId, teacherId = null) => {
    const response = await api.post(
        `/sessions/${sessionId}/cancel`,
        {},
        getHeaders(teacherId)
    );
    return response.data;
};

// Change Room during active session
export const changeRoom = async (sessionId, roomId, teacherId = null) => {
    const response = await api.put(
        `/sessions/${sessionId}/change-room`,
        { roomId },
        getHeaders(teacherId)
    );
    return response.data;
};

// Stop Attendance Session (Releases room & stops camera)
export const stopAttendance = async (sessionId, teacherId = null) => {
    const response = await api.put(
        `/sessions/${sessionId}/stop`,
        {},
        getHeaders(teacherId)
    );
    return response.data;
};

// Get Completed Timetable IDs for Teacher Today
export const getCompletedTimetableIds = async (teacherId) => {
    const response = await api.get(
        `/sessions/completed-timetables/teacher/${teacherId}`,
        getHeaders(teacherId)
    );
    return response.data;
};

// Get Pending Sessions for a Teacher
export const getPendingSessions = async (teacherId) => {
    const response = await api.get(
        `/sessions/pending/teacher/${teacherId}`,
        getHeaders(teacherId)
    );
    return response.data;
};

// Get Sessions for a Teacher on a specific Date
export const getSessionsByDate = async (teacherId, dateStr) => {
    const response = await api.get(
        `/sessions/teacher/${teacherId}/date/${dateStr}`,
        getHeaders(teacherId)
    );
    return response.data;
};

export const getSession = async (sessionId, teacherId = null) => {
    const response = await api.get(
        `/sessions/${sessionId}`,
        getHeaders(teacherId)
    );
    return response.data;
};

export const getAttendanceBySession = async (sessionId) => {
    const response = await api.get(
        `/attendance/session/${sessionId}`
    );
    return response.data;
};

export const getAttendanceReport = async (sessionId) => {
    const response = await api.get(
        `/attendance/report/${sessionId}`
    );
    return response.data;
};

export const getOccupiedRooms = async () => {
    const response = await api.get("/sessions/occupied-rooms");
    return response.data;
};

export const getActiveSessions = async () => {
    const response = await api.get("/sessions/active");
    return response.data;
};

export const getActiveTeacherSession = async (teacherId) => {
    const response = await api.get(`/sessions/active/teacher/${teacherId}`);
    return response.data;
};

export const recognizeFrame = async (sessionId, image) => {
    const response = await api.post("/attendance/recognize-frame", {
        sessionId,
        image
    });
    return response.data;
};
