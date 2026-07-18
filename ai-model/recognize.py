import cv2
import os
import sys
import numpy as np
from insightface.app import FaceAnalysis
from scipy.spatial import distance
import datetime

# -------------------------------
# Import Your Database Manager
# -------------------------------
# Add the parent directory to the path so python can locate the backend folder
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from backend.database_manager import AttendanceDBManager

# Initialize your database manager
db_manager = AttendanceDBManager()

# -------------------------------
# Setup Dynamic Class Session
# -------------------------------
print("\n--- Start Attendance Session ---")
session_year = int(input("Enter Admission Year (e.g. 2026): ").strip())
session_course = input("Enter Department/Course (e.g. CSE): ").strip().upper()
session_section = input("Enter Section (e.g. A): ").strip().upper()

# 1. Initialize today's dynamic attendance record document in MongoDB
# This automatically queries all students matching this class and defaults them to "Absent"
sheet_id = db_manager.initialize_daily_attendance_sheet(
    admission_year=session_year,
    course=session_course,
    section=session_section
)

if not sheet_id:
    print("❌ Failed to initialize attendance session. Ensure students are registered in this class first.")
    exit()

# 2. Local memory tracking for active matching
attendance_sent = set()

# -------------------------------
# Helper Functions
# -------------------------------
def eye_aspect_ratio(eye):
    A = distance.euclidean(eye[1], eye[5])
    B = distance.euclidean(eye[2], eye[4])
    C = distance.euclidean(eye[0], eye[3])
    ear = (A + B) / (2.0 * C)
    return ear

def enhance_frame(frame):
    frame = cv2.convertScaleAbs(frame, alpha=1.2, beta=20)
    lab = cv2.cvtColor(frame, cv2.COLOR_BGR2LAB)
    l, a, b = cv2.split(lab)
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
    l = clahe.apply(l)
    lab = cv2.merge((l, a, b))
    frame = cv2.cvtColor(lab, cv2.COLOR_LAB2BGR)
    blurred = cv2.GaussianBlur(frame, (0, 0), 3)
    frame = cv2.addWeighted(frame, 1.5, blurred, -0.5, 0)
    return frame

# -------------------------------
# AI Model Init & Embedding Load
# -------------------------------
app = FaceAnalysis()
app.prepare(ctx_id=-1)

known_embeddings = {}
embedding_dir = "embeddings"

if os.path.exists(embedding_dir):
    for file in os.listdir(embedding_dir):
        if file.endswith(".npy"):
            # Clean up the name/USN key structure from filename
            name = file.replace(".npy", "").replace("_", " ").strip().upper()
            emb = np.load(os.path.join(embedding_dir, file))
            known_embeddings[name] = emb

print("\nLoaded Student Embeddings:")
print(list(known_embeddings.keys()))

# -------------------------------
# Start Camera Feed Processing
# -------------------------------
cap = cv2.VideoCapture(0)

BLINK_THRESHOLD = 0.99
blink_counters = {}
blink_states = {}
closed_frames = {}
MIN_CLOSED_FRAMES = 2

while True:
    ret, frame = cap.read()
    if not ret:
        break

    processed_frame = enhance_frame(frame)
    faces = app.get(processed_frame)

    for face in faces:
        bbox = face.bbox.astype(int)
        x1, y1, x2, y2 = bbox
        embedding = face.embedding

        best_name = "Unknown"
        best_score = -1

        for name, known_emb in known_embeddings.items():
            similarity = np.dot(embedding, known_emb) / (
                np.linalg.norm(embedding) * np.linalg.norm(known_emb)
            )
            if similarity > best_score:
                best_score = similarity
                best_name = name

        if best_score < 0.40:
            best_name = "Unknown"
        
        if best_name != "Unknown":
            face_id = best_name
        else:
            face_id = f"unknown_{x1//100}_{y1//100}"

        if face_id not in blink_counters:
            blink_counters[face_id] = 0
            blink_states[face_id] = False
            closed_frames[face_id] = 0

        landmarks = face.landmark_2d_106
        left_eye = np.array([landmarks[35], landmarks[36], landmarks[37], landmarks[38], landmarks[39], landmarks[40]])
        right_eye = np.array([landmarks[87], landmarks[88], landmarks[89], landmarks[90], landmarks[91], landmarks[92]])

        left_ear = eye_aspect_ratio(left_eye)
        right_ear = eye_aspect_ratio(right_eye)
        ear = (left_ear + right_ear) / 2

        if ear < BLINK_THRESHOLD:
            closed_frames[face_id] += 1
            if closed_frames[face_id] >= MIN_CLOSED_FRAMES:
                blink_states[face_id] = True
        else:
            if blink_states[face_id]:
                blink_counters[face_id] += 1
                print(f"👁️ {face_id} blinked. Total = {blink_counters[face_id]}")
            closed_frames[face_id] = 0
            blink_states[face_id] = False

        # Visual UI Overlays
        cv2.rectangle(frame, (x1, y1), (x2, y2), (255, 0, 0), 2)
        cv2.putText(frame, f"ID: {best_name}", (x1, y1 - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 2)
        cv2.putText(frame, f"EAR:{ear:.2f}", (x1, y2 + 20), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 255), 2)
        cv2.putText(frame, f"Blinks:{blink_counters[face_id]}", (x1, y2 + 40), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 255), 2)

        # -------------------------------
        # Database Update Trigger 
        # -------------------------------
        if blink_counters[face_id] >= 3:
            cv2.putText(frame, "LIVENESS VERIFIED", (x1, y2 + 60), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 0), 2)

            if best_name != "Unknown":
                student_usn = best_name.strip().upper()

                # Make sure we haven't already verified them in this session script execution
                if student_usn not in attendance_sent:
                    # Update this student to "Present" inside MongoDB
                    success = db_manager.mark_student_present(student_id=student_usn)
                    
                    if success:
                        attendance_sent.add(student_usn)
                        print(f"🎯 Database Logged: {student_usn} status flipped to PRESENT.")

    cv2.imshow("Attendance Verification", frame)
    key = cv2.waitKey(1) & 0xFF
    if key == ord("q"):
        break

cap.release()
cv2.destroyAllWindows()
print("👋 Session ended successfully.")
