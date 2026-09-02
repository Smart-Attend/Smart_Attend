import { useState, useEffect } from "react";
import { X, Layers, Clock, MapPin, AlertCircle, BookOpen, Check } from "lucide-react";

export default function CombineSectionsModal({
  isOpen,
  onClose,
  onCombine,
  todaySessions,
  classrooms,
  occupiedRooms,
  subjectsMap,
}) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedIds([]);
      setSelectedRoom("");
      setErrorMessage("");
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const toggleSession = (session) => {
    setErrorMessage("");
    const isSelected = selectedIds.includes(session.id);

    if (isSelected) {
      const updated = selectedIds.filter((id) => id !== session.id);
      setSelectedIds(updated);
      if (updated.length === 0) {
        setSelectedRoom("");
      }
    } else {
      // Check if another session with the same section is already selected
      const alreadySelectedSessions = todaySessions.filter((s) =>
        selectedIds.includes(s.id)
      );
      const duplicateSection = alreadySelectedSessions.find(
        (s) => s.sectionId === session.sectionId
      );

      if (duplicateSection) {
        setErrorMessage(
          `Cannot select multiple sessions for Section ${session.sectionId}. Each combined session must be from a different section.`
        );
        return;
      }

      const updated = [...selectedIds, session.id];
      setSelectedIds(updated);

      // Auto-set room to first selected session's room if not set
      if (!selectedRoom && session.classroomId) {
        setSelectedRoom(session.classroomId);
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (selectedIds.length < 2) {
      setErrorMessage("Please select at least 2 sessions from different sections to combine.");
      return;
    }

    if (!selectedRoom) {
      setErrorMessage("Please select a classroom / room number for the combined session.");
      return;
    }

    if (occupiedRooms.includes(selectedRoom)) {
      setErrorMessage(`Room ${selectedRoom} is currently occupied. Please select an available room.`);
      return;
    }

    try {
      setIsSubmitting(true);
      await onCombine({
        timetableIds: selectedIds,
        roomId: selectedRoom,
      });
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        "Failed to combine sections.";
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedSessions = todaySessions.filter((s) =>
    selectedIds.includes(s.id)
  );

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-50 p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex justify-between items-center px-8 py-6 border-b border-gray-100 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 text-white rounded-t-3xl">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Layers size={24} />
              Combine Sections
            </h2>
            <p className="text-blue-100 text-xs mt-0.5">
              Select 2 or more sessions from different sections for combined attendance
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-2 rounded-xl hover:bg-white/10 transition"
          >
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-5">
          {errorMessage && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-3 text-red-700 text-xs font-semibold">
              <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
              <div className="flex-1">{errorMessage}</div>
            </div>
          )}

          {/* Session Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Available Sessions Today (Select 2+ different sections):
            </label>

            {todaySessions.length === 0 ? (
              <div className="p-6 text-center text-sm text-gray-400 bg-slate-50 rounded-2xl border border-slate-200">
                No scheduled sessions found for today.
              </div>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto border border-gray-200 rounded-2xl p-3 bg-slate-50/50">
                {todaySessions.map((session) => {
                  const isSelected = selectedIds.includes(session.id);
                  const isSameSectionSelectedElsewhere =
                    !isSelected &&
                    selectedSessions.some(
                      (s) => s.sectionId === session.sectionId
                    );

                  return (
                    <div
                      key={session.id}
                      onClick={() => !isSameSectionSelectedElsewhere && toggleSession(session)}
                      className={`p-3 rounded-2xl border transition cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? "bg-blue-50 border-blue-400 text-blue-900 shadow-sm"
                          : isSameSectionSelectedElsewhere
                          ? "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed opacity-60"
                          : "bg-white border-gray-200 hover:border-blue-300 text-gray-700"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-5 h-5 rounded-lg flex items-center justify-center border transition ${
                            isSelected
                              ? "bg-blue-600 border-blue-600 text-white"
                              : "border-gray-300 bg-white"
                          }`}
                        >
                          {isSelected && <Check size={14} strokeWidth={3} />}
                        </div>

                        <div>
                          <div className="font-bold text-sm flex items-center gap-2">
                            <BookOpen size={14} className="text-blue-600" />
                            <span>{session.subjectCode}</span>
                            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-amber-100 text-amber-900">
                              Section {session.sectionId}
                            </span>
                          </div>
                          {subjectsMap[session.subjectCode] && (
                            <div className="text-xs text-gray-500 line-clamp-1">
                              {subjectsMap[session.subjectCode]}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="text-right text-xs">
                        <div className="font-bold text-slate-700 flex items-center gap-1">
                          <Clock size={12} className="text-blue-600" />
                          {session.startTime} - {session.endTime}
                        </div>
                        <div className="text-slate-400 mt-0.5">
                          Room {session.classroomId}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {selectedIds.length > 0 && (
              <div className="mt-2 text-xs font-bold text-blue-700 flex items-center justify-between">
                <span>
                  ✓ {selectedIds.length} session(s) selected:{" "}
                  {selectedSessions.map((s) => `Sec ${s.sectionId}`).join(", ")}
                </span>
              </div>
            )}
          </div>

          {/* Classroom Selector */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
              <MapPin size={16} className="text-rose-600" />
              Combined Classroom / Room Number <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedRoom}
              onChange={(e) => setSelectedRoom(e.target.value)}
              className="w-full border border-gray-300 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-sm font-semibold"
              required
            >
              <option value="">Select Classroom</option>
              {classrooms.map((c) => {
                const isOccupied = occupiedRooms.includes(c.roomNumber);
                return (
                  <option
                    key={c.id}
                    value={c.roomNumber}
                    disabled={isOccupied}
                    className={isOccupied ? "text-red-500" : ""}
                  >
                    Room {c.roomNumber} {c.building ? `(${c.building})` : ""}{" "}
                    {isOccupied ? " [Occupied]" : ""}
                  </option>
                );
              })}
            </select>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-6 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-semibold hover:bg-gray-50 transition text-sm"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting || selectedIds.length < 2 || !selectedRoom}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 text-white font-semibold shadow-lg shadow-blue-500/25 transition text-sm flex items-center gap-2"
            >
              <Layers size={16} />
              {isSubmitting ? "Starting..." : "Start Combined Session"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
