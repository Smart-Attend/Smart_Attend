import os
import sys
import cv2
import numpy as np
from insightface.app import FaceAnalysis

def generate_embedding_for_student(usn):
    usn = usn.strip().upper()
    dataset_dir = os.path.join("dataset", usn)
    embeddings_dir = "embeddings"
    os.makedirs(embeddings_dir, exist_ok=True)

    if not os.path.exists(dataset_dir):
        print(f"Error: Dataset directory for USN {usn} does not exist at {dataset_dir}")
        sys.exit(1)

    image_files = [
        f for f in os.listdir(dataset_dir)
        if f.lower().endswith((".jpg", ".jpeg", ".png"))
    ]

    if not image_files:
        print(f"Error: No image files found in {dataset_dir}")
        sys.exit(1)

    print(f"Found {len(image_files)} photos for {usn}. Initializing InsightFace...")
    app = FaceAnalysis()
    app.prepare(ctx_id=-1)

    embeddings = []
    for img_name in sorted(image_files):
        img_path = os.path.join(dataset_dir, img_name)
        img = cv2.imread(img_path)
        if img is None:
            print(f"Warning: Could not read {img_path}")
            continue

        faces = app.get(img)
        if len(faces) == 0:
            print(f"Warning: No face detected in {img_name}")
            continue

        # Sort by bounding box area to get the most prominent face if multiple
        faces.sort(key=lambda f: (f.bbox[2] - f.bbox[0]) * (f.bbox[3] - f.bbox[1]), reverse=True)
        embeddings.append(faces[0].embedding)

    if len(embeddings) == 0:
        print(f"Error: No valid faces found in any photo for {usn}")
        sys.exit(1)

    mean_embedding = np.mean(embeddings, axis=0)
    norm = np.linalg.norm(mean_embedding)
    if norm > 0:
        mean_embedding = mean_embedding / norm

    save_path = os.path.join(embeddings_dir, f"{usn}.npy")
    np.save(save_path, mean_embedding)

    print(f"SUCCESS: Generated facial embedding using {len(embeddings)}/{len(image_files)} photos.")
    print(f"Saved to: {save_path}")
    sys.exit(0)

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Usage: python generate_single_embedding.py <USN>")
        sys.exit(1)
    generate_embedding_for_student(sys.argv[1])
