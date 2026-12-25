import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

/**
 * Module 07: Exception Handling (Checked & Unchecked) and NIO File I/O.
 * Run: javac M07_ExceptionsAndFileIO.java && java M07_ExceptionsAndFileIO
 */
public class M07_ExceptionsAndFileIO {

    // Custom checked exception (must be caught or declared with throws)
    static class InvalidScoreException extends Exception {
        public InvalidScoreException(String message) {
            super(message);
        }
    }

    static String toLetterGrade(int score) throws InvalidScoreException {
        if (score < 0 || score > 100) {
            throw new InvalidScoreException("Score out of range (0-100): " + score);
        }
        if (score >= 90) return "A";
        if (score >= 80) return "B";
        if (score >= 70) return "C";
        if (score >= 60) return "D";
        return "F";
    }

    public static void main(String[] args) {
        System.out.println("=== Module 07: Exceptions & File I/O ===\n");

        // 1. try / catch / finally with custom checked exception
        int[] samples = { 94, 72, 115 };
        for (int s : samples) {
            try {
                System.out.println("Score " + s + " -> Grade " + toLetterGrade(s));
            } catch (InvalidScoreException ex) {
                System.out.println("Caught InvalidScoreException: " + ex.getMessage());
            } finally {
                // Always runs, useful for diagnostics or non-Closeable cleanup
            }
        }
        System.out.println();

        // 2. Writing & reading a file with java.nio.file.Files (try-with-resources under the hood)
        Path filePath = Path.of("sample_grades_java.csv");
        List<String> lines = List.of(
            "name,score",
            "Maya,92",
            "Liam,84",
            "Clara,78"
        );

        try {
            Files.write(filePath, lines);
            System.out.println("Wrote file: " + filePath.toAbsolutePath());

            List<String> readBack = Files.readAllLines(filePath);
            System.out.println("Read back " + readBack.size() + " lines:");
            for (int i = 1; i < readBack.size(); i++) {
                String[] parts = readBack.get(i).split(",");
                String name = parts[0];
                int score = Integer.parseInt(parts[1]);
                System.out.println("  " + name + " -> " + score + " (" + toLetterGrade(score) + ")");
            }
        } catch (IOException | InvalidScoreException ex) {
            System.out.println("I/O or grading error: " + ex.getMessage());
        } finally {
            // Clean up the temporary demo file so the workspace stays tidy
            try {
                Files.deleteIfExists(filePath);
                System.out.println("Cleaned up temporary file: " + filePath.getFileName());
            } catch (IOException ignored) {
            }
        }
    }
}
