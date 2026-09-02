package com.smartattend.backend.service;

import com.smartattend.backend.model.Student;
import com.smartattend.backend.repository.StudentRepository;
import org.springframework.stereotype.Service;

import java.io.File;
import java.io.IOException;
import java.nio.file.*;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

@Service
public class StudentService {

    private final StudentRepository studentRepository;

    public StudentService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    private File getAiModelDir() {
        File dir = new File("../ai-model");
        if (dir.exists() && dir.isDirectory()) {
            return dir;
        }
        dir = new File("ai-model");
        if (dir.exists() && dir.isDirectory()) {
            return dir;
        }
        return new File("D:\\MAJOR PROJECT\\Smart_Lavanya\\Smart_Attend\\ai-model");
    }

    private String getPythonCommand() {
        String[] possiblePaths = {
            "C:\\Users\\Lavanya\\miniconda3\\python.exe",
            "C:\\Python313\\python.exe",
            System.getProperty("user.home") + "\\miniconda3\\python.exe",
            System.getProperty("user.home") + "\\AppData\\Local\\Programs\\Python\\Python313\\python.exe",
            System.getProperty("user.home") + "\\AppData\\Local\\Programs\\Python\\Python312\\python.exe",
            System.getProperty("user.home") + "\\AppData\\Local\\Programs\\Python\\Python311\\python.exe"
        };
        for (String p : possiblePaths) {
            File f = new File(p);
            if (f.exists() && f.isFile()) {
                return f.getAbsolutePath();
            }
        }
        return "python";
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

    // Connect and start Face Registration camera via AI model (Desktop OpenCV)
    public boolean registerFace(String id) {
        Student student = studentRepository.findByIdAndActiveTrue(id)
                .orElseThrow(() -> new RuntimeException("Active student not found"));

        try {
            File aiDir = getAiModelDir();
            String pythonCmd = getPythonCommand();

            ProcessBuilder processBuilder = new ProcessBuilder(
                    pythonCmd,
                    "register.py",
                    student.getUsn(),
                    student.getName(),
                    student.getDepartment() != null ? student.getDepartment() : "",
                    String.valueOf(student.getSemester()),
                    student.getSection() != null ? student.getSection() : "A"
            );

            processBuilder.directory(aiDir);
            processBuilder.inheritIO();

            Process process = processBuilder.start();
            int exitCode = process.waitFor();

            if (exitCode == 0) {
                student.setRegistered(true);
                studentRepository.save(student);
                return true;
            }

            return false;
        } catch (IOException | InterruptedException e) {
            throw new RuntimeException("Face registration error: " + e.getMessage(), e);
        }
    }

    // Register face with angle photos captured from browser camera
    public boolean registerFaceWithImages(String id, List<String> base64Images) {
        if (base64Images == null || base64Images.isEmpty()) {
            throw new IllegalArgumentException("No face photos received for registration.");
        }

        Student student = studentRepository.findByIdAndActiveTrue(id)
                .orElseThrow(() -> new RuntimeException("Active student not found."));

        String usn = student.getUsn().trim().toUpperCase();
        File aiDir = getAiModelDir();
        File datasetFolder = new File(new File(aiDir, "dataset"), usn);

        try {
            // Re-create or clean student dataset folder
            if (datasetFolder.exists()) {
                deleteDirectory(datasetFolder.toPath());
            }
            datasetFolder.mkdirs();

            // Save decoded images
            int count = 0;
            for (String imgData : base64Images) {
                if (imgData == null || imgData.isBlank()) continue;

                String base64 = imgData;
                if (base64.contains(",")) {
                    base64 = base64.substring(base64.indexOf(",") + 1);
                }

                byte[] decodedBytes = java.util.Base64.getDecoder().decode(base64);
                File targetFile = new File(datasetFolder, count + ".jpg");
                Files.write(targetFile.toPath(), decodedBytes);
                count++;
            }

            if (count == 0) {
                throw new RuntimeException("Failed to decode any valid face photos.");
            }

            // Run generate_single_embedding.py
            String pythonCmd = getPythonCommand();
            ProcessBuilder processBuilder = new ProcessBuilder(
                    pythonCmd,
                    "generate_single_embedding.py",
                    usn
            );
            processBuilder.directory(aiDir);
            processBuilder.inheritIO();

            Process process = processBuilder.start();
            int exitCode = process.waitFor();

            if (exitCode == 0) {
                student.setRegistered(true);
                studentRepository.save(student);
                return true;
            }

            return false;
        } catch (IOException | InterruptedException e) {
            throw new RuntimeException("Face embedding generation error: " + e.getMessage(), e);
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
            File aiDir = getAiModelDir();
            Path datasetFolder = Paths.get(aiDir.getAbsolutePath(), "dataset", student.getUsn());
            Path embeddingFile = Paths.get(aiDir.getAbsolutePath(), "embeddings", student.getUsn() + ".npy");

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
