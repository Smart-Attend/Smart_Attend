import os
import cv2
import numpy as np
from insightface.app import FaceAnalysis


# --------------------------------
# Initialize InsightFace / ArcFace
# --------------------------------

app = FaceAnalysis()

app.prepare(
    ctx_id=-1
)


# --------------------------------
# Folder paths
# --------------------------------

DATASET_DIR = "dataset"
EMBEDDING_DIR = "embeddings"

os.makedirs(
    EMBEDDING_DIR,
    exist_ok=True
)


# --------------------------------
# Process every student folder
# --------------------------------

for student_id in os.listdir(DATASET_DIR):

    student_folder = os.path.join(
        DATASET_DIR,
        student_id
    )

    # Skip files
    if not os.path.isdir(student_folder):
        continue


    # --------------------------------
    # Create expected embedding path
    # --------------------------------

    embedding_filename = (
        student_id.replace(" ", "_")
        + ".npy"
    )

    save_path = os.path.join(
        EMBEDDING_DIR,
        embedding_filename
    )


    # ========================================
    # IMPORTANT:
    # If embedding already exists,
    # DO NOT generate it again
    # ========================================

    if os.path.exists(save_path):

        print(
            f"Skipping {student_id} - "
            f"embedding already exists"
        )

        continue


    print(
        f"\nProcessing NEW student: "
        f"{student_id}"
    )


    embeddings = []


    # --------------------------------
    # Process student's captured images
    # --------------------------------

    for image_name in os.listdir(
        student_folder
    ):

        # Only process image files
        if not image_name.lower().endswith(
            (".jpg", ".jpeg", ".png")
        ):
            continue


        image_path = os.path.join(
            student_folder,
            image_name
        )


        img = cv2.imread(
            image_path
        )


        if img is None:

            print(
                f"Could not read: "
                f"{image_name}"
            )

            continue


        # --------------------------------
        # Detect face
        # --------------------------------

        faces = app.get(img)


        if len(faces) == 0:

            print(
                f"No face found: "
                f"{image_name}"
            )

            continue


        # Registration images should
        # contain only one student
        embedding = faces[0].embedding


        embeddings.append(
            embedding
        )


    # --------------------------------
    # Check whether valid faces found
    # --------------------------------

    if len(embeddings) == 0:

        print(
            f"No valid faces found for "
            f"{student_id}"
        )

        continue


    # --------------------------------
    # Generate mean embedding
    # --------------------------------

    mean_embedding = np.mean(
        embeddings,
        axis=0
    )


    # --------------------------------
    # Normalize mean embedding
    # --------------------------------

    norm = np.linalg.norm(
        mean_embedding
    )

    if norm > 0:

        mean_embedding = (
            mean_embedding / norm
        )


    # --------------------------------
    # Save embedding
    # --------------------------------

    np.save(
        save_path,
        mean_embedding
    )


    print(
        f"Generated embedding using "
        f"{len(embeddings)} images"
    )

    print(
        f"Saved: {save_path}"
    )


print(
    "\nEmbedding generation completed!"
)