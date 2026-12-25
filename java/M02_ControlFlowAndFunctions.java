/**
 * Module 02: Control Flow, Methods, Overloading, Pass-by-Value, and Recursion.
 * Run: javac M02_ControlFlowAndFunctions.java && java M02_ControlFlowAndFunctions
 */
public class M02_ControlFlowAndFunctions {

    static void tryModifyPrimitive(int x) {
        x = 999; // Modifies only the local copy
    }

    static void tryModifyArrayElement(int[] arr) {
        arr[0] = 999; // Reference is copied, so it still points to the same heap array
    }

    static void tryReassignArray(int[] arr) {
        arr = new int[] { 7, 7, 7 }; // Reassigns only the local reference variable
    }

    // Method overloading: same name, different parameter lists
    static int add(int a, int b) {
        return a + b;
    }

    static double add(double a, double b) {
        return a + b;
    }

    static int add(int a, int b, int c) {
        return a + b + c;
    }

    // Recursion examples
    static long factorial(int n) {
        if (n <= 1) return 1;
        return n * factorial(n - 1);
    }

    static int fibonacci(int n) {
        if (n <= 1) return n;
        return fibonacci(n - 1) + fibonacci(n - 2);
    }

    public static void main(String[] args) {
        System.out.println("=== Module 02: Control Flow & Functions ===\n");

        // 1. if / else-if / else
        int score = 86;
        String standing;
        if (score >= 90) {
            standing = "Excellent";
        } else if (score >= 80) {
            standing = "Very Good";
        } else if (score >= 70) {
            standing = "Satisfactory";
        } else {
            standing = "Needs Review";
        }
        System.out.println("Score " + score + " -> " + standing);

        // 2. Modern switch expression (Java 14+)
        int day = 5;
        String dayName = switch (day) {
            case 1 -> "Monday";
            case 2 -> "Tuesday";
            case 3 -> "Wednesday";
            case 4 -> "Thursday";
            case 5 -> "Friday";
            case 6, 7 -> "Weekend";
            default -> "Invalid day";
        };
        System.out.println("Day " + day + " -> " + dayName + "\n");

        // 3. Loops: classic for, enhanced for-each, while
        int[] nums = { 10, 20, 30, 40 };
        int sum = 0;
        for (int n : nums) {
            sum += n;
        }
        System.out.println("Sum via enhanced for-each = " + sum);

        int countdown = 3;
        System.out.print("While countdown: ");
        while (countdown > 0) {
            System.out.print(countdown + " ");
            countdown--;
        }
        System.out.println("Go!\n");

        // 4. Java is strictly PASS-BY-VALUE (even for object references)
        int value = 10;
        tryModifyPrimitive(value);
        System.out.println("After tryModifyPrimitive     : value = " + value);

        int[] box = { 10, 20 };
        tryModifyArrayElement(box);
        System.out.println("After tryModifyArrayElement  : box[0] = " + box[0]);

        tryReassignArray(box);
        System.out.println("After tryReassignArray       : box[0] = " + box[0] + " (unchanged)\n");

        // 5. Overloading
        System.out.println("add(2, 3)       = " + add(2, 3));
        System.out.println("add(2.5, 3.1)   = " + add(2.5, 3.1));
        System.out.println("add(1, 2, 3)    = " + add(1, 2, 3) + "\n");

        // 6. Recursion
        System.out.println("factorial(6)    = " + factorial(6));
        System.out.print("fibonacci(0..7) = ");
        for (int i = 0; i <= 7; i++) {
            System.out.print(fibonacci(i) + (i < 7 ? ", " : "\n"));
        }
    }
}
