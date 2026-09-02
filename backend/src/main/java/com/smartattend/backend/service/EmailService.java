package com.smartattend.backend.service;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {


private final JavaMailSender mailSender;

public EmailService(JavaMailSender mailSender) {
    this.mailSender = mailSender;
}

public void sendTeacherCredentials(
        String teacherEmail,
        String teacherName,
        String temporaryPassword
) {

    SimpleMailMessage message = new SimpleMailMessage();

    message.setFrom("slpm90800507@gmail.com");
    message.setTo(teacherEmail);
    message.setSubject("Smart Attend - Teacher Account");

    message.setText(
            "Hello " + teacherName + ",\n\n" +
            "Your Smart Attend teacher account has been created.\n\n" +
            "Login Email: " + teacherEmail + "\n" +
            "Temporary Password: " + temporaryPassword + "\n\n" +
            "Please login to Smart Attend using these credentials " +
            "and change your password after logging in.\n\n" +
            "Regards,\n" +
            "Smart Attend Admin"
    );

    mailSender.send(message);
}


}
