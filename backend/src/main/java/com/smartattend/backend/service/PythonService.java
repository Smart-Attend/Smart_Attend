package com.smartattend.backend.service;

import org.springframework.stereotype.Service;

import java.io.File;
import java.io.IOException;

@Service
public class PythonService {

    private Process pythonProcess;

    private static final String DEFAULT_PYTHON = "C:\\Python313\\python.exe";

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

    public synchronized void startRecognition(String sessionId) {
        if (pythonProcess != null && pythonProcess.isAlive()) {
            System.out.println("Recognition process is already running.");
            return;
        }

        try {
            File aiDir = getAiModelDir();
            File script = new File(aiDir, "recognize.py");
            String pythonCmd = getPythonCommand();

            ProcessBuilder pb;
            if (sessionId != null && !sessionId.isBlank()) {
                pb = new ProcessBuilder(
                        pythonCmd,
                        script.getAbsolutePath(),
                        sessionId
                );
            } else {
                pb = new ProcessBuilder(
                        pythonCmd,
                        script.getAbsolutePath()
                );
            }

            pb.directory(aiDir);
            pb.inheritIO();

            pythonProcess = pb.start();
            System.out.println("AI Recognition Process Started from: " + script.getAbsolutePath() + " for session: " + sessionId);

        } catch (IOException e) {
            System.err.println("Warning: Unable to start AI recognition process: " + e.getMessage());
            e.printStackTrace();
        }
    }

    public synchronized void startRecognition() {
        startRecognition(null);
    }

    public synchronized void stopRecognition() {
        if (pythonProcess != null && pythonProcess.isAlive()) {
            pythonProcess.destroy();
            System.out.println("AI Recognition Process Stopped.");
        }
    }

    public synchronized boolean isRunning() {
        return pythonProcess != null && pythonProcess.isAlive();
    }

    public String recognizeFrame(String sessionId, String base64Image) {
        if (base64Image == null || base64Image.isBlank()) {
            return "{\"success\": false, \"error\": \"No image frame provided\"}";
        }

        File tempFile = null;
        try {
            String base64 = base64Image;
            if (base64.contains(",")) {
                base64 = base64.substring(base64.indexOf(",") + 1);
            }

            byte[] decoded = java.util.Base64.getDecoder().decode(base64);
            tempFile = File.createTempFile("frame_", ".jpg");
            java.nio.file.Files.write(tempFile.toPath(), decoded);

            File aiDir = getAiModelDir();
            String pythonCmd = getPythonCommand();

            ProcessBuilder pb = new ProcessBuilder(
                    pythonCmd,
                    "recognize_frame.py",
                    tempFile.getAbsolutePath(),
                    sessionId != null ? sessionId : ""
            );
            pb.directory(aiDir);

            Process process = pb.start();
            try (java.io.BufferedReader reader = new java.io.BufferedReader(new java.io.InputStreamReader(process.getInputStream()))) {
                StringBuilder output = new StringBuilder();
                String line;
                while ((line = reader.readLine()) != null) {
                    output.append(line);
                }
                process.waitFor();
                String result = output.toString().trim();
                if (result.startsWith("{")) {
                    return result;
                }
                return "{\"success\": true, \"raw\": \"" + result.replace("\"", "\\\"") + "\"}";
            }
        } catch (Exception e) {
            return "{\"success\": false, \"error\": \"" + e.getMessage() + "\"}";
        } finally {
            if (tempFile != null && tempFile.exists()) {
                tempFile.delete();
            }
        }
    }
}