package com.smartattend.backend.service;

import com.smartattend.backend.model.Student;
import com.smartattend.backend.repository.StudentRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class StudentService {

    private final StudentRepository studentRepository;

    public StudentService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    public Student addStudent(Student student) {
        return studentRepository.save(student);
    }

    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    public Optional<Student> getStudentByUsn(String usn) {
        return studentRepository.findByUsn(usn);
    }

    public Student updateStudent(String usn, Student updatedStudent) {

        Optional<Student> existing = studentRepository.findByUsn(usn);

        if (existing.isPresent()) {

            Student student = existing.get();

            student.setName(updatedStudent.getName());
            student.setDepartment(updatedStudent.getDepartment());
            student.setSemester(updatedStudent.getSemester());
            student.setSection(updatedStudent.getSection());

            return studentRepository.save(student);
        }

        return null;
    }

    public boolean deleteStudent(String usn) {

        if (studentRepository.existsByUsn(usn)) {

            studentRepository.deleteByUsn(usn);

            return true;
        }

        return false;
    }
}