package com.smartattend.backend.service;

import com.smartattend.backend.model.Subject;
import com.smartattend.backend.repository.SubjectRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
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
        if (subjectRepository.findBySubjectCodeAndActiveTrue(subject.getSubjectCode())
                .isPresent()) {
            throw new RuntimeException(
                    "Subject code already exists."
            );
        }

        if (subject.getDepartments() == null || subject.getDepartments().isEmpty()) {
            if (subject.getDepartment() != null && !subject.getDepartment().isBlank()) {
                subject.setDepartment(subject.getDepartment());
            } else {
                subject.setDepartments(new ArrayList<>());
            }
        }

        subject.setActive(true);

        return subjectRepository.save(subject);
    }

    // Get All Subjects
    public List<Subject> getAllSubjects() {
        return subjectRepository.findByActiveTrue();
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

    // Update Subject
    public Subject updateSubject(String id, Subject updatedSubject) {
        Subject subject = subjectRepository.findByIdAndActiveTrue(id)
                .orElseThrow(() -> new RuntimeException("Subject not found"));

        subject.setSubjectCode(updatedSubject.getSubjectCode());
        subject.setSubjectName(updatedSubject.getSubjectName());
        subject.setSemester(updatedSubject.getSemester());

        if (updatedSubject.getDepartments() != null && !updatedSubject.getDepartments().isEmpty()) {
            subject.setDepartments(updatedSubject.getDepartments());
        } else if (updatedSubject.getDepartment() != null) {
            subject.setDepartment(updatedSubject.getDepartment());
        }

        return subjectRepository.save(subject);
    }

    // Delete Subject (Soft Delete)
    public void deleteSubject(String id) {
        Subject subject = subjectRepository.findByIdAndActiveTrue(id)
                .orElseThrow(() -> new RuntimeException("Subject not found"));

        subject.setActive(false);

        subjectRepository.save(subject);
    }
}