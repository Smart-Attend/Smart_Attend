import { useState, useRef, useEffect, useCallback } from "react";
import {
  Camera,
  X,
  RotateCcw,
  CheckCircle2,
  Sparkles,
  Play,
  Check,
  AlertCircle,
  RefreshCw,
  Eye,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import { registerFaceWithImages } from "../../services/studentService";

const POSES = [
  {
    id: "center",
    name: "Look Center",
    subtitle: "Look directly straight at the camera",
    icon: "👤",
    angle: "Center / Front",
  },
  {
    id: "left",
    name: "Turn Left",
    subtitle: "Turn head slightly to your left (15°-30°)",
    icon: "👈",
    angle: "Left Profile",
  },
  {
    id: "right",
    name: "Turn Right",
    subtitle: "Turn head slightly to your right (15°-30°)",
    icon: "👉",
    angle: "Right Profile",
  },
  {
    id: "up",
    name: "Look Up",
    subtitle: "Tilt chin and face slightly upward",
    icon: "👆",
    angle: "Upward Tilt",
  },
  {
    id: "down",
    name: "Look Down",
    subtitle: "Tilt face slightly downward",
    icon: "👇",
    angle: "Downward Tilt",
  },
];

const BURST_COUNT_PER_POSE = 4; // Total = 5 poses * 4 bursts = 20 photos

export default function FaceRegistrationModal({
  isOpen,
  onClose,
  student,
  onRegistrationSuccess,
}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  const [currentPoseIndex, setCurrentPoseIndex] = useState(0);
  const [capturedImagesByPose, setCapturedImagesByPose] = useState({
    center: [],
    left: [],
    right: [],
    up: [],
    down: [],
  });

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [isAutoCapturing, setIsAutoCapturing] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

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
      console.error("Camera access error:", err);
      setCameraError(
        "Could not access webcam. Please make sure camera permissions are allowed in your browser."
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
    setIsAutoCapturing(false);
    setCountdown(null);
  }, []);

  useEffect(() => {
    if (isOpen && student) {
      setCurrentPoseIndex(0);
      setCapturedImagesByPose({
        center: [],
        left: [],
        right: [],
        up: [],
        down: [],
      });
      setSubmitError("");
      setSuccessMessage("");
      startCamera();
    } else {
      stopCamera();
    }

    return () => {
      stopCamera();
    };
  }, [isOpen, student, startCamera, stopCamera]);

  // Capture single frame from video element
  const captureFrame = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return null;
    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    const ctx = canvas.getContext("2d");
    // Draw mirrored to match video preview
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    return canvas.toDataURL("image/jpeg", 0.92);
  }, []);

  // Manual Capture for Current Pose
  const handleManualCapture = () => {
    const activePose = POSES[currentPoseIndex];
    const bursts = [];
    for (let i = 0; i < BURST_COUNT_PER_POSE; i++) {
      const img = captureFrame();
      if (img) bursts.push(img);
    }

    if (bursts.length > 0) {
      setCapturedImagesByPose((prev) => ({
        ...prev,
        [activePose.id]: bursts,
      }));

      // Auto advance to next incomplete pose
      if (currentPoseIndex < POSES.length - 1) {
        setCurrentPoseIndex(currentPoseIndex + 1);
      }
    }
  };

  // Run Guided Auto-Capture Sequence
  const handleStartAutoCapture = async () => {
    if (isAutoCapturing) return;
    setIsAutoCapturing(true);
    setSubmitError("");

    for (let pIdx = 0; pIdx < POSES.length; pIdx++) {
      setCurrentPoseIndex(pIdx);
      const pose = POSES[pIdx];

      // 3-second countdown
      for (let c = 3; c > 0; c--) {
        setCountdown(c);
        await new Promise((res) => setTimeout(res, 800));
      }
      setCountdown("SNAP!");
      await new Promise((res) => setTimeout(res, 200));

      // Burst capture 4 images with slight interval
      const burstImages = [];
      for (let b = 0; b < BURST_COUNT_PER_POSE; b++) {
        const frame = captureFrame();
        if (frame) burstImages.push(frame);
        await new Promise((res) => setTimeout(res, 120));
      }

      setCapturedImagesByPose((prev) => ({
        ...prev,
        [pose.id]: burstImages,
      }));

      setCountdown(null);
      await new Promise((res) => setTimeout(res, 400));
    }

    setIsAutoCapturing(false);
  };

  // Retake a specific pose
  const handleRetakePose = (poseIndex) => {
    const pose = POSES[poseIndex];
    setCapturedImagesByPose((prev) => ({
      ...prev,
      [pose.id]: [],
    }));
    setCurrentPoseIndex(poseIndex);
  };

  // Reset all captured poses
  const handleResetAll = () => {
    setCapturedImagesByPose({
      center: [],
      left: [],
      right: [],
      up: [],
      down: [],
    });
    setCurrentPoseIndex(0);
    setSubmitError("");
    setSuccessMessage("");
  };

  // Check how many poses are captured
  const completedPosesCount = POSES.filter(
    (p) => capturedImagesByPose[p.id]?.length > 0
  ).length;

  const allPosesCompleted = completedPosesCount === POSES.length;

  // Flatten all captured photos into a single list for backend
  const getAllCapturedPhotos = () => {
    const all = [];
    POSES.forEach((p) => {
      const list = capturedImagesByPose[p.id] || [];
      all.push(...list);
    });
    return all;
  };

  // Submit and Generate Embeddings
  const handleSaveAndRegister = async () => {
    const photos = getAllCapturedPhotos();
    if (photos.length === 0) {
      setSubmitError("Please capture photos before submitting.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");
    setSuccessMessage("");

    try {
      const responseMessage = await registerFaceWithImages(
        student.id,
        photos
      );

      setSuccessMessage(
        typeof responseMessage === "string"
          ? responseMessage
          : "Face Registered Successfully with High-Accuracy Embeddings!"
      );

      setTimeout(() => {
        stopCamera();
        if (onRegistrationSuccess) {
          onRegistrationSuccess(student.id);
        }
        onClose();
      }, 1500);
    } catch (err) {
      console.error(err);
      const msg =
        err.response?.data?.message ||
        err.response?.data ||
        "Failed to generate facial embeddings. Please ensure lighting is adequate and face is clearly visible.";
      setSubmitError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen || !student) return null;

  const activePose = POSES[currentPoseIndex];

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex justify-center items-center z-50 p-4 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl overflow-hidden border border-slate-200 flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-600/30 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white tracking-wide">
                  Student Face Registration
                </h2>
                <span className="bg-blue-500/20 text-blue-300 border border-blue-400/30 px-2.5 py-0.5 rounded-full text-xs font-semibold">
                  {student.usn}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {student.name} • Dept: {student.department || "N/A"} • Sec:{" "}
                {student.section || "A"} • Sem {student.semester || 1}
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              stopCamera();
              onClose();
            }}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition"
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-slate-50">
          {/* Notifications */}
          {submitError && (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-start gap-3 text-red-700 text-sm font-semibold">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <div>{submitError}</div>
            </div>
          )}

          {successMessage && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3 text-emerald-800 text-sm font-bold animate-in fade-in">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 flex-shrink-0" />
              <div>{successMessage}</div>
            </div>
          )}

          {/* Pose Stepper Bar */}
          <div className="grid grid-cols-5 gap-2">
            {POSES.map((pose, idx) => {
              const isCompleted = capturedImagesByPose[pose.id]?.length > 0;
              const isActive = currentPoseIndex === idx;

              return (
                <button
                  key={pose.id}
                  onClick={() => !isAutoCapturing && setCurrentPoseIndex(idx)}
                  disabled={isAutoCapturing}
                  className={`p-3 rounded-2xl border text-left transition relative flex flex-col justify-between ${
                    isActive
                      ? "bg-blue-600 text-white border-blue-600 shadow-md shadow-blue-500/20 scale-[1.02]"
                      : isCompleted
                      ? "bg-emerald-50 text-emerald-900 border-emerald-200 hover:bg-emerald-100/80"
                      : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-1">
                    <span className="text-base">{pose.icon}</span>
                    {isCompleted ? (
                      <span className="w-5 h-5 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xs">
                        <Check size={12} strokeWidth={3} />
                      </span>
                    ) : (
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                          isActive
                            ? "bg-white/20 text-white"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {idx + 1}
                      </span>
                    )}
                  </div>
                  <div>
                    <div
                      className={`text-xs font-bold leading-tight ${
                        isActive ? "text-white" : "text-slate-800"
                      }`}
                    >
                      {pose.name}
                    </div>
                    <div
                      className={`text-[10px] font-medium truncate ${
                        isActive ? "text-blue-100" : "text-slate-400"
                      }`}
                    >
                      {isCompleted ? "Captured (4)" : pose.angle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Camera Viewport & Guidance */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Live Camera Feed Container */}
            <div className="lg:col-span-8 bg-slate-900 rounded-3xl overflow-hidden shadow-lg border border-slate-800 relative aspect-video flex items-center justify-center">
              {/* Live Video Stream */}
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover transform -scale-x-100"
              />

              {/* Hidden Canvas for High-Res Extraction */}
              <canvas ref={canvasRef} className="hidden" />

              {/* Camera Error Message */}
              {cameraError && (
                <div className="absolute inset-0 bg-slate-900/90 flex flex-col items-center justify-center p-6 text-center text-white space-y-3 z-30">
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

              {/* Face Target / Framing Oval Overlay */}
              {cameraActive && !cameraError && (
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-10">
                  {/* Oval Face Guide */}
                  <div
                    className={`w-48 h-64 sm:w-56 sm:h-72 rounded-[50%] border-2 transition-all duration-300 flex items-center justify-center relative overflow-hidden ${
                      countdown
                        ? "border-amber-400 bg-amber-400/10 shadow-[0_0_25px_rgba(251,191,36,0.5)]"
                        : capturedImagesByPose[activePose.id]?.length > 0
                        ? "border-emerald-400 bg-emerald-400/5 shadow-[0_0_20px_rgba(52,211,153,0.3)]"
                        : "border-cyan-400/80 border-dashed bg-cyan-400/5 shadow-[0_0_15px_rgba(34,211,238,0.2)]"
                    }`}
                  >
                    {/* Animated Scanning Beam */}
                    <div className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-300 to-transparent shadow-[0_0_12px_rgba(34,211,238,0.8)] animate-laser-scan pointer-events-none"></div>

                    {/* Centering Crosshair */}
                    <div className="w-6 h-6 border-t border-b border-white/20 relative">
                      <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-l border-r border-white/20 h-6 -translate-x-1/2 left-1/2"></div>
                    </div>
                  </div>
                </div>
              )}

              {/* Live Pose Indicator Banner */}
              {cameraActive && (
                <div className="absolute top-4 inset-x-4 flex justify-between items-center z-20 pointer-events-none">
                  <div className="bg-slate-900/80 backdrop-blur-md border border-white/10 text-white px-4 py-2 rounded-2xl flex items-center gap-2 shadow-lg">
                    <span className="text-xl">{activePose.icon}</span>
                    <div>
                      <div className="text-xs font-extrabold text-blue-300 uppercase tracking-wider">
                        {activePose.name}
                      </div>
                      <div className="text-[11px] text-slate-300">
                        {activePose.subtitle}
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-900/80 backdrop-blur-md border border-white/10 text-white px-3 py-1.5 rounded-2xl text-xs font-bold flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                    Live Camera
                  </div>
                </div>
              )}

              {/* Countdown Overlay during Auto Capture */}
              {countdown && (
                <div className="absolute inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-30 animate-in fade-in">
                  <div className="bg-blue-600 text-white text-5xl font-black w-24 h-24 rounded-full flex items-center justify-center shadow-2xl border-4 border-white/30 animate-bounce">
                    {countdown}
                  </div>
                </div>
              )}
            </div>

            {/* Controls & Active Pose Preview */}
            <div className="lg:col-span-4 space-y-4">
              {/* Guidance Box */}
              <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
                <div className="flex items-center gap-2 text-slate-900 font-extrabold text-sm">
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  Multi-Angle Face Registration
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  To ensure 99%+ recognition accuracy in all lighting
                  conditions, capture the student facing 5 different angles.
                </p>

                {/* Progress bar */}
                <div>
                  <div className="flex justify-between text-xs font-bold text-slate-600 mb-1.5">
                    <span>Overall Progress</span>
                    <span className="text-blue-600">
                      {completedPosesCount} of {POSES.length} Angles
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-300"
                      style={{
                        width: `${(completedPosesCount / POSES.length) * 100}%`,
                      }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2.5">
                {/* Auto Capture Mode */}
                <button
                  onClick={handleStartAutoCapture}
                  disabled={isAutoCapturing || isSubmitting || !cameraActive}
                  className="w-full flex items-center justify-center gap-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 text-white font-extrabold text-sm py-3.5 px-4 rounded-2xl shadow-lg shadow-blue-500/25 transition duration-150"
                >
                  <Sparkles size={18} />
                  {isAutoCapturing
                    ? "Capturing All Angles..."
                    : "Auto-Capture All 5 Angles"}
                </button>

                {/* Manual Step Capture */}
                <button
                  onClick={handleManualCapture}
                  disabled={isAutoCapturing || isSubmitting || !cameraActive}
                  className="w-full flex items-center justify-center gap-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-bold text-xs py-3 px-4 rounded-2xl transition shadow-sm"
                >
                  <Camera size={16} className="text-slate-600" />
                  Capture Current Angle ({activePose.name})
                </button>

                {completedPosesCount > 0 && (
                  <button
                    onClick={handleResetAll}
                    disabled={isAutoCapturing || isSubmitting}
                    className="w-full flex items-center justify-center gap-1.5 text-slate-500 hover:text-rose-600 font-semibold text-xs py-2 transition"
                  >
                    <RotateCcw size={14} /> Retake All Angles
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Captured Photos Gallery Strip */}
          <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
            <div className="flex justify-between items-center mb-3">
              <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <Eye size={14} className="text-blue-600" />
                Captured Angles Gallery ({getAllCapturedPhotos().length} Photos)
              </h4>
              <span className="text-[11px] text-slate-400">
                Click any thumbnail to retake that angle
              </span>
            </div>

            <div className="grid grid-cols-5 gap-3">
              {POSES.map((pose, idx) => {
                const photos = capturedImagesByPose[pose.id] || [];
                const thumbnail = photos[0];

                return (
                  <div
                    key={pose.id}
                    onClick={() => !isAutoCapturing && handleRetakePose(idx)}
                    className={`group relative rounded-2xl border-2 overflow-hidden aspect-square flex flex-col items-center justify-center cursor-pointer transition ${
                      photos.length > 0
                        ? "border-emerald-400 bg-emerald-50/50 hover:border-emerald-500"
                        : "border-dashed border-slate-200 bg-slate-50 hover:border-slate-300"
                    }`}
                  >
                    {thumbnail ? (
                      <>
                        <img
                          src={thumbnail}
                          alt={pose.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex flex-col items-center justify-center text-white text-[10px] font-bold p-1 text-center">
                          <RotateCcw size={14} className="mb-1" />
                          Retake
                        </div>
                        <div className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                          <Check size={10} strokeWidth={3} />
                        </div>
                        <div className="absolute bottom-1 inset-x-1 bg-slate-900/80 backdrop-blur-xs text-white text-[9px] font-bold px-1.5 py-0.5 rounded-md truncate text-center">
                          {pose.name}
                        </div>
                      </>
                    ) : (
                      <div className="text-center p-2 text-slate-400">
                        <span className="text-lg opacity-40">{pose.icon}</span>
                        <div className="text-[10px] font-semibold mt-1">
                          {pose.name}
                        </div>
                        <div className="text-[8px] text-slate-400">Pending</div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="bg-white px-6 py-4 border-t border-slate-200 flex items-center justify-between">
          <div className="text-xs text-slate-500">
            {allPosesCompleted ? (
              <span className="text-emerald-600 font-bold flex items-center gap-1.5">
                <CheckCircle2 size={16} /> All 5 angles captured! Ready to
                generate embeddings.
              </span>
            ) : (
              <span>
                Please capture all 5 angles ({completedPosesCount}/5 completed).
              </span>
            )}
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => {
                stopCamera();
                onClose();
              }}
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-700 font-semibold text-xs transition"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleSaveAndRegister}
              disabled={
                isSubmitting ||
                getAllCapturedPhotos().length === 0 ||
                !allPosesCompleted
              }
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-extrabold text-xs shadow-lg shadow-emerald-600/20 transition"
            >
              {isSubmitting ? (
                <>
                  <RefreshCw size={14} className="animate-spin" />
                  Generating Facial Embeddings...
                </>
              ) : (
                <>
                  <Check size={14} strokeWidth={3} />
                  Save & Register Face
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
