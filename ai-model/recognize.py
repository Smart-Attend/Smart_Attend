import cv2
import os
import numpy as np
import requests
from insightface.app import FaceAnalysis

from scipy.spatial import distance

BACKEND_URL = "http://localhost:8080"


def get_students():

    try:
        response = requests.get(
            f"{BACKEND_URL}/api/students",
            timeout=5
        )

        response.raise_for_status()

        students_data = response.json()

        student_map = {}

        for student in students_data:

            # Use USN as unique key
            usn = student.get("usn")

            if not usn:
                continue

            usn = usn.strip().upper()

            student_map[usn] = {
                "usn": usn,
                "name": student["name"]
            }

        return student_map

    except requests.RequestException as e:

        print(
            "Could not connect to backend:",
            e
        )

        return {}

def eye_aspect_ratio(eye):

    A = distance.euclidean(eye[1], eye[5])
    B = distance.euclidean(eye[2], eye[4])
    C = distance.euclidean(eye[0], eye[3])

    ear = (A + B) / (2.0 * C)

    return ear


def enhance_frame(frame):

    # Brightness Enhancement
    frame = cv2.convertScaleAbs(
        frame,
        alpha=1.2,
        beta=20
    )

    # CLAHE Contrast Enhancement
    lab = cv2.cvtColor(
        frame,
        cv2.COLOR_BGR2LAB
    )

    l, a, b = cv2.split(lab)

    clahe = cv2.createCLAHE(
        clipLimit=2.0,
        tileGridSize=(8, 8)
    )

    l = clahe.apply(l)

    lab = cv2.merge((l, a, b))

    frame = cv2.cvtColor(
        lab,
        cv2.COLOR_LAB2BGR
    )

    # Detail Enhancement
    # frame = cv2.detailEnhance(
    #     frame,
    #     sigma_s=10,
    #     sigma_r=0.15
    # )

    # Sharpening
    blurred = cv2.GaussianBlur(
        frame,
        (0, 0),
        3
    )

    frame = cv2.addWeighted(
        frame,
        1.5,
        blurred,
        -0.5,
        0
    )

    return frame


def mark_attendance(
        session_id,
        student_name,
        usn,
        confidence
):

    data = {

        "sessionId": session_id,

        "studentName": student_name,

        "usn": usn,

        "confidence": float(confidence),

        "livenessVerified": True,

        "status": "PRESENT"
    }

    try:

        response = requests.post(
            f"{BACKEND_URL}/api/attendance",
            json=data,
            timeout=5
        )

        response.raise_for_status()

        print(
            f"Attendance processed for "
            f"{student_name}"
        )

        return True

    except requests.RequestException as e:

        print(
            "Attendance API error:",
            e
        )

        return False
# ArcFace
app = FaceAnalysis()
app.prepare(ctx_id=-1)
blink_count = 0
closed_frames = 0
eye_closed = False

# Load Embeddings
known_embeddings = {}
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

embedding_dir = os.path.join(BASE_DIR, "embeddings")

for file in os.listdir(embedding_dir):

    if file.endswith(".npy"):

        name = file.replace(
            ".npy",
            ""
        ).replace(
            "_",
            " "
        )

        emb = np.load(
            os.path.join(
                embedding_dir,
                file
            )
        )

        known_embeddings[name] = emb

print("\nLoaded Students:")
print(list(known_embeddings.keys()))

students = get_students()

print("Students loaded from backend:")
print(students)

def get_active_session():

    try:

        response = requests.get(
            f"{BACKEND_URL}/api/sessions/active",
            timeout=5
        )

        response.raise_for_status()

        sessions = response.json()

        if len(sessions) == 0:

            print("No active attendance session.")
            return None

        return sessions[0]

    except requests.RequestException as e:

        print("Could not get active session:", e)
        return None

active_session = get_active_session()

if active_session is None:

    print("Start an attendance session first.")
    exit()

SESSION_ID = active_session["id"]

print(
    "Attendance session:",
    active_session["subjectCode"]
)

print(
    "Session ID:",
    SESSION_ID
)
# Webcam
cap = cv2.VideoCapture(0)

BLINK_THRESHOLD = 1.05



blink_counters = {}
blink_states = {}
closed_frames = {}

