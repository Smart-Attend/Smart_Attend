package com.smartattend.backend.service;

import com.smartattend.backend.dto.CombineSectionsRequest;
import com.smartattend.backend.model.AttendanceSession;
import com.smartattend.backend.model.Timetable;
import com.smartattend.backend.repository.AttendanceSessionRepository;
import com.smartattend.backend.repository.TimetableRepository;

import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class AttendanceSessionService {

    private final AttendanceSessionRepository repository;
    private final TimetableRepository timetableRepository;
    private final AttendanceService attendanceService;
    private final PythonService pythonService;

    public AttendanceSessionService(
            AttendanceSessionRepository repository,
            TimetableRepository timetableRepository,
            AttendanceService attendanceService,
            PythonService pythonService
    ) {
        this.repository = repository;
        this.timetableRepository = timetableRepository;
        this.attendanceService = attendanceService;
        this.pythonService = pythonService;
    }

    // Step 1: Initialize Single Session from Timetable (Camera stays OFF)
    // Teacher selects room before clicking start session
    public AttendanceSession initiateSession(String timetableId, String teacherId, String customRoomId) {
        Timetable timetable = timetableRepository
                .findByIdAndActiveTrue(timetableId)
                .orElseThrow(() -> new RuntimeException("Timetable entry not found or inactive."));

        // Verify logged-in teacher matches timetable teacher
        if (teacherId != null && !teacherId.isBlank()) {
            if (!timetable.getTeacherId().equalsIgnoreCase(teacherId.trim())) {
                throw new RuntimeException("Access Denied: You cannot start a session for another teacher.");
            }
        }

        String effectiveTeacherId = timetable.getTeacherId();

        // Check if this timetable has already been completed today
        List<AttendanceSession> todaySessions = repository.findByTeacherIdAndDate(effectiveTeacherId, LocalDate.now());
        for (AttendanceSession s : todaySessions) {
            if ("COMPLETED".equalsIgnoreCase(s.getStatus())) {
                if (timetable.getId().equals(s.getTimetableId()) || (s.getTimetableIds() != null && s.getTimetableIds().contains(timetable.getId()))) {
                    throw new RuntimeException("This session for " + timetable.getSubjectCode()
                            + " Section " + timetable.getSectionId() + " has already been completed today.");
                }
            }
        }

        // If this teacher already has an active session for this class, reuse it
        Optional<AttendanceSession> activeTeacherSession =
                repository.findByTeacherIdAndActiveTrue(effectiveTeacherId);

        if (activeTeacherSession.isPresent()) {
            AttendanceSession existing = activeTeacherSession.get();
            if (timetable.getId() != null && timetable.getId().equals(existing.getTimetableId())) {
                if (customRoomId != null && !customRoomId.isBlank() && !customRoomId.equalsIgnoreCase(existing.getClassroomId())) {
                    return changeRoom(existing.getId(), customRoomId, effectiveTeacherId);
                }
                return existing;
            } else {
                throw new RuntimeException("Teacher " + effectiveTeacherId
                        + " already has an active session in Room " + existing.getClassroomId()
                        + " for Subject " + existing.getSubjectCode() + ". Please complete or end that session first.");
            }
        }

        // Determine effective room: custom room selected by teacher before start, or default timetable room
        String effectiveRoomId = (customRoomId != null && !customRoomId.trim().isEmpty())
                ? customRoomId.trim()
                : timetable.getClassroomId();

        if (effectiveRoomId == null || effectiveRoomId.isBlank()) {
            throw new IllegalArgumentException("A valid Room Number is required to start a session.");
        }

        // Check if classroom is currently occupied by another active session
        Optional<AttendanceSession> activeRoomSession =
                repository.findByClassroomIdAndActiveTrue(effectiveRoomId);

        if (activeRoomSession.isPresent()) {
            AttendanceSession s = activeRoomSession.get();
            throw new RuntimeException("Room " + effectiveRoomId
                    + " is currently occupied by an active session (Teacher "
                    + s.getTeacherId() + ", Subject " + s.getSubjectCode()
                    + "). Please choose another room or wait for the session to complete.");
        }

        AttendanceSession session = new AttendanceSession();
        session.setTimetableId(timetable.getId());
        session.setTimetableIds(List.of(timetable.getId()));
        session.setTeacherId(effectiveTeacherId);
        session.setSubjectCode(timetable.getSubjectCode());
        session.setSectionIds(List.of(timetable.getSectionId()));
        session.setClassroomId(effectiveRoomId);
        session.setScheduledStartTime(timetable.getStartTime());
        session.setScheduledEndTime(timetable.getEndTime());
        session.setDate(LocalDate.now());
        session.setStartTime(LocalDateTime.now());
        session.setEndTime(null);
        session.setActive(true); // Room is reserved/occupied
        session.setRecognitionActive(false); // Camera is OFF
        session.setStatus("INITIALIZED");
        session.setCombined(false);

        return repository.save(session);
    }

    // Step 1B: Combine Multiple Sections into a Single Session
    public AttendanceSession combineSections(CombineSectionsRequest request, String teacherId) {
        if (request == null || request.getTimetableIds() == null || request.getTimetableIds().size() < 2) {
            throw new IllegalArgumentException("Please select at least 2 sessions from different sections to combine.");
        }

        String effectiveTeacher = (teacherId != null && !teacherId.isBlank())
                ? teacherId.trim()
                : request.getTeacherId();

        List<Timetable> selectedTimetables = new ArrayList<>();
        Set<String> uniqueSections = new LinkedHashSet<>();
        String subjectCode = null;

        for (String ttId : request.getTimetableIds()) {
            Timetable tt = timetableRepository.findByIdAndActiveTrue(ttId)
                    .orElseThrow(() -> new RuntimeException("Timetable entry not found: " + ttId));

            if (effectiveTeacher != null && !tt.getTeacherId().equalsIgnoreCase(effectiveTeacher)) {
                throw new RuntimeException("Access Denied: Timetable entry " + ttId + " belongs to another teacher.");
            }

            // Enforce that two selected sessions cannot belong to the same section
            if (!uniqueSections.add(tt.getSectionId().trim())) {
                throw new IllegalArgumentException("Cannot combine two sessions belonging to the same section: Section " + tt.getSectionId());
            }

            if (subjectCode == null) {
                subjectCode = tt.getSubjectCode();
            }

            selectedTimetables.add(tt);
        }

        // Check if teacher already has another active session
        Optional<AttendanceSession> activeTeacherSession =
                repository.findByTeacherIdAndActiveTrue(effectiveTeacher);
        if (activeTeacherSession.isPresent()) {
            AttendanceSession existing = activeTeacherSession.get();
            throw new RuntimeException("Teacher " + effectiveTeacher
                    + " already has an active session in Room " + existing.getClassroomId()
                    + ". Please complete or end that session first.");
        }

        // Determine effective room
        String targetRoom = (request.getRoomId() != null && !request.getRoomId().isBlank())
                ? request.getRoomId().trim()
                : selectedTimetables.get(0).getClassroomId();

        if (targetRoom == null || targetRoom.isBlank()) {
            throw new IllegalArgumentException("A valid Room Number is required for the combined session.");
        }

        // Check room occupancy
        Optional<AttendanceSession> activeRoomSession = repository.findByClassroomIdAndActiveTrue(targetRoom);
        if (activeRoomSession.isPresent()) {
            AttendanceSession s = activeRoomSession.get();
            throw new RuntimeException("Room " + targetRoom + " is currently occupied by Teacher " + s.getTeacherId() + ".");
        }

        // Calculate combined scheduled time range
        String earliestStart = selectedTimetables.stream()
                .map(Timetable::getStartTime)
                .min(String::compareTo)
                .orElse("09:00");
        String latestEnd = selectedTimetables.stream()
                .map(Timetable::getEndTime)
                .max(String::compareTo)
                .orElse("10:00");

        AttendanceSession session = new AttendanceSession();
        session.setTimetableId(selectedTimetables.get(0).getId());
        session.setTimetableIds(request.getTimetableIds());
        session.setTeacherId(effectiveTeacher);
        session.setSubjectCode(subjectCode);
        session.setSectionIds(new ArrayList<>(uniqueSections));
        session.setClassroomId(targetRoom);
        session.setScheduledStartTime(earliestStart);
        session.setScheduledEndTime(latestEnd);
        session.setDate(LocalDate.now());
        session.setStartTime(LocalDateTime.now());
        session.setEndTime(null);
        session.setActive(true);
        session.setRecognitionActive(false);
        session.setStatus("INITIALIZED");
        session.setCombined(true);

        return repository.save(session);
    }

    // Step 2: Start AI Face Recognition / Attendance Recording (Camera ON)
    public AttendanceSession startAttendance(String sessionId, String teacherId) {
        AttendanceSession session = repository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found with ID: " + sessionId));

        verifyTeacherOwnership(session, teacherId);

        if (!session.isActive() && !"INITIALIZED".equalsIgnoreCase(session.getStatus())) {
            throw new RuntimeException("Cannot start attendance on a completed or cancelled session.");
        }

        session.setActive(true);
        session.setRecognitionActive(true);
        session.setStatus("IN_PROGRESS");
        AttendanceSession saved = repository.save(session);

        // Start Python face recognition subprocess with sessionId
        pythonService.startRecognition(sessionId);

        return saved;
    }

    // Complete Session Manually (Marks all enrolled students as Present, releases room)
    public AttendanceSession completeSessionManually(String sessionId, String teacherId) {
        AttendanceSession session = repository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found with ID: " + sessionId));

        verifyTeacherOwnership(session, teacherId);

        // Mark all students present across all session sections
        attendanceService.markAllStudentsPresent(session);

        session.setActive(false);
        session.setRecognitionActive(false);
        session.setStatus("COMPLETED");
        session.setEndTime(LocalDateTime.now());

        AttendanceSession saved = repository.save(session);

        // Stop Python recognition subprocess
        pythonService.stopRecognition();

        return saved;
    }

    // Mark Session as Cancelled / Not Conducted
    public AttendanceSession cancelSession(String sessionId, String teacherId) {
        AttendanceSession session = repository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found with ID: " + sessionId));

        verifyTeacherOwnership(session, teacherId);

        session.setActive(false);
        session.setRecognitionActive(false);
        session.setStatus("CANCELLED");
        session.setEndTime(LocalDateTime.now());

        AttendanceSession saved = repository.save(session);
        pythonService.stopRecognition();

        return saved;
    }

    // Stop Attendance Session (Standard Complete flow)
    public AttendanceSession stopSession(String id, String teacherId) {
        AttendanceSession session = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Attendance session not found with ID: " + id));

        verifyTeacherOwnership(session, teacherId);

        session.setActive(false);
        session.setRecognitionActive(false);
        session.setStatus("COMPLETED");
        session.setEndTime(LocalDateTime.now());

        AttendanceSession saved = repository.save(session);
        pythonService.stopRecognition();

        return saved;
    }

    // Change Room during active session
    public AttendanceSession changeRoom(String sessionId, String newRoomId, String teacherId) {
        AttendanceSession session = repository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found with ID: " + sessionId));

        verifyTeacherOwnership(session, teacherId);

        if (newRoomId == null || newRoomId.isBlank()) {
            throw new IllegalArgumentException("Room Number cannot be blank.");
        }

        String targetRoom = newRoomId.trim();
        if (targetRoom.equalsIgnoreCase(session.getClassroomId())) {
            return session;
        }

        // Check if target room is already occupied by ANY other session
        Optional<AttendanceSession> activeRoomSession = repository.findByClassroomIdAndActiveTrue(targetRoom);

        if (activeRoomSession.isPresent() && !activeRoomSession.get().getId().equals(sessionId)) {
            AttendanceSession s = activeRoomSession.get();
            throw new RuntimeException("Room " + targetRoom
                    + " is currently occupied by Teacher " + s.getTeacherId()
                    + " (Subject " + s.getSubjectCode() + ").");
        }

        session.setClassroomId(targetRoom);
        return repository.save(session);
    }

    // Get Completed Timetable IDs for a Teacher Today (so completed sessions cannot be restarted)
    public Set<String> getCompletedTimetableIdsToday(String teacherId) {
        if (teacherId == null || teacherId.isBlank()) {
            return Collections.emptySet();
        }

        List<AttendanceSession> todaySessions = repository.findByTeacherIdAndDate(teacherId.trim(), LocalDate.now());
        Set<String> completedIds = new HashSet<>();

        for (AttendanceSession s : todaySessions) {
            if ("COMPLETED".equalsIgnoreCase(s.getStatus())) {
                if (s.getTimetableId() != null && !s.getTimetableId().isBlank()) {
                    completedIds.add(s.getTimetableId());
                }
                if (s.getTimetableIds() != null) {
                    completedIds.addAll(s.getTimetableIds());
                }
            }
        }

        return completedIds;
    }

    // Get Pending / Uncompleted Sessions for a Teacher
    public List<AttendanceSession> getPendingSessions(String teacherId) {
        if (teacherId == null || teacherId.isBlank()) {
            return Collections.emptyList();
        }

        List<AttendanceSession> allTeacherSessions = repository.findByTeacherId(teacherId.trim());
        LocalDate today = LocalDate.now();

        List<AttendanceSession> pending = new ArrayList<>();
        for (AttendanceSession s : allTeacherSessions) {
            boolean isPast = s.getDate() != null && s.getDate().isBefore(today);
            boolean isNotFinalized = !"COMPLETED".equalsIgnoreCase(s.getStatus()) && !"CANCELLED".equalsIgnoreCase(s.getStatus());

            if (isPast && (isNotFinalized || s.isActive())) {
                pending.add(s);
            }
        }

        // Sort by date ascending (oldest pending first)
        pending.sort(Comparator.comparing(AttendanceSession::getDate, Comparator.nullsLast(Comparator.naturalOrder())));
        return pending;
    }

    // Get Sessions by Teacher and Date (for Date-Based Reports)
    public List<AttendanceSession> getSessionsByDate(String teacherId, LocalDate date) {
        if (teacherId != null && !teacherId.isBlank()) {
            return repository.findByTeacherIdAndDate(teacherId.trim(), date);
        }
        return repository.findByDate(date);
    }

    // Get One Session with ownership verification
    public AttendanceSession getSession(String id, String teacherId) {
        AttendanceSession session = repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Attendance session not found with ID: " + id));

        verifyTeacherOwnership(session, teacherId);
        return session;
    }

    public AttendanceSession getSession(String id) {
        return getSession(id, null);
    }

    // Get All Sessions
    public List<AttendanceSession> getAllSessions() {
        return repository.findAll();
    }

    // Get Active Sessions
    public List<AttendanceSession> getActiveSessions() {
        return repository.findByActiveTrue();
    }

    // Get Active Session of a specific Teacher
    public AttendanceSession getActiveSessionByTeacher(String teacherId) {
        return repository.findByTeacherIdAndActiveTrue(teacherId).orElse(null);
    }

    // Get currently occupied room numbers
    public List<String> getOccupiedRooms() {
        return repository.findByActiveTrue()
                .stream()
                .map(AttendanceSession::getClassroomId)
                .filter(r -> r != null && !r.isBlank())
                .distinct()
                .toList();
    }

    private void verifyTeacherOwnership(AttendanceSession session, String teacherId) {
        if (teacherId != null && !teacherId.isBlank()) {
            if (!session.getTeacherId().equalsIgnoreCase(teacherId.trim())) {
                throw new RuntimeException("Access Denied: You do not have permission to access another teacher's session.");
            }
        }
    }
}