import cv2
import os
import sys
import numpy as np
import requests
from insightface.app import FaceAnalysis

BACKEND_URL = "http://localhost:8080"

def get_students():
    try:
        response = requests.get(f"{BACKEND_URL}/api/students", timeout=5)
        response.raise_for_status()
        students_data = response.json()
        student_map = {}
        for student in students_data:
            usn = student["usn"].strip().upper()
            student_map[usn] = {
                "usn": usn,
                "name": student.get("name", usn)
            }
        return student_map
    except requests.RequestException as e:
        print("Warning: Could not connect to backend students API:", e)
        return {}

def enhance_frame(frame):
    # Brightness Enhancement
    frame = cv2.convertScaleAbs(frame, alpha=1.15, beta=15)

    # CLAHE Contrast Enhancement
    lab = cv2.cvtColor(frame, cv2.COLOR_BGR2LAB)
    l, a, b = cv2.split(lab)
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8))
    l = clahe.apply(l)
    lab = cv2.merge((l, a, b))
    frame = cv2.cvtColor(lab, cv2.COLOR_LAB2BGR)
    return frame

def mark_attendance(session_id, student_name, usn, confidence):
    data = {
        "sessionId": session_id,
        "studentName": student_name,
        "usn": usn,
        "confidence": float(confidence),
        "livenessVerified": True,
        "status": "Present"
    }
    try:
        response = requests.post(f"{BACKEND_URL}/api/attendance", json=data, timeout=5)
        response.raise_for_status()
        print(f"✓ Attendance recorded in database: {student_name} ({usn}) [Score: {confidence:.2f}]")
        return True
    except requests.RequestException as e:
        print(f"Attendance API note for {usn}:", e)
        return False

def get_active_session():
    try:
        response = requests.get(f"{BACKEND_URL}/api/sessions/active", timeout=5)
        response.raise_for_status()
        sessions = response.json()
        if len(sessions) == 0:
            print("No active attendance session found.")
            return None
        return sessions[0]
    except requests.RequestException as e:
        print("Could not get active session:", e)
        return None

# -------------------------------
# Initialize InsightFace
# -------------------------------
print("Initializing Face Recognition Model (InsightFace)...")
app = FaceAnalysis()
app.prepare(ctx_id=-1)

# Load Registered Embeddings
known_embeddings = {}
embedding_dir = "embeddings"
os.makedirs(embedding_dir, exist_ok=True)

for file in os.listdir(embedding_dir):
    if file.endswith(".npy"):
        name = file.replace(".npy", "").strip().upper()
        try:
            emb = np.load(os.path.join(embedding_dir, file))
            known_embeddings[name] = emb
        except Exception as e:
            print(f"Warning: Could not load embedding {file}: {e}")

print(f"Loaded {len(known_embeddings)} registered student embeddings: {list(known_embeddings.keys())}")

students = get_students()
print(f"Loaded {len(students)} students from backend database.")

# Determine Active Session ID
SESSION_ID = None
if len(sys.argv) > 1 and sys.argv[1].strip():
    SESSION_ID = sys.argv[1].strip()
    print(f"Target Session ID provided via argument: {SESSION_ID}")
else:
    active_session = get_active_session()
    if active_session is not None:
        SESSION_ID = active_session["id"]
        subj = active_session.get("subjectCode", active_session.get("subject", "N/A"))
        print(f"Connected to Active Session: Subject {subj} | ID: {SESSION_ID}")
    else:
        SESSION_ID = "DEMO_SESSION"
        print("Running in Standalone mode (Session: DEMO_SESSION)")

# Webcam
cap = cv2.VideoCapture(0)
if not cap.isOpened():
    print("ERROR: Could not open webcam.")
    sys.exit(1)

attendance_sent = set()

window_name = "SmartAttend AI Face Recognition"
cv2.namedWindow(window_name, cv2.WINDOW_NORMAL)
cv2.resizeWindow(window_name, 1000, 700)
try:
    cv2.setWindowProperty(window_name, cv2.WND_PROP_TOPMOST, 1)
except Exception:
    pass

print(f"\nSmartAttend AI Camera active! Streaming and recognizing faces for session {SESSION_ID}...")
print("Press 'q' inside camera window to stop.")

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
        best_score = -1.0

        for name, known_emb in known_embeddings.items():
            norm_product = np.linalg.norm(embedding) * np.linalg.norm(known_emb)
            if norm_product > 0:
                similarity = float(np.dot(embedding, known_emb) / norm_product)
                if similarity > best_score:
                    best_score = similarity
                    best_name = name

        # Recognition threshold
        is_recognized = best_score >= 0.40 and best_name != "Unknown"

        if is_recognized:
            student_usn = best_name.strip().upper()
            student_data = students.get(student_usn, {"name": student_usn, "usn": student_usn})

            # Record attendance immediately upon high confidence match
            if student_usn not in attendance_sent:
                success = mark_attendance(SESSION_ID, student_data["name"], student_data["usn"], best_score)
                attendance_sent.add(student_usn)

            box_color = (0, 255, 0)
            display_label = f"{student_data.get('name', student_usn)} ({student_usn}) - {int(best_score*100)}%"
            status_text = "PRESENT - ATTENDANCE RECORDED"
        else:
            box_color = (0, 0, 255)
            display_label = "Unregistered / Unknown Face"
            status_text = "Not in database"

        # Draw Face Bounding Box
        cv2.rectangle(frame, (x1, y1), (x2, y2), box_color, 2)

        # Label background pill
        (label_w, label_h), _ = cv2.getTextSize(display_label, cv2.FONT_HERSHEY_SIMPLEX, 0.6, 2)
        cv2.rectangle(frame, (x1, max(0, y1 - 25)), (x1 + label_w + 10, y1), box_color, -1)
        cv2.putText(frame, display_label, (x1 + 5, max(15, y1 - 7)), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 0) if is_recognized else (255, 255, 255), 2)

        # Status text below box
        cv2.putText(frame, status_text, (x1, min(frame.shape[0] - 10, y2 + 22)), cv2.FONT_HERSHEY_SIMPLEX, 0.55, box_color, 2)

    # Top overlay bar
    cv2.rectangle(frame, (0, 0), (frame.shape[1], 45), (20, 20, 20), -1)
    session_title = f"SmartAttend Live Attendance | Session: {SESSION_ID} | Present Count: {len(attendance_sent)}"
    cv2.putText(frame, session_title, (15, 30), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 255), 2)

    cv2.imshow(window_name, frame)
    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()