attendance_sent = set()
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

            similarity = np.dot(
                embedding,
                known_emb
            ) / (
                np.linalg.norm(embedding)
                * np.linalg.norm(known_emb)
            )
            print(f"{name} -> Similarity = {similarity:.4f}")

            if similarity > best_score:

                best_score = similarity
                best_name = name

        if best_score < 0.40:
            best_name = "Unknown"
        print("Best Match:", best_name)
        print("Best Score:", best_score)
        print("----------------------")
        
        

        if best_name != "Unknown":
            face_id = best_name
        else:
            face_id = f"unknown_{x1//100}_{y1//100}"

        if face_id not in blink_counters:

            blink_counters[face_id] = 0
            blink_states[face_id] = False
            closed_frames[face_id] = 0


        landmarks = face.landmark_2d_106

        left_eye = np.array([
            landmarks[35],
            landmarks[36],
            landmarks[37],
            landmarks[38],
            landmarks[39],
            landmarks[40]
        ])

        right_eye = np.array([
            landmarks[87],
            landmarks[88],
            landmarks[89],
            landmarks[90],
            landmarks[91],
            landmarks[92]
        ])

        left_ear = eye_aspect_ratio(left_eye)
        right_ear = eye_aspect_ratio(right_eye)

        ear = (left_ear + right_ear) / 2
        print(f"EAR = {ear:.3f}")

        if ear < BLINK_THRESHOLD:

    # Eyes are CLOSED
            print("Eyes Closed")

            closed_frames[face_id] += 1

            if closed_frames[face_id] >= MIN_CLOSED_FRAMES:
                blink_states[face_id] = True

        else:

            # Eyes are OPEN
            print("Eyes Open")

            if blink_states[face_id]:

                blink_counters[face_id] += 1

                print(f"{face_id} Blink Detected! Total = {blink_counters[face_id]}")

            closed_frames[face_id] = 0
            blink_states[face_id] = False

        
        


        

        cv2.putText(
            frame,
            f"EAR:{ear:.2f}",
            (x1, y2 + 50),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.6,
            (0,255,255),
            2
        )

        cv2.putText(
            frame,
            f"Blinks:{blink_counters[face_id]}",
            (x1, y2 + 70),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.6,
            (0,255,255),
            2
        )

        if blink_counters[face_id] >= 3:

            cv2.putText(
                frame,
                "LIVENESS VERIFIED",
                (x1, y2 + 90),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.6,
                (0, 255, 0),
                2
            )

    # best_name contains USN from embedding filename
            if best_name != "Unknown":

                student_usn = best_name.strip().upper()

                # Check USN exists in students loaded from backend
                if (
                    student_usn in students
                    and student_usn not in attendance_sent
                ):

                    student = students[student_usn]

                    success = mark_attendance(
                        SESSION_ID,
                        student["name"],
                        student["usn"],
                        best_score
                    )

                    if success:

                        # Prevent repeated API requests
                        attendance_sent.add(student_usn)

                        print(
                            f"Attendance successfully marked: "
                            f"{student['name']} "
                            f"({student['usn']})"
                        )

        # Face Size Filter
        face_width = x2 - x1
        face_height = y2 - y1

        small_face = False

        if face_width < 80 or face_height < 80:
            small_face = True
        
        warning_text = ""

        if small_face:
            warning_text = "FACE TOO SMALL"
        elif best_score < 0.40:
            warning_text = "LOW CONFIDENCE"

        # Safe Crop
        face_crop = frame[
            max(0, y1):min(frame.shape[0], y2),
            max(0, x1):min(frame.shape[1], x2)
        ]

        if face_crop.size == 0:
            continue

        gray = cv2.cvtColor(
            face_crop,
            cv2.COLOR_BGR2GRAY
        )

        # Blur Check
        blur_score = cv2.Laplacian(
            gray,
            cv2.CV_64F
        ).var()

        # Brightness Check
        brightness = np.mean(gray)

        if blur_score < 50:
            print("Blurry Face")

            # cv2.putText(
            #     frame,
            #     "BLURRY FACE",
            #     (x1, y1 - 40),
            #     cv2.FONT_HERSHEY_SIMPLEX,
            #     0.7,
            #     (0, 0, 255),
            #     2
            # )

            # continue

        if brightness < 40:
            print("Low Light")

            # cv2.putText(
            #     frame,
            #     "LOW LIGHT",
            #     (x1, y1 - 70),
            #     cv2.FONT_HERSHEY_SIMPLEX,
            #     0.7,
            #     (0, 0, 255),
            #     2
            # )

            # continue
        
        
        # Recognition
        

        # Draw Box
        cv2.rectangle(
            frame,
            (x1, y1),
            (x2, y2),
            (0, 255, 0),
            2
        )

        # Name
        cv2.putText(
            frame,
            f"{best_name} {best_score:.2f}",
            (x1, y1 - 10),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.8,
            (0, 255, 0),
            2
        )
        
        if warning_text != "":

            cv2.putText(
                frame,
                warning_text,
                (x1, y1 - 40),
                cv2.FONT_HERSHEY_SIMPLEX,
                0.7,
                (0, 0, 255),
                2
            )

        # Blur Score
        cv2.putText(
            frame,
            f"Blur:{int(blur_score)}",
            (x1, y2 + 20),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.5,
            (255, 0, 0),
            2
        )

        # Brightness
        cv2.putText(
            frame,
            f"Light:{int(brightness)}",
            (x1, y2 + 40),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.5,
            (255, 255, 0),
            2
        )

    cv2.imshow(
        "SmartAttend Recognition",
        frame
    )

    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

cap.release()
cv2.destroyAllWindows()