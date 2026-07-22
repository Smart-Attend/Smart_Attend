package com.smartattend.backend.service;

import com.smartattend.backend.model.Subject;
import com.smartattend.backend.repository.SubjectRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class SubjectService {

    private final SubjectRepository subjectRepository;

    public SubjectService(
            SubjectRepository subjectRepository
    ) {
        this.subjectRepository = subjectRepository;
    }

    // Add Subject
    public Subject addSubject(
            Subject subject
    ) {

        if (subjectRepository
                .findBySubjectCode(subject.getSubjectCode())
                .isPresent()) {

            throw new RuntimeException(
                    "Subject code already exists."
            );
        }

        subject.setActive(true);

        return subjectRepository.save(subject);
    }

    // Get All Subjects
    public List<Subject> getAllSubjects() {

        return subjectRepository.findAll();
    }

    // Get Active Subjects
    public List<Subject> getActiveSubjects() {

        return subjectRepository.findByActiveTrue();
    }

    // Get Subjects by Department & Semester
    public List<Subject> getSubjectsByDepartmentAndSemester(
            String department,
            int semester
    ) {

        return subjectRepository.findByDepartmentAndSemester(
                department,
                semester
        );
    }
}