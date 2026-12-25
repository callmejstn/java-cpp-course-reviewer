window.CourseReviewerData = window.CourseReviewerData || {};

window.CourseReviewerData.modules = [
    {
        id: "m1",
        number: 1,
        title: "Fundamentals & Types",
        subtitle: "Compilation model, primitive sizes, casting, constants, and string semantics",
        estimatedTime: "25 min",
        javaFile: "java/M01_Fundamentals.java",
        cppFile: "cpp/m01_fundamentals.cpp",
        summary: "Java compiles to portable JVM bytecode while C++ compiles straight to native machine code. This module anchors the core type system, casting rules, constants, and string equality traps you will encounter on every CS exam.",
        learningObjectives: [
            "Explain JVM bytecode compilation vs native ahead-of-time compilation.",
            "Contrast fixed-size Java primitives with platform-dependent C++ built-in types.",
            "Use explicit narrowing casts safely without silent integer division bugs.",
            "Compare String content properly in Java (.equals()) and C++ (==)."
        ],
        sections: [
            {
                heading: "Two compilation models",
                explanation: "Java source (.java) is compiled by javac into bytecode (.class), which runs on the Java Virtual Machine (JVM) on any operating system. C++ source (.cpp) is compiled by g++ or clang++ directly into native machine instructions tuned for your CPU and OS.",
                keyPoints: [
                    "Java: Write once, run anywhere; slight startup cost, JIT optimizes hot loops at runtime.",
                    "C++: Zero VM overhead, predictable latency, direct hardware/memory control.",
                    "Both are statically typed — type mismatches are caught before your program runs."
                ],
                pitfall: "In Java, the file name must match the public class name exactly (e.g., public class M01_Fundamentals lives in M01_Fundamentals.java)."
            },
            {
                heading: "Primitive types, overflow, and casting",
                explanation: "Java guarantees exact byte widths everywhere (int = 4 bytes, long = 8 bytes, char = 2 bytes UTF-16). C++ only guarantees minimum widths; check sizes with sizeof() or use <cstdint> types like int32_t and int64_t when exact layout matters.",
                keyPoints: [
                    "7 / 2 evaluates to 3 in both languages because both operands are integers.",
                    "Java widening (int -> double) is implicit; narrowing requires (int) cast.",
                    "In C++, prefer static_cast<double>(a) / b over C-style (double)a / b."
                ],
                pitfall: "Signed integer overflow wraps silently in Java, whereas signed integer overflow in C++ is Undefined Behavior (UB)!"
            },
            {
                heading: "Immutability and String comparison",
                explanation: "Java String objects are immutable — every concatenation or .toUpperCase() produces a brand-new object. C++ std::string is mutable and supports direct character-by-character comparison with ==.",
                keyPoints: [
                    "Java: always use s1.equals(s2) for text equality (== checks memory identity).",
                    "C++: use == directly on std::string; use += to mutate in place.",
                    "Constants: final in Java; const (runtime) and constexpr (compile-time) in C++."
                ],
                pitfall: "Testing s1 == s2 in Java often appears to work with literals because of string pooling, then fails unexpectedly on user input or new String(...)."
            }
        ],
        codeCompare: {
            title: "Types, casting, constants & string comparison",
            javaCode: `public class M01_Fundamentals {
    public static void main(String[] args) {
        final double TAX_RATE = 0.12;
        int a = 7, b = 2;
        double exact = (double) a / b; // 3.5

        String s1 = "Java";
        String s2 = new String("Java");
        System.out.println("a/b = " + (a / b) + ", exact = " + exact);
        System.out.println("== : " + (s1 == s2));           // false
        System.out.println("equals : " + s1.equals(s2));    // true
        System.out.printf("Taxed: %.2f%n", 250.0 * (1 + TAX_RATE));
    }
}`,
            cppCode: `#include <iomanip>
#include <iostream>
#include <string>

int main() {
    constexpr double TAX_RATE = 0.12;
    int a = 7, b = 2;
    double exact = static_cast<double>(a) / b; // 3.5

    std::string s1 = "C++";
    std::string s2 = "C++";
    std::cout << "a/b = " << (a / b) << ", exact = " << exact << "\\n";
    std::cout << "== : " << std::boolalpha << (s1 == s2) << "\\n"; // true
    s1 += "20"; // mutates in place
    std::cout << std::fixed << std::setprecision(2)
              << "Taxed: " << 250.0 * (1.0 + TAX_RATE) << "\\n";
}`,
            differences: [
                "Java uses final for constants; C++ distinguishes const vs compile-time constexpr.",
                "Java compares Strings with .equals(); C++ std::string compares characters with ==.",
                "C++ recommends static_cast<T>(x) instead of C-style (T)x casts."
            ]
        },
        exercises: [
            {
                title: "1.1 Temperature Converter",
                difficulty: "Easy",
                prompt: "Convert a Celsius value (double) into Fahrenheit and Kelvin, printing both rounded to 2 decimal places. Sample: 36.6 -> Fahrenheit: 97.88 | Kelvin: 309.75",
                hint: "Use 9.0 / 5.0 (not 9 / 5, which truncates to 1) and add 273.15 for Kelvin.",
                javaSolution: `double c = 36.6;
double f = c * 9.0 / 5.0 + 32.0;
double k = c + 273.15;
System.out.printf("Fahrenheit: %.2f | Kelvin: %.2f%n", f, k);`,
                cppSolution: `double c = 36.6;
double f = c * 9.0 / 5.0 + 32.0;
double k = c + 273.15;
std::cout << std::fixed << std::setprecision(2)
          << "Fahrenheit: " << f << " | Kelvin: " << k << "\\n";`
            },
            {
                title: "1.2 Safe Integer Division & Type Audit",
                difficulty: "Easy",
                prompt: "Given integers a and b, print integer quotient, exact decimal quotient, and remainder. Guard against b == 0.",
                hint: "Check b == 0 before performing /, %, or floating-point division.",
                javaSolution: `if (b == 0) {
    System.out.println("Error: division by zero.");
} else {
    System.out.printf("intDiv=%d, exactDiv=%.2f, rem=%d%n",
        a / b, (double) a / b, a % b);
}`,
                cppSolution: `if (b == 0) {
    std::cout << "Error: division by zero.\\n";
} else {
    std::cout << std::fixed << std::setprecision(2)
              << "intDiv=" << (a / b)
              << ", exactDiv=" << static_cast<double>(a) / b
              << ", rem=" << (a % b) << "\\n";
}`
            }
        ]
    },
    {
        id: "m2",
        number: 2,
        title: "Control Flow, Functions & Recursion",
        subtitle: "Branching, loops, pass-by-value vs references, overloading, and call stacks",
        estimatedTime: "25 min",
        javaFile: "java/M02_ControlFlowAndFunctions.java",
        cppFile: "cpp/m02_control_flow_functions.cpp",
        summary: "Mastering how arguments move into functions is the single biggest mental shift between Java and C++. Java is always pass-by-value; C++ lets you pick value, reference, const reference, or pointer.",
        learningObjectives: [
            "Write clear branching logic including Java 14+ switch expressions.",
            "Compare pass-by-value, pass-by-reference (T&), const T&, and pointers (T*).",
            "Use function overloading and C++ default arguments effectively.",
            "Trace recursive call stacks and verify base cases."
        ],
        sections: [
            {
                heading: "Branching and loop forms",
                explanation: "Both languages share if/else, for, while, and do-while loops. Modern Java adds arrow switch expressions that return a value without break statements, whereas classic C++ switch relies on break to prevent fall-through.",
                keyPoints: [
                    "Java enhanced for-each: for (int n : nums)",
                    "C++ range-for: for (const int& n : nums) — avoids copying elements.",
                    "Use break/continue sparingly for early exits and skipping cases."
                ],
                pitfall: "Forgetting break in a C++ switch causes unintended fall-through into the next case block."
            },
            {
                heading: "Parameter passing semantics",
                explanation: "Java copies every argument by value (for objects, it copies the reference pointing to the heap object). C++ lets you pass a copy (T), a mutable alias (T&), a read-only zero-copy alias (const T&), or a nullable address (T*).",
                keyPoints: [
                    "In Java, a method can mutate arr[0], but reassigning arr = new int[3] does NOT affect the caller.",
                    "In C++, pass primitives by value and large objects (std::string, std::vector) by const T&.",
                    "Use T& only when a function intentionally mutates the caller's variable (like swap)."
                ],
                pitfall: "Saying 'Java passes objects by reference' is a classic exam misconception — it passes object references by value."
            },
            {
                heading: "Overloading and recursion",
                explanation: "Both languages allow multiple functions with the same name as long as their parameter lists differ. C++ also supports default parameter values (e.g., int power(int base, int exp = 2)).",
                keyPoints: [
                    "Return type alone cannot distinguish overloaded functions.",
                    "Every recursive call allocates a stack frame; missing base cases crash with stack overflow.",
                    "Naive recursive Fibonacci takes O(2^n) — we optimize it with DP in Module 8."
                ],
                pitfall: "Default arguments in C++ must appear at the end of the parameter list."
            }
        ],
        codeCompare: {
            title: "Pass-by-value vs pass-by-reference & modern switch",
            javaCode: `static void tryReassign(int[] arr) {
    arr[0] = 99;           // Mutates caller's heap array
    arr = new int[]{7, 7}; // Local only; caller unchanged
}

static String dayName(int d) {
    return switch (d) {
        case 1 -> "Monday";
        case 5 -> "Friday";
        case 6, 7 -> "Weekend";
        default -> "Other";
    };
}`,
            cppCode: `void swapInts(int& a, int& b) {
    int temp = a;
    a = b;
    b = temp; // Directly mutates caller's variables!
}

void printBanner(const std::string& msg) {
    std::cout << "[Info] " << msg << "\\n"; // Zero copy, read-only
}

int power(int base, int exp = 2) {
    return (exp <= 0) ? 1 : base * power(base, exp - 1);
}`,
            differences: [
                "Java cannot write swap(int a, int b) directly because primitives are always copied.",
                "C++ references (T&) let functions alias and modify caller variables cleanly.",
                "C++ supports default arguments directly; Java uses method overloading instead."
            ]
        },
        exercises: [
            {
                title: "2.1 FizzBuzz Function (1..20)",
                difficulty: "Easy",
                prompt: "Return 'Fizz' for multiples of 3, 'Buzz' for multiples of 5, 'FizzBuzz' for both, else the number as a string.",
                hint: "Check n % 15 == 0 (or n % 3 == 0 && n % 5 == 0) before the individual checks.",
                javaSolution: `static String fizzBuzz(int n) {
    if (n % 15 == 0) return "FizzBuzz";
    if (n % 3 == 0) return "Fizz";
    if (n % 5 == 0) return "Buzz";
    return Integer.toString(n);
}`,
                cppSolution: `std::string fizzBuzz(int n) {
    if (n % 15 == 0) return "FizzBuzz";
    if (n % 3 == 0) return "Fizz";
    if (n % 5 == 0) return "Buzz";
    return std::to_string(n);
}`
            },
            {
                title: "2.2 Recursive Power & Swap",
                difficulty: "Medium",
                prompt: "Implement recursive power(base, exp) and contrast swapping two integers in Java vs C++.",
                hint: "Base case: exp == 0 returns 1. In C++ pass int&; in Java mutate a 2-element array.",
                javaSolution: `static long power(long base, int exp) {
    if (exp == 0) return 1;
    return base * power(base, exp - 1);
}
static void swapArr(int[] pair) {
    int t = pair[0]; pair[0] = pair[1]; pair[1] = t;
}`,
                cppSolution: `long long power(long long base, int exp) {
    if (exp == 0) return 1;
    return base * power(base, exp - 1);
}
void swapInts(int& a, int& b) {
    int t = a; a = b; b = t;
}`
            }
        ]
    },
    {
        id: "m3",
        number: 3,
        title: "Arrays, Strings, Pointers & Memory",
        subtitle: "Stack vs heap, StringBuilder, raw pointers, RAII smart pointers, and copying",
        estimatedTime: "30 min",
        javaFile: "java/M03_ArraysStringsAndMemory.java",
        cppFile: "cpp/m03_arrays_memory_pointers.cpp",
        summary: "Understanding memory layout separates beginners from strong CS engineers. Java automates heap reclamation via Garbage Collection; C++ gives you deterministic scope-based ownership via RAII and smart pointers.",
        learningObjectives: [
            "Differentiate stack memory (fast, scoped) from heap memory (dynamic lifetime).",
            "Explain why StringBuilder is O(n) while loop String concatenation is O(n^2).",
            "Use pointers, references, std::unique_ptr, and std::shared_ptr safely in C++.",
            "Distinguish shallow copies from deep copies and prevent dangling pointers."
        ],
        sections: [
            {
                heading: "Arrays and bounds safety",
                explanation: "Java arrays are heap objects carrying their own .length and throwing ArrayIndexOutOfBoundsException if you step past the end. Raw C++ arrays decay to pointers with no length or bounds check — modern C++ prefers std::array<T, N> or std::vector<T>.",
                keyPoints: [
                    "Java: Arrays.copyOf(arr, newLen) resizes by allocating a new array.",
                    "C++: arr.at(i) performs bounds checking (throws std::out_of_range); arr[i] skips checks for speed.",
                    "In Java, 2D arrays are arrays of arrays (rows can have different lengths)."
                ],
                pitfall: "Reading past the end of a raw C++ array silently corrupts memory (Undefined Behavior) instead of throwing an error."
            },
            {
                heading: "Stack vs heap and ownership",
                explanation: "In Java, every object created with new lives on the heap and the Garbage Collector (GC) reclaims it once unreachable. In C++, stack objects destroy automatically at '}' and heap ownership should be wrapped in std::unique_ptr (single owner) or std::shared_ptr (ref-counted shared ownership).",
                keyPoints: [
                    "std::make_unique<T>(args...) prevents leaks and replaces raw new/delete.",
                    "std::unique_ptr cannot be copied — transfer ownership explicitly with std::move().",
                    "Never return the address of a local stack variable in C++."
                ],
                pitfall: "Forgetting delete[] for new[] (or calling delete instead of delete[]) causes memory leaks and UB in legacy C++."
            },
            {
                heading: "Shallow copy vs deep copy",
                explanation: "A shallow copy duplicates only top-level fields or references so both containers still share the same inner objects. A deep copy allocates brand-new inner objects so edits stay isolated.",
                keyPoints: [
                    "In Java, Arrays.copyOf on an object array is ALWAYS a shallow copy.",
                    "In C++, std::vector<std::string> performs a deep copy automatically by value.",
                    "Use StringBuilder in Java whenever assembling text inside a loop."
                ],
                pitfall: "Mutating a field inside shallowCopy[0] silently mutates original[0] too."
            }
        ],
        codeCompare: {
            title: "Dynamic arrays, memory ownership & cleanup",
            javaCode: `// Heap allocation managed automatically by Garbage Collector
StringBuilder sb = new StringBuilder();
for (int i = 1; i <= 5; i++) {
    sb.append("Node").append(i).append(" ");
}

StudentTag temp = new StudentTag("Maya");
temp = null; // Unreachable -> eligible for GC later

// Shallow copy warning:
StudentTag[] shallow = Arrays.copyOf(group, group.length);`,
            cppCode: `// Deterministic RAII cleanup with smart pointers (no manual delete!)
{
    auto uPtr = std::make_unique<StudentTag>("Maya");
    std::cout << uPtr->name << "\\n";
} // ~StudentTag() runs RIGHT HERE automatically!

// Shared ownership (reference-counted)
auto s1 = std::make_shared<StudentTag>("Shared");
auto s2 = s1; // use_count() == 2

// Modern fixed-size array with bounds checking
std::array<int, 4> arr = { 10, 20, 30, 40 };
int safe = arr.at(2); // 30`,
            differences: [
                "Java frees memory non-deterministically via GC; C++ frees memory deterministically at scope exit.",
                "C++ unique_ptr gives zero-overhead exclusive ownership; shared_ptr tracks reference counts.",
                "Java StringBuilder avoids O(n^2) copies; C++ std::string is already mutable."
            ]
        },
        exercises: [
            {
                title: "3.1 Palindrome Checker",
                difficulty: "Easy",
                prompt: "Return true if a string is a palindrome ignoring case and non-alphanumeric characters. Sample: \"A man, a plan, a canal: Panama\" -> true",
                hint: "Move two pointers (left from 0, right from end) inward, skipping non-alphanumeric characters.",
                javaSolution: `static boolean isPalindrome(String s) {
    int l = 0, r = s.length() - 1;
    while (l < r) {
        while (l < r && !Character.isLetterOrDigit(s.charAt(l))) l++;
        while (l < r && !Character.isLetterOrDigit(s.charAt(r))) r--;
        if (Character.toLowerCase(s.charAt(l)) != Character.toLowerCase(s.charAt(r))) return false;
        l++; r--;
    }
    return true;
}`,
                cppSolution: `bool isPalindrome(const std::string& s) {
    int l = 0, r = static_cast<int>(s.size()) - 1;
    while (l < r) {
        while (l < r && !std::isalnum(static_cast<unsigned char>(s[l]))) ++l;
        while (l < r && !std::isalnum(static_cast<unsigned char>(s[r]))) --r;
        if (std::tolower(static_cast<unsigned char>(s[l])) !=
            std::tolower(static_cast<unsigned char>(s[r]))) return false;
        ++l; --r;
    }
    return true;
}`
            },
            {
                title: "3.2 Reverse an Array In Place",
                difficulty: "Medium",
                prompt: "Reverse an array in place using O(1) extra memory.",
                hint: "Swap elements at l and r while l < r.",
                javaSolution: `static void reverse(int[] arr) {
    for (int l = 0, r = arr.length - 1; l < r; l++, r--) {
        int tmp = arr[l]; arr[l] = arr[r]; arr[r] = tmp;
    }
}`,
                cppSolution: `void reversePtr(int* begin, int* end) {
    while (begin < end) {
        std::swap(*begin++, *--end);
    }
}`
            }
        ]
    },
    {
        id: "m4",
        number: 4,
        title: "OOP: Classes, Encapsulation & RAII",
        subtitle: "Access control, invariants, static state, const correctness, and Rule of Five",
        estimatedTime: "30 min",
        javaFile: "java/M04_OOP_ClassesEncapsulation.java",
        cppFile: "cpp/m04_oop_classes_raii.cpp",
        summary: "Encapsulation protects class invariants by keeping fields private and validating state changes. In C++, classes also govern object lifetime via destructors, copy semantics, and move semantics.",
        learningObjectives: [
            "Design encapsulated classes with validated constructors and getters/setters.",
            "Use static members for class-wide state and constructor chaining/initializer lists.",
            "Apply const-correctness to C++ member functions.",
            "State the Rule of Five vs the Rule of Zero in modern C++."
        ],
        sections: [
            {
                heading: "Encapsulation and invariants",
                explanation: "Hide mutable fields behind private access and expose controlled operations (deposit, withdraw, setGpa) that enforce rules such as 'balance cannot go negative' or 'GPA stays in [0.0, 4.0]'.",
                keyPoints: [
                    "Java: chain overloaded constructors with this(...) as the first line.",
                    "C++: use member initializer lists (: field(value)) to initialize members directly.",
                    "In C++, mark read-only methods with trailing const (double getBalance() const)."
                ],
                pitfall: "In C++, const and reference members CANNOT be assigned inside the constructor body — they must be initialized in the member initializer list."
            },
            {
                heading: "Static members",
                explanation: "A static field belongs to the class blueprint itself, shared across every object instance (ideal for ID counters). Static methods have no 'this' pointer and can only access other static members.",
                keyPoints: [
                    "Call static helpers using ClassName.method() (Java) or ClassName::method() (C++).",
                    "C++17 inline static lets you initialize static fields directly inside the class body."
                ],
                pitfall: "Accessing static fields through an instance variable obscures the fact that the state is shared."
            },
            {
                heading: "Rule of Five vs Rule of Zero (C++)",
                explanation: "Whenever a C++ class manually allocates raw memory, it must define all 5 special member functions (destructor, copy ctor, copy assignment, move ctor, move assignment) to avoid double-frees and shallow-copy bugs. Better yet: follow the Rule of Zero by storing std::vector, std::string, or std::unique_ptr so the compiler generates all five safely.",
                keyPoints: [
                    "Move constructors steal internal pointers in O(1) and null out the moved-from object.",
                    "Mark move constructors/assignments noexcept so STL containers can safely use them."
                ],
                pitfall: "Forgetting a self-assignment guard (if (this == &other) return *this;) in copy/move assignment operators can delete your own buffer."
            }
        ],
        codeCompare: {
            title: "Encapsulated BankAccount with static ID counter",
            javaCode: `class BankAccount {
    private static int nextId = 1001;
    private final int id;
    private double balance;

    public BankAccount(String owner) {
        this(owner, 0.0); // constructor chaining
    }
    public BankAccount(String owner, double initial) {
        if (initial < 0) throw new IllegalArgumentException("Negative!");
        this.id = nextId++;
        this.balance = initial;
    }
    public double getBalance() { return balance; }
}`,
            cppCode: `class BankAccount {
    inline static int nextId = 1001;
    const int id;
    double balance;
public:
    explicit BankAccount(double initial = 0.0)
        : id(nextId++), balance(initial) { // initializer list
        if (balance < 0) throw std::invalid_argument("Negative!");
    }
    double getBalance() const { return balance; } // const method
    ~BankAccount() = default;
};`,
            differences: [
                "Java chains constructors with this(...); C++ uses default args and initializer lists.",
                "C++ requires trailing const on getters so they work on const references.",
                "C++ classes with raw pointers need the Rule of Five; Java relies on GC."
            ]
        },
        exercises: [
            {
                title: "4.1 Validated Rectangle Class",
                difficulty: "Easy",
                prompt: "Create Rectangle with private width/height rejecting <= 0 values, plus area(), perimeter(), and scale(factor).",
                hint: "Validate in both constructor and setters so invariants always hold.",
                javaSolution: `class Rectangle {
    private double w, h;
    Rectangle(double w, double h) { setSize(w, h); }
    void setSize(double w, double h) {
        if (w <= 0 || h <= 0) throw new IllegalArgumentException("Must be positive");
        this.w = w; this.h = h;
    }
    double area() { return w * h; }
    double perimeter() { return 2 * (w + h); }
    void scale(double f) { setSize(w * f, h * f); }
}`,
                cppSolution: `class Rectangle {
    double w, h;
public:
    Rectangle(double width, double height) { setSize(width, height); }
    void setSize(double width, double height) {
        if (width <= 0 || height <= 0) throw std::invalid_argument("Must be positive");
        w = width; h = height;
    }
    double area() const { return w * h; }
    double perimeter() const { return 2.0 * (w + h); }
    void scale(double f) { setSize(w * f, h * f); }
};`
            },
            {
                title: "4.2 TrackedObject Live Counter",
                difficulty: "Medium",
                prompt: "Assign each object a unique ID from a static counter and track how many objects are currently alive.",
                hint: "Increment live count in constructor; decrement in C++ destructor (~TrackedObject).",
                javaSolution: `class TrackedObject implements AutoCloseable {
    private static int live = 0, nextId = 1;
    final int id = nextId++;
    TrackedObject() { live++; }
    static int getLive() { return live; }
    @Override public void close() { live--; }
}`,
                cppSolution: `class TrackedObject {
    inline static int live = 0, nextId = 1;
public:
    const int id;
    TrackedObject() : id(nextId++) { ++live; }
    ~TrackedObject() { --live; }
    static int getLive() { return live; }
};`
            }
        ]
    },
    {
        id: "m5",
        number: 5,
        title: "OOP: Inheritance & Polymorphism",
        subtitle: "Abstract classes, interfaces, virtual dispatch, object slicing, and virtual destructors",
        estimatedTime: "25 min",
        javaFile: "java/M05_OOP_InheritancePolymorphism.java",
        cppFile: "cpp/m05_oop_inheritance_polymorphism.cpp",
        summary: "Polymorphism lets one loop operate on many concrete types through a shared base contract. Java enables dynamic dispatch everywhere by default; C++ makes it opt-in with virtual to stay zero-overhead.",
        learningObjectives: [
            "Model 'is-a' hierarchies with abstract classes and capabilities with interfaces.",
            "Predict static vs dynamic dispatch in Java and C++.",
            "Prevent C++ object slicing by using references or smart pointers.",
            "Explain why every polymorphic C++ base class requires a virtual destructor."
        ],
        sections: [
            {
                heading: "Abstract classes vs interfaces",
                explanation: "Java restricts classes to single inheritance (extends) while allowing multiple interfaces (implements). C++ has no separate interface keyword — an interface is simply an abstract class containing only pure virtual methods (= 0) and a virtual destructor.",
                keyPoints: [
                    "Abstract classes cannot be instantiated directly.",
                    "Always mark overridden methods with @Override (Java) or override (C++).",
                    "In Java, final prevents subclassing or overriding; C++ uses the final keyword too."
                ],
                pitfall: "Omitting const on a derived C++ override silently creates a brand-new overload instead of overriding — the override keyword catches this immediately."
            },
            {
                heading: "Dynamic dispatch and vtables",
                explanation: "In Java, calling shape.area() always dispatches to the runtime object's override (Circle or Rectangle). In C++, you MUST declare the base method virtual; otherwise the compiler binds statically to the pointer/reference type.",
                keyPoints: [
                    "C++ achieves runtime polymorphism through a hidden vtable pointer per polymorphic object.",
                    "Pure virtual syntax: virtual double area() const = 0;"
                ],
                pitfall: "Deleting a Circle* through a Shape* WITHOUT virtual ~Shape() skips Circle's destructor (Undefined Behavior)."
            },
            {
                heading: "Object slicing (C++ only)",
                explanation: "If you store derived objects by value inside a base container (std::vector<Shape>), C++ physically copies only the Shape portion and discards the Circle fields and vtable. Store std::vector<std::unique_ptr<Shape>> or pass by const Shape& instead.",
                keyPoints: [
                    "Java never slices objects because all object variables are references.",
                    "Modern Java supports instanceof pattern matching: if (s instanceof Circle c) { ... }"
                ],
                pitfall: "Pass polymorphic C++ arguments as const Base&, never by value Base."
            }
        ],
        codeCompare: {
            title: "Abstract Shape & polymorphic container",
            javaCode: `abstract class Shape {
    public abstract double area();
}
class Circle extends Shape {
    private final double r;
    Circle(double r) { this.r = r; }
    @Override public double area() { return Math.PI * r * r; }
}

// Polymorphic array works natively via references
Shape[] canvas = { new Circle(3.0) };
for (Shape s : canvas) {
    System.out.println(s.area());
}`,
            cppCode: `class Shape {
public:
    virtual ~Shape() = default; // CRITICAL for polymorphic base!
    virtual double area() const = 0; // pure virtual
};
class Circle : public Shape {
    double r;
public:
    explicit Circle(double r) : r(r) {}
    double area() const override { return std::numbers::pi * r * r; }
};

// Use smart pointers to prevent object slicing!
std::vector<std::unique_ptr<Shape>> canvas;
canvas.push_back(std::make_unique<Circle>(3.0));
for (const auto& s : canvas) std::cout << s->area() << "\\n";`,
            differences: [
                "Java methods are virtual by default; C++ requires the virtual keyword.",
                "C++ requires virtual ~Base() = default; to prevent partial destruction leaks.",
                "C++ must use pointers/references (unique_ptr<Shape>) to avoid object slicing."
            ]
        },
        exercises: [
            {
                title: "5.1 Polymorphic Payroll Hierarchy",
                difficulty: "Medium",
                prompt: "Create abstract Employee with calculatePay(). Subclass SalariedEmployee and HourlyEmployee (1.5x overtime over 40 hrs) and sum total payroll.",
                hint: "Overtime formula: if hours > 40, pay = 40*rate + (hours-40)*rate*1.5.",
                javaSolution: `abstract class Employee { abstract double calculatePay(); }
class HourlyEmployee extends Employee {
    double rate, hours;
    HourlyEmployee(double r, double h) { rate = r; hours = h; }
    @Override double calculatePay() {
        return hours <= 40 ? rate * hours : 40 * rate + (hours - 40) * rate * 1.5;
    }
}`,
                cppSolution: `struct Employee {
    virtual ~Employee() = default;
    virtual double calculatePay() const = 0;
};
struct HourlyEmployee : Employee {
    double rate, hours;
    HourlyEmployee(double r, double h) : rate(r), hours(h) {}
    double calculatePay() const override {
        return hours <= 40 ? rate * hours : 40 * rate + (hours - 40) * rate * 1.5;
    }
};`
            },
            {
                title: "5.2 Notifier Contract",
                difficulty: "Medium",
                prompt: "Define Notifier with send(msg) implemented by EmailNotifier and SmsNotifier, and write broadcast(list, msg).",
                hint: "In Java use an interface; in C++ use an abstract struct with pure virtual send().",
                javaSolution: `interface Notifier { void send(String msg); }
static void broadcast(List<Notifier> targets, String msg) {
    for (Notifier n : targets) n.send(msg);
}`,
                cppSolution: `struct Notifier {
    virtual ~Notifier() = default;
    virtual void send(const std::string& msg) const = 0;
};
void broadcast(const std::vector<std::unique_ptr<Notifier>>& targets, const std::string& msg) {
    for (const auto& n : targets) n->send(msg);
}`
            }
        ]
    },
    {
        id: "m6",
        number: 6,
        title: "Generics / Templates & Collections / STL",
        subtitle: "Type erasure vs monomorphization, hash maps, heaps, lambdas, and Streams / <algorithm>",
        estimatedTime: "30 min",
        javaFile: "java/M06_GenericsAndCollections.java",
        cppFile: "cpp/m06_templates_stl.cpp",
        summary: "Both standard libraries give you production-grade dynamic arrays, hash maps, sets, queues, and heaps. Understanding their type-parameter model and default heap order saves hours of debugging.",
        learningObjectives: [
            "Contrast Java generic type erasure with C++ template monomorphization.",
            "Map every core Java Collection directly to its C++ STL counterpart.",
            "Avoid the priority_queue heap-order trap and C++ map[key] insertion trap.",
            "Transform collections cleanly using Java Streams and C++ <algorithm> + lambdas."
        ],
        sections: [
            {
                heading: "Type erasure (Java) vs monomorphization (C++)",
                explanation: "Java checks generics at compile time and erases them to Object in bytecode, which is why List<int> is illegal (use Integer) and new T() fails. C++ generates a distinct, optimized specialization per type argument, allowing std::vector<int> with zero boxing overhead.",
                keyPoints: [
                    "Java: ArrayList<Integer>, HashMap<String, Integer>",
                    "C++: std::vector<int>, std::unordered_map<std::string, int>",
                    "C++ templates catch type errors at instantiation time (C++20 concepts make errors clearer)."
                ],
                pitfall: "In Java you cannot check instanceof List<String> because the type argument is erased at runtime."
            },
            {
                heading: "Two famous exam traps in Collections / STL",
                explanation: "Memorize these two asymmetric defaults before your next coding test or interview:",
                keyPoints: [
                    "Heap order: Java PriorityQueue is a MIN-heap; C++ std::priority_queue is a MAX-heap (pass std::greater<int> for a min-heap).",
                    "Map lookup: C++ map[missingKey] silently inserts a 0 entry! Use map.find(k) or C++20 map.contains(k) for read-only checks."
                ],
                pitfall: "HashMap / unordered_map give O(1) average lookup but NO sorted order; TreeMap / std::map give O(log n) worst-case lookup WITH sorted keys."
            },
            {
                heading: "Functional pipelines",
                explanation: "Java Streams chain lazy intermediate stages (filter, map, sorted) before one terminal stage (reduce, toList). C++ pairs <algorithm> functions (std::sort, std::find_if) and <numeric> (std::accumulate) with inline lambdas.",
                keyPoints: [
                    "Java lambda syntax: (a, b) -> a.length() - b.length()",
                    "C++ lambda syntax: [](const auto& a, const auto& b) { return a.size() < b.size(); }"
                ],
                pitfall: "Java Streams are single-use — calling a second terminal operation on the same Stream throws IllegalStateException."
            }
        ],
        complexityTable: [
            { ds: "ArrayList / std::vector", access: "O(1)", search: "O(n)", insert: "O(1)* end / O(n) mid", note: "Dynamic contiguous array" },
            { ds: "HashMap / unordered_map", access: "O(1) avg", search: "O(1) avg", insert: "O(1) avg", note: "Unordered hash table" },
            { ds: "TreeMap / std::map", access: "O(log n)", search: "O(log n)", insert: "O(log n)", note: "Sorted Red-Black BST" },
            { ds: "ArrayDeque / std::deque", access: "O(1)", search: "O(n)", insert: "O(1) front/back", note: "Best for stack & queue" },
            { ds: "PriorityQueue / priority_queue", access: "O(1) top", search: "O(n)", insert: "O(log n)", note: "Java=min, C++=max default" }
        ],
        codeCompare: {
            title: "Word frequency map & min-heap",
            javaCode: `Map<String, Integer> freq = new HashMap<>();
for (String w : sentence.split(" ")) {
    freq.put(w, freq.getOrDefault(w, 0) + 1);
}

// MIN-heap by default
PriorityQueue<Integer> minHeap = new PriorityQueue<>();
minHeap.offer(42);
minHeap.offer(7);
System.out.println(minHeap.poll()); // 7

int sum = nums.stream().filter(n -> n % 2 == 0).map(n -> n * n).reduce(0, Integer::sum);`,
            cppCode: `std::unordered_map<std::string, int> freq;
std::istringstream iss(sentence);
std::string w;
while (iss >> w) ++freq[w]; // default-inits to 0, then increments

// Pass std::greater<int> for MIN-heap (default is MAX-heap!)
std::priority_queue<int, std::vector<int>, std::greater<int>> minHeap;
minHeap.push(42);
minHeap.push(7);
std::cout << minHeap.top() << "\\n"; // 7

int sum = std::accumulate(nums.begin(), nums.end(), 0,
    [](int acc, int n) { return (n % 2 == 0) ? acc + n * n : acc; });`,
            differences: [
                "Java generics erase types and require boxed primitives (Integer); C++ templates keep native int.",
                "Default heap order is flipped: Java = min-heap, C++ = max-heap.",
                "C++ unordered_map::operator[] inserts missing keys; Java get() returns null."
            ]
        },
        exercises: [
            {
                title: "6.1 Two Sum in O(n)",
                difficulty: "Medium",
                prompt: "Return indices of two distinct numbers in an array summing to target. Sample: [2,7,11,15], target=9 -> [0, 1]",
                hint: "Store value -> index in a hash map; check if (target - nums[i]) already exists before inserting.",
                javaSolution: `static int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> seen = new HashMap<>();
    for (int i = 0; i < nums.length; i++) {
        int need = target - nums[i];
        if (seen.containsKey(need)) return new int[]{ seen.get(need), i };
        seen.put(nums[i], i);
    }
    return new int[]{-1, -1};
}`,
                cppSolution: `std::pair<int,int> twoSum(const std::vector<int>& nums, int target) {
    std::unordered_map<int, int> seen;
    for (int i = 0; i < static_cast<int>(nums.size()); ++i) {
        int need = target - nums[i];
        if (auto it = seen.find(need); it != seen.end()) return { it->second, i };
        seen[nums[i]] = i;
    }
    return { -1, -1 };
}`
            },
            {
                title: "6.2 Top-K Largest Elements with a Min-Heap",
                difficulty: "Medium",
                prompt: "Find the k largest elements in a list using O(n log k) time. Sample: [4,1,7,3,9,2], k=2 -> [7, 9]",
                hint: "Keep a min-heap of size at most k; pop whenever size exceeds k.",
                javaSolution: `static List<Integer> topK(int[] nums, int k) {
    PriorityQueue<Integer> pq = new PriorityQueue<>();
    for (int n : nums) {
        pq.offer(n);
        if (pq.size() > k) pq.poll();
    }
    return new ArrayList<>(pq);
}`,
                cppSolution: `std::vector<int> topK(const std::vector<int>& nums, std::size_t k) {
    std::priority_queue<int, std::vector<int>, std::greater<int>> pq;
    for (int n : nums) {
        pq.push(n);
        if (pq.size() > k) pq.pop();
    }
    std::vector<int> out;
    while (!pq.empty()) { out.push_back(pq.top()); pq.pop(); }
    return out;
}`
            }
        ]
    },
    {
        id: "m7",
        number: 7,
        title: "Exceptions & File I/O",
        subtitle: "Checked vs unchecked exceptions, try-with-resources, RAII streams, and namespaces",
        estimatedTime: "20 min",
        javaFile: "java/M07_ExceptionsAndFileIO.java",
        cppFile: "cpp/m07_exceptions_file_io.cpp",
        summary: "Errors happen whenever programs touch user input or disk files. Java enforces checked exceptions and try-with-resources; C++ treats all exceptions as unchecked and relies on RAII for automatic cleanup.",
        learningObjectives: [
            "Explain the difference between Java checked and unchecked exceptions.",
            "Define custom exception classes in both Java and C++.",
            "Guarantee file handle closure using try-with-resources (Java) and RAII streams (C++).",
            "Avoid the classic std::cin >> / std::getline() newline trap."
        ],
        sections: [
            {
                heading: "Checked vs unchecked exceptions",
                explanation: "In Java, checked exceptions (like IOException) must either be caught or declared in the method header with throws. Unchecked exceptions extend RuntimeException. In C++, ALL exceptions are unchecked — no function is forced to catch or declare them.",
                keyPoints: [
                    "Custom Java exception: extends Exception (checked) or RuntimeException (unchecked).",
                    "Custom C++ exception: inherit from std::runtime_error and override/reuse what().",
                    "Always catch C++ exceptions by const reference (catch (const MyError& e))."
                ],
                pitfall: "Catching a C++ exception by value slices derived error types and copies the error object unnecessarily."
            },
            {
                heading: "Deterministic file cleanup",
                explanation: "Never leave file streams open on error paths. Java uses try-with-resources for any AutoCloseable stream (or helper methods like Files.readAllLines). C++ std::ifstream and std::ofstream automatically flush and close inside their destructors — no finally block needed.",
                keyPoints: [
                    "Always check if (!in) after opening a C++ std::ifstream.",
                    "Parse CSV lines individually inside try/catch so one corrupt row doesn't crash the whole import."
                ],
                pitfall: "Calling std::getline() right after std::cin >> reads the leftover newline '\\n' as an empty string — call std::cin.ignore(...) first!"
            },
            {
                heading: "Packages vs namespaces",
                explanation: "Java packages map strictly to directory trees (e.g., com.app.util -> com/app/util). C++ namespaces logically group symbols with no folder requirement and prevent collisions across libraries.",
                keyPoints: [
                    "Never put 'using namespace std;' in a C++ header file.",
                    "Prefer explicit std:: prefixes so names like count, size, or distance never collide."
                ],
                pitfall: "Forgetting to clean up temporary files created by unit tests or demo programs clutters your repo."
            }
        ],
        codeCompare: {
            title: "Custom exception & automatic file cleanup",
            javaCode: `Path path = Path.of("grades.csv");
try (var reader = Files.newBufferedReader(path)) {
    String line;
    while ((line = reader.readLine()) != null) {
        System.out.println(line);
    }
} catch (IOException ex) {
    System.err.println("Read failed: " + ex.getMessage());
} finally {
    // Runs on both success and failure
}`,
            cppCode: `try {
    std::ifstream in("grades.csv");
    if (!in) throw std::runtime_error("Cannot open grades.csv");
    std::string line;
    while (std::getline(in, line)) {
        std::cout << line << "\\n";
    }
} catch (const std::exception& ex) { // catch by const ref!
    std::cerr << "Error: " << ex.what() << "\\n";
} // 'in' automatically closes via RAII destructor!`,
            differences: [
                "Java enforces checked exceptions (throws IOException); C++ has no checked exceptions.",
                "Java uses try-with-resources + finally; C++ uses RAII destructors (no finally keyword).",
                "C++ must explicitly check if (!in) because streams don't throw by default."
            ]
        },
        exercises: [
            {
                title: "7.1 Resilient CSV Grade Aggregator",
                difficulty: "Medium",
                prompt: "Read 'name,score' rows, compute the class average, and skip malformed rows cleanly while counting how many were skipped.",
                hint: "Wrap Integer.parseInt / std::stoi inside a per-row try/catch.",
                javaSolution: `int total = 0, count = 0, skipped = 0;
for (String line : lines) {
    try {
        String[] p = line.split(",");
        total += Integer.parseInt(p[1].trim());
        count++;
    } catch (Exception e) {
        skipped++;
    }
}`,
                cppSolution: `int total = 0, count = 0, skipped = 0;
for (const auto& line : lines) {
    auto comma = line.find(',');
    if (comma == std::string::npos) { ++skipped; continue; }
    try {
        total += std::stoi(line.substr(comma + 1));
        ++count;
    } catch (const std::exception&) {
        ++skipped;
    }
}`
            },
            {
                title: "7.2 NegativeAmount Domain Exception",
                difficulty: "Easy",
                prompt: "Create a custom exception including the invalid amount in its message and throw it for negative deposits.",
                hint: "Inherit from RuntimeException (Java) or std::runtime_error (C++).",
                javaSolution: `static class NegativeAmountException extends RuntimeException {
    NegativeAmountException(double amt) {
        super("Amount cannot be negative: " + amt);
    }
}`,
                cppSolution: `class NegativeAmountError : public std::runtime_error {
public:
    explicit NegativeAmountError(double amt)
        : std::runtime_error("Amount cannot be negative: " + std::to_string(amt)) {}
};`
            }
        ]
    },
    {
        id: "m8",
        number: 8,
        title: "Data Structures & Algorithms",
        subtitle: "Linked lists, BSTs, graph BFS/DFS, binary search, merge/quick sort, and dynamic programming",
        estimatedTime: "45 min",
        javaFile: "java/M08_DataStructuresAlgorithms.java",
        cppFile: "cpp/m08_data_structures_algorithms.cpp",
        summary: "This capstone module unites pointers/references, generics/templates, recursion, and complexity analysis across the classic data structures and algorithms tested in every CS course and technical interview.",
        learningObjectives: [
            "Implement Singly Linked Lists and Binary Search Trees (using leak-free unique_ptr in C++).",
            "Trace and code BFS (queue, shortest unweighted path) and DFS (stack/recursion).",
            "Implement overflow-safe Binary Search, Merge Sort, and Quick Sort.",
            "Solve overlapping-subproblem tasks using top-down memoization and bottom-up DP."
        ],
        sections: [
            {
                heading: "Pointer-based structures: Linked List & BST",
                explanation: "In Java, node links are garbage-collected references. In C++, wrapping child/next links in std::unique_ptr<Node> gives you clean recursive trees and linked lists with zero manual delete calls and zero memory leaks.",
                keyPoints: [
                    "BST inorder traversal (Left -> Root -> Right) always yields sorted ascending order.",
                    "Unbalanced BST worst-case height is O(n); balanced height is O(log n).",
                    "Linked list head deletion is a special case — update head directly."
                ],
                pitfall: "In a very deep C++ linked list (100,000+ nodes), recursive unique_ptr destruction can overflow the call stack — iteratively unlink nodes in a destructor if lists can grow huge."
            },
            {
                heading: "Graph traversals: BFS vs DFS",
                explanation: "Store sparse graphs as adjacency lists (Map<Integer, List<Integer>> or std::unordered_map<int, std::vector<int>>). Always maintain a visited set so cycles never loop infinitely.",
                keyPoints: [
                    "BFS uses a Queue (FIFO): explores layer by layer; finds shortest path in unweighted graphs.",
                    "DFS uses a Stack or recursion (LIFO): great for cycle detection, connected components, topological sort.",
                    "Both run in O(V + E) time and O(V) space."
                ],
                pitfall: "Mark nodes visited WHEN ENQUEUEING in BFS (not when dequeuing), otherwise duplicates flood the queue."
            },
            {
                heading: "Searching, sorting & dynamic programming",
                explanation: "Divide-and-conquer powers O(log n) Binary Search and O(n log n) sorting. Dynamic Programming transforms exponential recursion into polynomial time by caching answers to overlapping subproblems.",
                keyPoints: [
                    "Binary Search: always compute mid = lo + (hi - lo) / 2 to avoid signed overflow.",
                    "Merge Sort: guaranteed O(n log n), stable, O(n) extra memory.",
                    "Quick Sort: O(n log n) average, in-place, unstable, O(n^2) worst case on poor pivots.",
                    "DP requires overlapping subproblems + optimal substructure (memoization = top-down, tabulation = bottom-up)."
                ],
                pitfall: "Binary Search ONLY works on sorted monotonic data — verify the precondition before coding it."
            }
        ],
        complexityTable: [
            { ds: "Binary Search", access: "O(log n)", search: "O(log n)", insert: "O(1) space", note: "Requires sorted input" },
            { ds: "Merge Sort", access: "O(n log n) best", search: "O(n log n) worst", insert: "O(n) space", note: "Stable" },
            { ds: "Quick Sort", access: "O(n log n) avg", search: "O(n^2) worst", insert: "O(log n) stack", note: "In-place, unstable" },
            { ds: "Graph BFS / DFS", access: "O(V + E)", search: "O(V + E)", insert: "O(V) space", note: "BFS finds shortest unweighted" },
            { ds: "BST (balanced)", access: "O(log n)", search: "O(log n)", insert: "O(n) skewed", note: "Inorder = sorted" },
            { ds: "DP Fibonacci", access: "O(n)", search: "O(n)", insert: "O(n) / O(1) space", note: "Vs O(2^n) naive recursion" }
        ],
        codeCompare: {
            title: "Overflow-safe Binary Search & DP Coin Change",
            javaCode: `static int binarySearch(int[] arr, int target) {
    int lo = 0, hi = arr.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}

static int coinChangeMin(int[] coins, int amount) {
    int inf = amount + 1;
    int[] dp = new int[amount + 1];
    Arrays.fill(dp, inf);
    dp[0] = 0;
    for (int a = 1; a <= amount; a++)
        for (int c : coins)
            if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);
    return dp[amount] > amount ? -1 : dp[amount];
}`,
            cppCode: `int binarySearch(const std::vector<int>& arr, int target) {
    int lo = 0, hi = static_cast<int>(arr.size()) - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}

int coinChangeMin(const std::vector<int>& coins, int amount) {
    const int inf = amount + 1;
    std::vector<int> dp(amount + 1, inf);
    dp[0] = 0;
    for (int a = 1; a <= amount; ++a)
        for (int c : coins)
            if (c <= a) dp[a] = std::min(dp[a], dp[a - c] + 1);
    return dp[amount] > amount ? -1 : dp[amount];
}`,
            differences: [
                "Algorithms are identical in logic — notice how C++ passes const std::vector<int>& to avoid copies.",
                "In C++, BST/LinkedList nodes use std::unique_ptr<Node> so trees free themselves automatically.",
                "In C++, arr.size() is unsigned size_t — cast to int before subtracting 1 to avoid underflow on empty vectors."
            ]
        },
        exercises: [
            {
                title: "8.1 Balanced Parentheses Validator",
                difficulty: "Medium",
                prompt: "Return true if brackets ()[]{} are properly matched and nested. Sample: \"{[()]}\" -> true, \"{[(])}\" -> false",
                hint: "Push opening brackets onto a stack; pop and verify on every closing bracket.",
                javaSolution: `static boolean isBalanced(String s) {
    Deque<Character> st = new ArrayDeque<>();
    for (char c : s.toCharArray()) {
        if (c == '(' || c == '[' || c == '{') st.push(c);
        else {
            if (st.isEmpty()) return false;
            char top = st.pop();
            if ((c == ')' && top != '(') ||
                (c == ']' && top != '[') ||
                (c == '}' && top != '{')) return false;
        }
    }
    return st.isEmpty();
}`,
                cppSolution: `bool isBalanced(const std::string& s) {
    std::stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') st.push(c);
        else {
            if (st.empty()) return false;
            char top = st.top(); st.pop();
            if ((c == ')' && top != '(') ||
                (c == ']' && top != '[') ||
                (c == '}' && top != '{')) return false;
        }
    }
    return st.empty();
}`
            },
            {
                title: "8.2 Number of Islands (Grid DFS)",
                difficulty: "Hard",
                prompt: "Count connected components of '1's in a 2D grid (4-directional adjacency).",
                hint: "Whenever you encounter '1', increment count and flood-fill its neighbors to '0'.",
                javaSolution: `static void sink(char[][] g, int r, int c) {
    if (r < 0 || c < 0 || r >= g.length || c >= g[0].length || g[r][c] != '1') return;
    g[r][c] = '0';
    sink(g, r + 1, c); sink(g, r - 1, c);
    sink(g, r, c + 1); sink(g, r, c - 1);
}`,
                cppSolution: `void sink(std::vector<std::string>& g, int r, int c) {
    if (r < 0 || c < 0 || r >= (int)g.size() || c >= (int)g[0].size() || g[r][c] != '1') return;
    g[r][c] = '0';
    sink(g, r + 1, c); sink(g, r - 1, c);
    sink(g, r, c + 1); sink(g, r, c - 1);
}`
            }
        ]
    }
];
