package com.smartattend.backend.service;

import com.smartattend.backend.model.Teacher;
import com.smartattend.backend.repository.TeacherRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.smartattend.backend.dto.ChangePasswordRequest;
import java.util.List;
import java.util.UUID;

@Service
public class TeacherService {

private final EmailService emailService;
private final TeacherRepository teacherRepository;
private final PasswordEncoder passwordEncoder;

public TeacherService( TeacherRepository teacherRepository, PasswordEncoder passwordEncoder, EmailService emailService ) { this.teacherRepository = teacherRepository; this.passwordEncoder = passwordEncoder; this.emailService = emailService; }

// Register Teacher
public Teacher addTeacher(Teacher teacher) {


// Check if email already exists
if (teacherRepository.existsByEmail(teacher.getEmail())) {
    throw new RuntimeException("Teacher with this email already exists.");
}

// Generate temporary password
String temporaryPassword = UUID.randomUUID()
        .toString()
        .substring(0, 8);

// Encrypt password before storing in MongoDB
teacher.setPassword(
        passwordEncoder.encode(temporaryPassword)
);

// Save teacher to MongoDB
Teacher savedTeacher = teacherRepository.save(teacher);

// Send temporary password to teacher's email
emailService.sendTeacherCredentials(
        savedTeacher.getEmail(),
        savedTeacher.getName(),
        temporaryPassword
);

// Do not return password to frontend
savedTeacher.setPassword(null);

return savedTeacher;


}

// Get All Teachers
public List<Teacher> getAllTeachers() {

    List<Teacher> teachers = teacherRepository.findAll();

    // Never expose passwords to frontend
    teachers.forEach(teacher -> teacher.setPassword(null));

    return teachers;
}

// Find Teacher by Email
public Teacher getTeacherByEmail(String email) {

    Teacher teacher = teacherRepository
            .findByEmail(email)
            .orElse(null);

    if (teacher != null) {
        teacher.setPassword(null);
    }

    return teacher;
}

// Update Teacher
public Teacher updateTeacher(
        String id,
        Teacher updatedTeacher
) {

    Teacher existingTeacher = teacherRepository.findById(id)
            .orElseThrow(() ->
                    new RuntimeException("Teacher not found")
            );

    existingTeacher.setTeacherId(
            updatedTeacher.getTeacherId()
    );

    existingTeacher.setName(
            updatedTeacher.getName()
    );

    if (!existingTeacher.getEmail().equals(updatedTeacher.getEmail())
            && teacherRepository.existsByEmail(updatedTeacher.getEmail())) {

        throw new RuntimeException(
                "Teacher with this email already exists."
        );
    }

    existingTeacher.setEmail(
            updatedTeacher.getEmail()
    );

    existingTeacher.setDepartment(
            updatedTeacher.getDepartment()
    );

    existingTeacher.setRole(
            updatedTeacher.getRole()
    );

    // Keep the existing password during profile update
    // Do not overwrite it with null/empty frontend value

    Teacher savedTeacher = teacherRepository.save(existingTeacher);

    // Do not expose password
    savedTeacher.setPassword(null);

    return savedTeacher;
}

// Delete Teacher
public void deleteTeacher(String id) {

    Teacher teacher = teacherRepository.findById(id)
            .orElseThrow(() ->
                    new RuntimeException("Teacher not found")
            );

    teacherRepository.delete(teacher);
}
public String changePassword(ChangePasswordRequest request) {


Teacher teacher = teacherRepository.findByEmail(request.getEmail())
        .orElseThrow(() -> new RuntimeException("Teacher not found"));

if (!passwordEncoder.matches(
        request.getCurrentPassword(),
        teacher.getPassword()
)) {
    throw new RuntimeException("Current password is incorrect");
}

teacher.setPassword(
        passwordEncoder.encode(request.getNewPassword())
);

teacherRepository.save(teacher);

return "Password changed successfully";


}



}




