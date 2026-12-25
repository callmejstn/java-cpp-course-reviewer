import java.util.Arrays;

/**
 * Module 03: Arrays, Strings, StringBuilder, References, and Memory Model.
 * Run: javac M03_ArraysStringsAndMemory.java && java M03_ArraysStringsAndMemory
 */
public class M03_ArraysStringsAndMemory {

    static class StudentTag {
        String name;
        StudentTag(String name) { this.name = name; }
    }

    public static void main(String[] args) {
        System.out.println("=== Module 03: Arrays, Strings & Memory ===\n");

        // 1. 1D Arrays (fixed length, stored on the heap, bounds-checked at runtime)
        int[] scores = { 88, 92, 75, 95 };
        System.out.println("Original scores: " + Arrays.toString(scores));

        int[] copiedScores = Arrays.copyOf(scores, scores.length + 1);
        copiedScores[scores.length] = 100;
        Arrays.sort(copiedScores);
        System.out.println("Resized & sorted copy: " + Arrays.toString(copiedScores) + "\n");

        // 2. 2D Arrays (in Java, arrays of arrays — rows can even be jagged)
        int[][] matrix = {
            { 1, 2, 3 },
            { 4, 5, 6 }
        };
        System.out.println("2D Matrix:");
        for (int r = 0; r < matrix.length; r++) {
            System.out.println("  Row " + r + ": " + Arrays.toString(matrix[r]));
        }
        System.out.println();

        // 3. StringBuilder vs String concatenation in a loop (O(n) vs O(n^2))
        StringBuilder sb = new StringBuilder();
        for (int i = 1; i <= 5; i++) {
            if (i > 1) sb.append(" -> ");
            sb.append("Node").append(i);
        }
        System.out.println("StringBuilder result: " + sb.toString() + "\n");

        // 4. Shallow vs Deep copy with object arrays
        StudentTag[] groupA = { new StudentTag("Ana"), new StudentTag("Ben") };

        // Shallow copy: new array, SAME StudentTag objects inside
        StudentTag[] shallowCopy = Arrays.copyOf(groupA, groupA.length);
        // Deep copy: new array, NEW StudentTag objects inside
        StudentTag[] deepCopy = new StudentTag[groupA.length];
        for (int i = 0; i < groupA.length; i++) {
            deepCopy[i] = new StudentTag(groupA[i].name);
        }

        groupA[0].name = "Anna-Updated";
        System.out.println("After mutating groupA[0].name:");
        System.out.println("  groupA[0]      = " + groupA[0].name);
        System.out.println("  shallowCopy[0] = " + shallowCopy[0].name + " (affected!)");
        System.out.println("  deepCopy[0]    = " + deepCopy[0].name + " (isolated)\n");

        // 5. Garbage Collection concept:
        // In Java, objects live on the heap and local references live on the stack.
        // When no live reference points to an object, it becomes eligible for GC.
        StudentTag temp = new StudentTag("Temporary");
        System.out.println("Created heap object: " + temp.name);
        temp = null; // Previous StudentTag object is now unreachable & eligible for GC
        System.out.println("Reference set to null -> object eligible for Garbage Collection.");
    }
}
