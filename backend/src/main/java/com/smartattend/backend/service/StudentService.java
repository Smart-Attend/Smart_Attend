package com.smartattend.backend.service;

import com.smartattend.backend.model.Student;
import com.smartattend.backend.repository.StudentRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.io.File;
import java.io.IOException;
import java.nio.file.*;
import java.util.Comparator;

@Service
public class StudentService {

    private final StudentRepository studentRepository;

    public StudentService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    public Student addStudent(Student student) {

    if (studentRepository.existsByUsn(student.getUsn())) {
        throw new RuntimeException("USN already exists.");
    }

    student.setActive(true);
    student.setRegistered(false);

    return studentRepository.save(student);
}

    public List<Student> getAllStudents() {
    return studentRepository.findByActiveTrue();
}

    public Optional<Student> getStudentByUsn(String usn) {
        return studentRepository.findByUsn(usn);
    }

    public Student updateStudent(String id, Student updatedStudent) {

    Student student = studentRepository
            .findByIdAndActiveTrue(id)
            .orElseThrow(() -> new RuntimeException("Student not found."));

    student.setUsn(updatedStudent.getUsn());
    student.setName(updatedStudent.getName());
    student.setDepartment(updatedStudent.getDepartment());
    student.setSemester(updatedStudent.getSemester());
    student.setSection(updatedStudent.getSection());
    student.setRegistered(updatedStudent.isRegistered());

    return studentRepository.save(student);
}

    public void deleteStudent(String id) {

    Student student = studentRepository
            .findByIdAndActiveTrue(id)
            .orElseThrow(() -> new RuntimeException("Student not found."));

    student.setActive(false);

    studentRepository.save(student);
    }
    public boolean registerFace(String id) {

    Student student = studentRepository.findByIdAndActiveTrue(id)
        .orElseThrow(() -> new RuntimeException("Active student not found"));

    try {

        ProcessBuilder processBuilder = new ProcessBuilder(
                "python",
                "register.py",
                student.getUsn(),
                student.getName()
        );

        processBuilder.directory(
                new File("../ai-model")
        );

        processBuilder.redirectErrorStream(true);

        Process process = processBuilder.start();

        try (java.io.BufferedReader reader = new java.io.BufferedReader(
                new java.io.InputStreamReader(process.getInputStream()))) {

            String line;
            while ((line = reader.readLine()) != null) {
                System.out.println(line);
            }
        }

        int exitCode = process.waitFor();

        if (exitCode == 0) {

            student.setRegistered(true);
            studentRepository.save(student);

            return true;
        }

        return false;

    } catch (IOException | InterruptedException e) {
        throw new RuntimeException(e);
    }
    }
    
    private void deleteDirectory(Path path) throws IOException {

    if (!Files.exists(path)) {
        return;
    }

    Files.walk(path)
            .sorted(Comparator.reverseOrder())
            .map(Path::toFile)
            .forEach(File::delete);
}

public void permanentDeleteStudent(String id) {

    Student student = studentRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Student not found."));

    try {

        Path datasetFolder = Paths.get("../ai-model/dataset", student.getUsn());

        Path embeddingFile = Paths.get(
                "../ai-model/embeddings",
                student.getUsn() + ".npy"
        );

        deleteDirectory(datasetFolder);

        Files.deleteIfExists(embeddingFile);

        studentRepository.delete(student);

    } catch (IOException e) {
        throw new RuntimeException("Failed to delete student files.", e);
    }
    }

    public List<Student> getDeletedStudents() {
    return studentRepository.findByActiveFalse();
    }

    public void restoreStudent(String id) {

        Student student = studentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Student not found"));

        student.setActive(true);

        studentRepository.save(student);
    }
}
