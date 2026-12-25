/**
 * Module 01: Java Fundamentals, Primitive Types, Casting, and Strings.
 * Run: javac M01_Fundamentals.java && java M01_Fundamentals
 */
public class M01_Fundamentals {

    public static void main(String[] args) {
        System.out.println("=== Module 01: Java Fundamentals ===\n");

        // 1. Fixed-size primitive types (platform-independent sizes in Java)
        byte b = 127;                // 1 byte (-128 to 127)
        short s = 32_000;            // 2 bytes
        int age = 21;                // 4 bytes
        long population = 8_100_000_000L; // 8 bytes (note L suffix)
        float piApprox = 3.14159f;   // 4 bytes (note f suffix)
        double gpa = 3.875;          // 8 bytes (default floating-point)
        char grade = 'A';            // 2 bytes (UTF-16 code unit)
        boolean enrolled = true;     // JVM-dependent

        System.out.printf("byte max=%d, short=%d, int=%d, long=%d%n", b, s, age, population);
        System.out.printf("float=%.2f, double=%.3f, char=%c, boolean=%b%n%n", piApprox, gpa, grade, enrolled);

        // 2. Integer overflow wraps silently in two's complement
        int maxInt = Integer.MAX_VALUE;
        System.out.println("Integer.MAX_VALUE     = " + maxInt);
        System.out.println("Integer.MAX_VALUE + 1 = " + (maxInt + 1) + " (overflow wraps!)");

        // 3. Widening (implicit) vs Narrowing (explicit) casting
        double widened = age;              // int -> double (safe)
        int narrowed = (int) 9.99;         // double -> int (truncates toward 0)
        int intDiv = 7 / 2;                // 3 (integer division)
        double floatDiv = (double) 7 / 2;  // 3.5
        System.out.printf("widened=%.1f, narrowed=%d, 7/2=%d, (double)7/2=%.1f%n%n",
                widened, narrowed, intDiv, floatDiv);

        // 4. Constants with final
        final double TAX_RATE = 0.12;
        double price = 250.00;
        System.out.printf("Price=%.2f, With 12%% tax=%.2f%n%n", price, price * (1 + TAX_RATE));

        // 5. Strings are immutable objects; use .equals() for content comparison
        String literal1 = "Java";
        String literal2 = "Java";
        String heapCopy = new String("Java");

        System.out.println("literal1 == literal2       : " + (literal1 == literal2) + " (same string pool ref)");
        System.out.println("literal1 == heapCopy       : " + (literal1 == heapCopy) + " (different heap refs!)");
        System.out.println("literal1.equals(heapCopy)  : " + literal1.equals(heapCopy) + " (same text content)");

        // Immutability: methods return a new String
        String upper = literal1.toUpperCase();
        System.out.println("Original literal1          : " + literal1);
        System.out.println("Returned upper             : " + upper);
    }
}
