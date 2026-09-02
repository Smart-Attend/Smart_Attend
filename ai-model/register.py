import sys
import cv2
import os
import requests
import numpy as np
from ultralytics import YOLO
from insightface.app import FaceAnalysis

BACKEND_URL = "http://localhost:8080"

# -------------------------------
# 1. Student Information (CLI Args or Interactive Input)
# -------------------------------
if len(sys.argv) >= 3:
    usn = sys.argv[1].strip().upper()
    student_name = sys.argv[2].strip()
    department = sys.argv[3].strip() if len(sys.argv) > 3 else ""
    semester = int(sys.argv[4]) if len(sys.argv) > 4 and sys.argv[4].isdigit() else 1
    section = sys.argv[5].strip().upper() if len(sys.argv) > 5 else "A"
    print(f"Registering Face via System: {student_name} ({usn})")
else:
    student_name = input("Enter Student Name: ").strip()
    usn = input("Enter USN: ").strip().upper()
    department = input("Enter Department: ").strip()
    semester = int(input("Enter Semester: "))
    section = input("Enter Section: ").strip().upper()

# -------------------------------
# 2. Save / Sync student in Spring Boot (Safe Sync)
# -------------------------------
student_data = {
    "name": student_name,
    "usn": usn,
    "department": department,
    "semester": semester,
    "section": section,
    "registered": False
}

try:
    response = requests.post(
        f"{BACKEND_URL}/api/students",
        json=student_data,
        timeout=3
    )
    if response.status_code == 200 or response.status_code == 201:
        print("Student information synced with backend.")
except Exception as e:
    # If student already exists, proceed to face capture
    print("Backend check note:", e)

# -------------------------------
# 3. Setup Directories
# -------------------------------
os.makedirs("dataset", exist_ok=True)
os.makedirs("embeddings", exist_ok=True)

save_dir = os.path.join("dataset", usn)
os.makedirs(save_dir, exist_ok=True)

# -------------------------------
# 4. Load YOLO Detector
# -------------------------------
print("Loading face detector...")
model = YOLO("yolo11n.pt")

# -------------------------------
# 5. Start Camera
# -------------------------------
cap = cv2.VideoCapture(0)

if not cap.isOpened():
    print("ERROR: Could not access webcam. Please check camera connection.")
    sys.exit(1)

cv2.namedWindow("Registration", cv2.WINDOW_NORMAL)
cv2.resizeWindow("Registration", 1000, 700)
try:
    cv2.setWindowProperty("Registration", cv2.WND_PROP_TOPMOST, 1)
except Exception:
    pass

poses = [
    "LOOK CENTER",
    "LOOK LEFT",
    "LOOK RIGHT",
    "LOOK UP",
    "LOOK DOWN"
]

current_pose = 0
count = 0
images_per_pose = 5
total_images_needed = len(poses) * images_per_pose

print(f"Starting registration for {student_name} ({usn}). Look at the camera and follow on-screen pose instructions.")

while True:
    ret, frame = cap.read()
    if not ret:
        print("Could not read from camera.")
        break

    if current_pose >= len(poses) or count >= total_images_needed:
        break

    # Overlay Info
    cv2.putText(
        frame,
        f"Student: {student_name}",
        (20, 40),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.7,
        (0, 255, 0),
        2
    )

    cv2.putText(
        frame,
        f"USN: {usn}",
        (20, 70),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.7,
        (0, 255, 0),
        2
    )

    # Current Pose Guide
    pose_text = poses[current_pose] if current_pose < len(poses) else "COMPLETED"
    cv2.putText(
        frame,
        f"ACTION: {pose_text}",
        (20, 110),
        cv2.FONT_HERSHEY_SIMPLEX,
        1,
        (0, 255, 255),
        2
    )

    cv2.putText(
        frame,
        f"Captured: {count}/{total_images_needed}",
        (20, 150),
        cv2.FONT_HERSHEY_SIMPLEX,
        0.8,
        (0, 255, 0),
        2
    )

    results = model(frame, verbose=False)
    boxes = results[0].boxes

    # Only one person should register at a time
    if len(boxes) == 1:
        box = boxes[0]
        conf = float(box.conf[0])

        if conf > 0.75:
            x1, y1, x2, y2 = map(int, box.xyxy[0])
            x1 = max(0, x1)
            y1 = max(0, y1)
            x2 = min(frame.shape[1], x2)
            y2 = min(frame.shape[0], y2)

            face = frame[y1:y2, x1:x2]

            if face.size != 0:
                h, w = face.shape[:2]
                if h > 100 and w > 100:
                    if count < (current_pose + 1) * images_per_pose:
                        filename = os.path.join(save_dir, f"{count}.jpg")
                        cv2.imwrite(filename, face)
                        count += 1
                        cv2.waitKey(400)

                    if count >= (current_pose + 1) * images_per_pose:
                        current_pose += 1

                    cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 2)
    elif len(boxes) > 1:
        cv2.putText(
            frame,
            "MULTIPLE FACES DETECTED - ENSURE ONLY 1 PERSON IN FRAME",
            (20, 200),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.6,
            (0, 0, 255),
            2
        )

    cv2.imshow("Registration", frame)

    key = cv2.waitKey(1) & 0xFF
    if key == ord("q"):
        print("Registration cancelled by user.")
        break

cap.release()
cv2.destroyAllWindows()

# -------------------------------
# 6. Generate Face Embeddings Automatically
# -------------------------------
if count >= total_images_needed:
    print(f"\nCaptured {count} photos. Generating facial embeddings for {usn}...")
    try:
        app = FaceAnalysis()
        app.prepare(ctx_id=-1)

        embeddings = []
        for img_file in os.listdir(save_dir):
            if img_file.lower().endswith((".jpg", ".jpeg", ".png")):
                img_path = os.path.join(save_dir, img_file)
                img = cv2.imread(img_path)
                if img is not None:
                    faces = app.get(img)
                    if len(faces) > 0:
                        embeddings.append(faces[0].embedding)

        if len(embeddings) > 0:
            mean_embedding = np.mean(embeddings, axis=0)
            norm = np.linalg.norm(mean_embedding)
            if norm > 0:
                mean_embedding = mean_embedding / norm

            save_path = os.path.join("embeddings", f"{usn}.npy")
            np.save(save_path, mean_embedding)
            print(f"Facial embedding generated and saved to {save_path}")

        print(f"\nRegistration SUCCESSFUL for {student_name} ({usn})!")
        sys.exit(0)
    except Exception as e:
        print("Warning during embedding generation:", e)
        sys.exit(0)
else:
    print(f"Registration INCOMPLETE ({count}/{total_images_needed} captured).")
    sys.exit(1)