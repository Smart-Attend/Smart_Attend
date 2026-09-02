
package com.smartattend.backend.service;

import com.smartattend.backend.model.Classroom;
import com.smartattend.backend.repository.ClassroomRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ClassroomService {

    private final ClassroomRepository classroomRepository;

    public ClassroomService(ClassroomRepository classroomRepository) {
        this.classroomRepository = classroomRepository;
    }

    // Add
    public Classroom addClassroom(Classroom classroom) {

        if (classroomRepository
                .findByRoomNumberAndActiveTrue(classroom.getRoomNumber())
                .isPresent()) {

            throw new RuntimeException("Room already exists.");
        }

        classroom.setActive(true);

        return classroomRepository.save(classroom);
    }

    // Get All
    public List<Classroom> getAllClassrooms() {
        return classroomRepository.findByActiveTrue();
    }

    // Get By Room Number
    public Classroom getRoom(String roomNumber) {

        return classroomRepository
                .findByRoomNumberAndActiveTrue(roomNumber)
                .orElseThrow(() -> new RuntimeException("Classroom not found."));
    }

    // Get By Id
    public Classroom getClassroomById(String id) {

        return classroomRepository
                .findByIdAndActiveTrue(id)
                .orElseThrow(() -> new RuntimeException("Classroom not found."));
    }

    // Update
    public Classroom updateClassroom(
            String id,
            Classroom updated
    ) {

        Classroom classroom = classroomRepository
                .findByIdAndActiveTrue(id)
                .orElseThrow(() -> new RuntimeException("Classroom not found."));

        classroom.setRoomNumber(updated.getRoomNumber());
        classroom.setBuilding(updated.getBuilding());
        classroom.setFloor(updated.getFloor());
        classroom.setCameraId(updated.getCameraId());

        return classroomRepository.save(classroom);
    }

    // Delete
    public void deleteClassroom(String id) {

        Classroom classroom = classroomRepository
                .findByIdAndActiveTrue(id)
                .orElseThrow(() -> new RuntimeException("Classroom not found."));

        classroom.setActive(false);

        classroomRepository.save(classroom);
    }
}

