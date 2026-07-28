package com.smartattend.backend.service;

import org.springframework.stereotype.Service;

import java.io.File;
import java.io.IOException;

@Service
public class PythonService {

    private Process pythonProcess;

    // Python executable
    private static final String PYTHON =
            "C:\\Python313\\python.exe";

    // recognize.py path
    private static final String SCRIPT =
            "D:\\LavanyaSS_continue_smartend\\Smart_Attend\\ai-model\\recognize.py";

    // ai-model folder
    private static final String WORKING_DIR =
            "D:\\LavanyaSS_continue_smartend\\Smart_Attend\\ai-model";

    public void startRecognition() {

        if (pythonProcess != null && pythonProcess.isAlive()) {
            System.out.println("Recognition already running.");
            return;
        }

        try {

            ProcessBuilder pb = new ProcessBuilder(
                    PYTHON,
                    SCRIPT
            );

            // IMPORTANT: Set working directory
            pb.directory(new File(WORKING_DIR));

            // Show Python output in Spring Boot console
            pb.inheritIO();

            pythonProcess = pb.start();

            System.out.println("Recognition Started.");

        } catch (IOException e) {

            e.printStackTrace();

            throw new RuntimeException(
                    "Unable to start recognition",
                    e
            );
        }
    }

    public void stopRecognition() {

        if (pythonProcess != null && pythonProcess.isAlive()) {

            pythonProcess.destroy();

            System.out.println("Recognition Stopped.");
        }
    }
}