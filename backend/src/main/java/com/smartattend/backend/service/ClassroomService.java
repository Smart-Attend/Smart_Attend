package com.smartattend.backend.service;

import com.smartattend.backend.model.Classroom;
import com.smartattend.backend.repository.ClassroomRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ClassroomService {

    private final ClassroomRepository classroomRepository;

    public ClassroomService(
            ClassroomRepository classroomRepository
    ) {
        this.classroomRepository = classroomRepository;
    }

    // Add Classroom
    public Classroom addClassroom(
            Classroom classroom
    ) {

        if (classroomRepository
                .findByRoomNumber(classroom.getRoomNumber())
                .isPresent()) {

            throw new RuntimeException(
                    "Room already exists."
            );
        }

        return classroomRepository.save(classroom);
    }

    // Get All Classrooms
    public List<Classroom> getAllClassrooms() {

        return classroomRepository.findAll();
    }

    // Get Classroom By Room Number
    public Classroom getRoom(
            String roomNumber
    ) {

        return classroomRepository
                .findByRoomNumber(roomNumber)
                .orElseThrow(
                        () -> new RuntimeException(
                                "Classroom not found."
                        )
                );
    }

    // Get Classroom By MongoDB Id
    public Classroom getClassroomById(
            String id
    ) {

        return classroomRepository
                .findById(id)
                .orElseThrow(
                        () -> new RuntimeException(
                                "Classroom not found."
                        )
                );
    }
}