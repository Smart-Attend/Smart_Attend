import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Calendar,
  Clock,
  MapPin,
  BookOpen,
  Users,
  Play,
  Square,
  AlertCircle,
  Camera,
  CheckCircle2,
  ArrowLeft,
  RefreshCw,
  Edit3,
  Layers,
  Sparkles,
  ShieldCheck,
  Eye,
  Check,
} from "lucide-react";

import {
  getSession,
  startAttendance,
  completeSessionManually,
  changeRoom,
  stopAttendance,
  getAttendanceBySession,
  getOccupiedRooms,
  recognizeFrame,
} from "../../services/attendanceService";
import { getAllClassrooms } from "../../services/classroomService";

export default function StartAttendance() {
  const { sessionId } = useParams();
  const navigate = useNavigate();

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const isRecognizingRef = useRef(false);

  const [session, setSession] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [occupiedRooms, setOccupiedRooms] = useState([]);
  const [teacher, setTeacher] = useState(null);

  const [isAttendanceRunning, setIsAttendanceRunning] = useState(false);
  const [isStartingAttendance, setIsStartingAttendance] = useState(false);
  const [isCompletingManually, setIsCompletingManually] = useState(false);
  const [isEndingAttendance, setIsEndingAttendance] = useState(false);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [recentDetection, setRecentDetection] = useState(null);

  const [isChangingRoom, setIsChangingRoom] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(true);

  // Start webcam
  const startCamera = useCallback(async () => {
    setCameraError("");
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: "user",
        },
        audio: false,
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraActive(true);
    } catch (err) {
      console.error("Teacher camera error:", err);
      setCameraError(
        "Could not access webcam. Please ensure camera permissions are allowed."
      );
      setCameraActive(false);
    }
  }, []);

  // Stop webcam
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    const loggedTeacher = JSON.parse(localStorage.getItem("teacher"));
    if (!loggedTeacher) {
      navigate("/teacher/login");
      return;
    }
    setTeacher(loggedTeacher);

    loadInitialData(loggedTeacher.teacherId);

    return () => {
      stopCamera();
    };
  }, [sessionId]);

  // Turn camera on/off when isAttendanceRunning changes
  useEffect(() => {
    if (isAttendanceRunning) {
      startCamera();
    } else {
      stopCamera();
    }
  }, [isAttendanceRunning, startCamera, stopCamera]);

  // Polling for recognized students when attendance is actively running
  useEffect(() => {
    let interval = null;
    if (isAttendanceRunning && sessionId) {
      loadAttendanceList();
      interval = setInterval(() => {
        loadAttendanceList();
      }, 2000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isAttendanceRunning, sessionId]);

  // Real-time frame recognition loop from browser camera
  useEffect(() => {
    let frameInterval = null;
    if (isAttendanceRunning && cameraActive && sessionId) {
      frameInterval = setInterval(async () => {
        if (
          isRecognizingRef.current ||
          !videoRef.current ||
          !canvasRef.current
        ) {
          return;
        }

        try {
          const video = videoRef.current;
          const canvas = canvasRef.current;

          if (video.readyState < 2) return;

          canvas.width = video.videoWidth || 640;
          canvas.height = video.videoHeight || 480;

          const ctx = canvas.getContext("2d");
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const base64 = canvas.toDataURL("image/jpeg", 0.85);

          isRecognizingRef.current = true;
          const response = await recognizeFrame(sessionId, base64);
          const data = typeof response === "string" ? JSON.parse(response) : response;

          if (data && data.recognized && data.recognized.length > 0) {
            const first = data.recognized[0];
            setRecentDetection({
              name: first.name,
              usn: first.usn,
              confidence: first.confidence,
              time: new Date().toLocaleTimeString(),
            });
            loadAttendanceList();
          }
        } catch (err) {
          // Frame error handled gracefully
        } finally {
          isRecognizingRef.current = false;
        }
      }, 1500);
    }

    return () => {
      if (frameInterval) clearInterval(frameInterval);
    };
  }, [isAttendanceRunning, cameraActive, sessionId]);

  const loadInitialData = async (teacherId) => {
    setLoading(true);
    setErrorMessage("");
    try {
      const [sessionData, roomsData, occupied] = await Promise.all([
        getSession(sessionId, teacherId),
        getAllClassrooms(),
        getOccupiedRooms(),
      ]);

      setSession(sessionData);
      setSelectedRoom(sessionData.classroomId);
      setIsAttendanceRunning(sessionData.recognitionActive || false);
      setClassrooms(Array.isArray(roomsData) ? roomsData : []);
      setOccupiedRooms(Array.isArray(occupied) ? occupied : []);

      if (sessionData.recognitionActive) {
        loadAttendanceList();
      }
    } catch (err) {
      console.error(err);
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to load session details or access denied.";
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  const loadAttendanceList = async () => {
    try {
      const data = await getAttendanceBySession(sessionId);
      setAttendance(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error loading attendance list:", err);
    }
  };

  // Start AI Attendance & Camera
  const handleStartAttendance = async () => {
    setIsStartingAttendance(true);
    setErrorMessage("");
    try {
      const updated = await startAttendance(sessionId, teacher?.teacherId);
      setSession(updated);
      setIsAttendanceRunning(true);
      loadAttendanceList();
    } catch (err) {
      console.error(err);
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Failed to start AI face recognition.";
      setErrorMessage(msg);
    } finally {
      setIsStartingAttendance(false);
    }
  };

  // Complete Session Manually (Mark All Present)
  const handleCompleteManually = async () => {
    const confirmManual = window.confirm(
      "Mark all enrolled students as Present for this session and complete attendance?"
    );
    if (!confirmManual) return;

    setIsCompletingManually(true);
    try {
      stopCamera();
      await completeSessionManually(sessionId, teacher?.teacherId);
      navigate(`/teacher/attendance-report/${sessionId}`);
    } catch (err) {
      console.error(err);
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Failed to mark all students present.";
      setErrorMessage(msg);
      setIsCompletingManually(false);
    }
  };

  // Change Room during active session
  const handleSaveRoomChange = async () => {
    if (!selectedRoom || selectedRoom === session?.classroomId) {
      setIsChangingRoom(false);
      return;
    }

    try {
      const updated = await changeRoom(sessionId, selectedRoom, teacher?.teacherId);
      setSession(updated);
      setIsChangingRoom(false);
      const occupied = await getOccupiedRooms();
      setOccupiedRooms(Array.isArray(occupied) ? occupied : []);
    } catch (err) {
      console.error(err);
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to change room.";
      setErrorMessage(msg);
    }
  };

  // End Attendance Session & Release Room
  const handleEndAttendance = async () => {
    const confirmEnd = window.confirm(
      "Are you sure you want to end this attendance session? The camera will be stopped, the room released, and the report generated."
    );
    if (!confirmEnd) return;

    setIsEndingAttendance(true);
    try {
      stopCamera();
      await stopAttendance(sessionId, teacher?.teacherId);
      navigate(`/teacher/attendance-report/${sessionId}`);
    } catch (err) {
      console.error(err);
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Unable to stop attendance.";
      setErrorMessage(msg);
      setIsEndingAttendance(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-8">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-10 w-10 border-4 border-blue-600 border-t-transparent mb-3"></div>
          <p className="font-semibold text-slate-600">Loading session details...</p>
        </div>
      </div>
    );
  }

  if (errorMessage && !session) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-8">
        <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-lg border border-red-200 text-center space-y-4">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto" />
          <h2 className="text-xl font-bold text-slate-900">Access Issue</h2>
          <p className="text-slate-600 text-sm">{errorMessage}</p>
          <button
            onClick={() => navigate("/teacher/dashboard")}
            className="w-full bg-slate-800 text-white py-3 rounded-xl font-semibold hover:bg-slate-900 transition"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Top Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <button
            onClick={() => {
              stopCamera();
              navigate("/teacher/dashboard");
            }}
            className="flex items-center gap-2 text-slate-600 hover:text-blue-600 font-semibold text-sm transition"
          >
            <ArrowLeft size={18} />
            Dashboard
          </button>

          {/* Live Status Indicator */}
          <div className="flex items-center gap-2">
            {isAttendanceRunning ? (
              <span className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold px-4 py-1.5 rounded-full text-xs animate-pulse">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
                AI Face Recognition Live • Camera Streaming
              </span>
            ) : (
              <span className="inline-flex items-center gap-2 bg-slate-100 text-slate-700 border border-slate-200 font-bold px-4 py-1.5 rounded-full text-xs">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                Session Initialized • Room {session?.classroomId} Reserved • Camera OFF
              </span>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto p-6 md:p-8 space-y-6">
        {/* Error Notification */}
        {errorMessage && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start gap-3 text-red-700 text-sm animate-in fade-in font-semibold">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div className="flex-1">{errorMessage}</div>
          </div>
        )}

        {/* Session Info Card */}
        {session && (
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm space-y-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-100 pb-6">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-blue-600 uppercase tracking-wider bg-blue-50 px-3 py-1 rounded-lg border border-blue-100">
                    {session.subjectCode}
                  </span>
                  {session.combined && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-purple-700 bg-purple-50 px-3 py-1 rounded-lg border border-purple-200">
                      <Layers size={12} />
                      Combined Sections
                    </span>
                  )}
                </div>
                <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 mt-2">
                  Class Attendance Session
                </h1>
                <p className="text-slate-500 text-sm mt-0.5">
                  Assigned Teacher: <strong>{session.teacherId}</strong>
                </p>
              </div>

              {/* Room Badge / Switcher */}
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs text-slate-500 font-semibold">Allocated Room</div>
                  {!isChangingRoom ? (
                    <div className="text-lg font-bold text-slate-900 flex items-center gap-1.5 mt-0.5">
                      <MapPin size={18} className="text-rose-600" />
                      Room {session.classroomId}
                    </div>
                  ) : (
                    <select
                      value={selectedRoom}
                      onChange={(e) => setSelectedRoom(e.target.value)}
                      className="mt-1 text-sm border border-slate-300 rounded-xl p-2 font-semibold bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                      {classrooms.map((c) => {
                        const isOccupied =
                          occupiedRooms.includes(c.roomNumber) &&
                          c.roomNumber !== session.classroomId;
                        return (
                          <option
                            key={c.id}
                            value={c.roomNumber}
                            disabled={isOccupied}
                            className={isOccupied ? "text-red-500" : ""}
                          >
                            Room {c.roomNumber} {c.building ? `(${c.building})` : ""}
                            {isOccupied ? " [Occupied]" : ""}
                          </option>
                        );
                      })}
                    </select>
                  )}
                </div>

                {!isChangingRoom ? (
                  <button
                    onClick={() => setIsChangingRoom(true)}
                    className="p-2.5 text-blue-600 hover:bg-blue-50 rounded-xl transition border border-transparent hover:border-blue-100"
                    title="Change Room"
                  >
                    <Edit3 size={18} />
                  </button>
                ) : (
                  <div className="flex gap-1.5">
                    <button
                      onClick={handleSaveRoomChange}
                      className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3 py-2 rounded-xl transition"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => {
                        setSelectedRoom(session.classroomId);
                        setIsChangingRoom(false);
                      }}
                      className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold px-3 py-2 rounded-xl transition"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Meta Attributes Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="text-xs text-slate-500 font-semibold flex items-center gap-1">
                  <Calendar size={13} className="text-blue-600" />
                  Date
                </div>
                <div className="text-sm font-bold text-slate-900 mt-1">
                  {session.date ? String(session.date) : "Today"}
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="text-xs text-slate-500 font-semibold flex items-center gap-1">
                  <Users size={13} className="text-amber-600" />
                  Section(s)
                </div>
                <div className="text-sm font-bold text-slate-900 mt-1">
                  Section {session.sectionIds?.join(", ")}
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="text-xs text-slate-500 font-semibold flex items-center gap-1">
                  <Clock size={13} className="text-indigo-600" />
                  Scheduled Time
                </div>
                <div className="text-sm font-bold text-slate-900 mt-1">
                  {session.scheduledStartTime && session.scheduledEndTime
                    ? `${session.scheduledStartTime} - ${session.scheduledEndTime}`
                    : "Class Schedule"}
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="text-xs text-slate-500 font-semibold flex items-center gap-1">
                  <CheckCircle2 size={13} className="text-emerald-600" />
                  Present Count
                </div>
                <div className="text-sm font-bold text-emerald-600 mt-1">
                  {attendance.length} Recognized
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Camera Activation & Attendance Controller */}
        {!isAttendanceRunning ? (
          <div className="bg-gradient-to-br from-blue-900 via-indigo-900 to-slate-900 text-white rounded-3xl p-8 md:p-12 text-center shadow-xl space-y-6">
            <div className="w-20 h-20 bg-white/10 rounded-3xl flex items-center justify-center mx-auto backdrop-blur-md border border-white/10">
              <Camera className="w-10 h-10 text-blue-300" />
            </div>

            <div className="max-w-xl mx-auto space-y-2">
              <h2 className="text-2xl md:text-3xl font-black tracking-tight">
                Ready to take attendance?
              </h2>
              <p className="text-blue-200 text-sm leading-relaxed">
                Room <strong>{session?.classroomId}</strong> is reserved for this session.
                Click below to activate the live camera and automated AI face recognition.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <button
                onClick={handleStartAttendance}
                disabled={isStartingAttendance}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white font-extrabold text-base px-8 py-4 rounded-2xl shadow-2xl shadow-blue-500/40 hover:scale-105 transition duration-200 cursor-pointer"
              >
                <Play size={20} fill="currentColor" />
                {isStartingAttendance ? "Opening Live Camera & AI..." : "Start Attendance (Live Camera)"}
              </button>

              <button
                onClick={handleCompleteManually}
                disabled={isCompletingManually}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/15 hover:bg-white/25 text-white border border-white/20 font-bold text-sm px-6 py-4 rounded-2xl transition cursor-pointer"
              >
                <CheckCircle2 size={18} className="text-emerald-400" />
                {isCompletingManually ? "Marking All Present..." : "Complete Session (Mark All Present)"}
              </button>
            </div>
          </div>
        ) : (
          /* Step 3: Live Attendance Screen with Visible Camera Feed */
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-emerald-500 animate-ping"></span>
                  Live Face Recognition Active
                </h3>
                <p className="text-sm text-slate-500 mt-1">
                  Students facing the camera are automatically recognized and recorded as Present.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleCompleteManually}
                  disabled={isCompletingManually}
                  className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold px-4 py-3 rounded-2xl transition text-xs sm:text-sm flex items-center gap-1.5"
                >
                  <CheckCircle2 size={16} />
                  Mark All Present
                </button>

                <button
                  onClick={handleEndAttendance}
                  disabled={isEndingAttendance}
                  className="inline-flex items-center gap-2 bg-rose-600 hover:bg-rose-700 text-white font-bold px-6 py-3 rounded-2xl shadow-lg shadow-rose-600/25 transition whitespace-nowrap text-xs sm:text-sm"
                >
                  <Square size={16} fill="currentColor" />
                  {isEndingAttendance ? "Ending Session..." : "End Attendance & View Report"}
                </button>
              </div>
            </div>

            {/* Recognition Notification Flash Banner */}
            {recentDetection && (
              <div className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white p-4 rounded-2xl shadow-md flex items-center justify-between animate-in fade-in zoom-in-95">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-emerald-100">
                      Attendance Recorded
                    </div>
                    <div className="font-bold text-sm">
                      {recentDetection.name} ({recentDetection.usn})
                    </div>
                  </div>
                </div>
                <div className="text-xs bg-white/20 px-3 py-1 rounded-full font-bold">
                  {recentDetection.time}
                </div>
              </div>
            )}

            {/* Grid Layout: Live Visible Camera Feed (Left) & Present Students Table (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Live Camera Feed Container */}
              <div className="lg:col-span-6 bg-slate-900 rounded-3xl overflow-hidden shadow-lg border border-slate-800 relative aspect-video flex items-center justify-center">
                {/* Live Video Stream */}
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover transform -scale-x-100"
                />

                {/* Hidden Canvas for Live Recognition Extractions */}
                <canvas ref={canvasRef} className="hidden" />

                {/* Camera Error Message */}
                {cameraError && (
                  <div className="absolute inset-0 bg-slate-900/95 flex flex-col items-center justify-center p-6 text-center text-white space-y-3 z-30">
                    <AlertCircle className="w-12 h-12 text-rose-500" />
                    <p className="font-bold text-base">{cameraError}</p>
                    <button
                      onClick={startCamera}
                      className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition"
                    >
                      <RefreshCw size={14} /> Retry Camera
                    </button>
                  </div>
                )}

                {/* Scanning HUD Overlay */}
                {cameraActive && !cameraError && (
                  <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-10">
                    {/* Face Target Frame */}
                    <div className="w-52 h-64 sm:w-60 sm:h-72 rounded-3xl border-2 border-dashed border-emerald-400/80 bg-emerald-400/5 shadow-[0_0_20px_rgba(52,211,153,0.3)] flex items-center justify-center relative overflow-hidden">
                      {/* Corner Accents */}
                      <div className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-emerald-400 rounded-tl-xl"></div>
                      <div className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-emerald-400 rounded-tr-xl"></div>
                      <div className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-emerald-400 rounded-bl-xl"></div>
                      <div className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-emerald-400 rounded-br-xl"></div>

                      {/* Scanning Horizontal Laser Beam */}
                      <div className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_12px_rgba(52,211,153,0.9)] animate-laser-scan"></div>
                    </div>
                  </div>
                )}

                {/* Top Overlay Banner */}
                {cameraActive && (
                  <div className="absolute top-4 inset-x-4 flex justify-between items-center z-20 pointer-events-none">
                    <div className="bg-slate-900/85 backdrop-blur-md border border-white/10 text-white px-3.5 py-1.5 rounded-2xl flex items-center gap-2 text-xs font-bold shadow-lg">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
                      AI Scanner Active
                    </div>

                    <div className="bg-slate-900/85 backdrop-blur-md border border-white/10 text-emerald-300 px-3 py-1.5 rounded-2xl text-xs font-extrabold flex items-center gap-1.5">
                      <Check size={14} strokeWidth={3} />
                      {attendance.length} Recognized
                    </div>
                  </div>
                )}
              </div>

              {/* Recognized Students Table */}
              <div className="lg:col-span-6 bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                  <h4 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    Present Students ({attendance.length})
                  </h4>
                  <div className="text-xs text-slate-400 flex items-center gap-1.5">
                    <RefreshCw size={12} className="animate-spin" />
                    Live auto-sync
                  </div>
                </div>

                <div className="overflow-x-auto max-h-[380px] overflow-y-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="sticky top-0 bg-slate-50 z-10">
                      <tr className="border-b border-slate-200 text-slate-600 text-xs font-bold uppercase tracking-wider">
                        <th className="px-6 py-4">#</th>
                        <th className="px-6 py-4">USN</th>
                        <th className="px-6 py-4">Student Name</th>
                        <th className="px-6 py-4">Status</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100 text-sm">
                      {attendance.map((record, index) => (
                        <tr key={record.id || record.usn} className="hover:bg-slate-50/60 animate-in fade-in">
                          <td className="px-6 py-3.5 text-slate-400 font-medium">
                            {index + 1}
                          </td>
                          <td className="px-6 py-3.5 font-bold text-slate-900">
                            {record.usn}
                          </td>
                          <td className="px-6 py-3.5 font-medium text-slate-700">
                            {record.studentName || "-"}
                          </td>
                          <td className="px-6 py-3.5">
                            <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-xl text-xs font-bold">
                              <CheckCircle2 size={13} />
                              Present
                            </span>
                          </td>
                        </tr>
                      ))}

                      {attendance.length === 0 && (
                        <tr>
                          <td colSpan="4" className="text-center py-12 text-slate-400">
                            <Camera className="w-10 h-10 mx-auto mb-2 opacity-30 text-slate-400" />
                            <p className="font-semibold text-slate-600">
                              No students recognized yet
                            </p>
                            <p className="text-xs text-slate-400 mt-0.5">
                              Students facing the camera will appear here automatically.
                            </p>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}