window.CourseReviewerData = window.CourseReviewerData || {};

window.CourseReviewerData.quizzes = [
    // ================= MODULE 1: Fundamentals & Types (10) =================
    {
        id: "q-1-1", moduleId: "m1", language: "Java", difficulty: "Easy", kind: "output",
        question: "What does the following Java snippet print?",
        code: "String a = new String(\"CS101\");\nString b = new String(\"CS101\");\nSystem.out.println((a == b) + \", \" + a.equals(b));",
        options: ["true, true", "false, true", "true, false", "false, false"],
        correctIndex: 1,
        explanation: "new String(...) forces two distinct heap objects, so == (reference comparison) returns false, while .equals() (content comparison) returns true."
    },
    {
        id: "q-1-2", moduleId: "m1", language: "C++", difficulty: "Easy", kind: "output",
        question: "What is the result of evaluating 7 / 2 and static_cast<double>(7) / 2 in C++?",
        code: "std::cout << (7 / 2) << \" and \" << (static_cast<double>(7) / 2);",
        options: ["3.5 and 3.5", "3 and 3", "3 and 3.5", "Compile error"],
        correctIndex: 2,
        explanation: "Dividing two integers performs truncating integer division (3). Casting at least one operand to double triggers floating-point division (3.5)."
    },
    {
        id: "q-1-3", moduleId: "m1", language: "Both", difficulty: "Medium", kind: "concept",
        question: "Which primitive type has a DIFFERENT guaranteed size on Windows vs Linux in C++, whereas Java fixes it at 8 bytes?",
        options: ["char", "int", "long", "bool"],
        correctIndex: 2,
        explanation: "In C++, long is 4 bytes on 64-bit Windows (LLP64) and 8 bytes on 64-bit Linux/macOS (LP64). In Java, long is always exactly 8 bytes."
    },
    {
        id: "q-1-4", moduleId: "m1", language: "C++", difficulty: "Easy", kind: "concept",
        question: "Which keyword guarantees a C++ constant is usable as a compile-time constant expression?",
        options: ["final", "static", "constexpr", "volatile"],
        correctIndex: 2,
        explanation: "constexpr requires evaluation at compile time whenever possible (e.g., for array bounds or template arguments). Java uses final."
    },
    {
        id: "q-1-5", moduleId: "m1", language: "Java", difficulty: "Medium", kind: "concept",
        question: "What happens when `int x = Integer.MAX_VALUE; x = x + 1;` executes in Java?",
        options: ["Throws ArithmeticException", "Clamps to Integer.MAX_VALUE", "Wraps silently to Integer.MIN_VALUE", "Automatically promotes to long"],
        correctIndex: 2,
        explanation: "Standard + in Java wraps around silently in two's complement arithmetic. Use Math.addExact() if you want an exception on overflow."
    },
    {
        id: "q-1-6", moduleId: "m1", language: "Java", difficulty: "Easy", kind: "output",
        question: "What does this Java code print?",
        code: "String lang = \"java\";\nlang.toUpperCase();\nSystem.out.println(lang);",
        options: ["JAVA", "java", "Java", "NullPointerException"],
        correctIndex: 1,
        explanation: "Java Strings are immutable. lang.toUpperCase() returns a new String \"JAVA\", which is discarded because it is not assigned back to lang."
    },
    {
        id: "q-1-7", moduleId: "m1", language: "C++", difficulty: "Medium", kind: "output",
        question: "What does this C++20 snippet output?",
        code: "std::string s = \"CS\";\nstd::string t = s;\nt += \"20\";\nstd::cout << s << \":\" << t << \":\" << (s == \"CS\");",
        options: ["CS20:CS20:0", "CS:CS20:1", "CS:CS20:0", "Compile error"],
        correctIndex: 1,
        explanation: "std::string has value semantics: t is an independent copy of s. Mutating t with += does not change s, and == compares characters directly (1 = true)."
    },
    {
        id: "q-1-8", moduleId: "m1", language: "Java", difficulty: "Medium", kind: "bug",
        question: "Spot the bug in this Java temperature conversion:",
        code: "double celsius = 100.0;\ndouble fahrenheit = celsius * (9 / 5) + 32;",
        options: ["celsius cannot be double", "9 / 5 performs integer division and evaluates to 1 instead of 1.8", "Missing semicolon", "32 must be cast to String"],
        correctIndex: 1,
        explanation: "Because both 9 and 5 are int literals, (9 / 5) evaluates to 1, giving 132.0 instead of 212.0. Write (9.0 / 5.0) to force floating-point division."
    },
    {
        id: "q-1-9", moduleId: "m1", language: "C++", difficulty: "Hard", kind: "concept",
        question: "What does the C++ standard say about signed integer overflow (e.g., INT_MAX + 1)?",
        options: ["Always wraps silently like Java", "Always throws std::overflow_error", "Undefined Behavior (UB) — the compiler may assume it never happens", "Promotes automatically to long long"],
        correctIndex: 2,
        explanation: "Unlike Java (defined two's complement wrap), signed integer overflow in C++ is Undefined Behavior, letting optimizers break naive overflow checks."
    },
    {
        id: "q-1-10", moduleId: "m1", language: "Both", difficulty: "Easy", kind: "concept",
        question: "Why does Java generally produce slightly slower cold startup than C++?",
        options: ["Java cannot use if statements", "Java bytecode (.class) starts the JVM and JIT-compiles hot code at runtime", "Java forbids compiled files", "C++ skips parsing source code"],
        correctIndex: 1,
        explanation: "C++ compiles ahead-of-time to native machine code for the target CPU. Java launches the JVM to load/verify bytecode and JIT-compile hotspots."
    },

    // ================= MODULE 2: Control Flow, Functions & Recursion (10) =================
    {
        id: "q-2-1", moduleId: "m2", language: "Java", difficulty: "Easy", kind: "output",
        question: "What does this Java code print?",
        code: "static void swap(int a, int b) { int t = a; a = b; b = t; }\npublic static void main(String[] args) {\n    int x = 3, y = 9;\n    swap(x, y);\n    System.out.println(x + \" \" + y);\n}",
        options: ["9 3", "3 9", "3 3", "Compile error"],
        correctIndex: 1,
        explanation: "Java is strictly pass-by-value. swap() only exchanges its local copies of a and b, leaving x and y unchanged."
    },
    {
        id: "q-2-2", moduleId: "m2", language: "C++", difficulty: "Easy", kind: "concept",
        question: "Which C++ signature is best for a read-only function taking a large std::vector<int>?",
        options: ["void inspect(std::vector<int> v)", "void inspect(std::vector<int>& v)", "void inspect(const std::vector<int>& v)", "void inspect(std::vector<int>* v)"],
        correctIndex: 2,
        explanation: "Passing by const reference (const T&) avoids copying the entire vector while guaranteeing the function cannot modify it."
    },
    {
        id: "q-2-3", moduleId: "m2", language: "C++", difficulty: "Medium", kind: "concept",
        question: "Which statement about C++ references (T&) is TRUE?",
        options: ["A reference can be null", "A reference can be reseated to alias a different variable later", "A reference must be initialized when declared", "References require the * operator to read"],
        correctIndex: 2,
        explanation: "Unlike pointers, C++ references must be bound to a valid object upon initialization, cannot be null, and cannot be rebound."
    },
    {
        id: "q-2-4", moduleId: "m2", language: "Java", difficulty: "Easy", kind: "concept",
        question: "What is the key advantage of Java's arrow switch expression (`case 1 -> \"Mon\";`)?",
        options: ["Runs in O(log n) guaranteed", "Allows modifying variables in outer scope", "No accidental fall-through and can return a value", "Replaces all if/else statements"],
        correctIndex: 2,
        explanation: "Arrow switch cases do not fall through to the next case, so missing break bugs disappear, and the switch itself evaluates to an expression."
    },
    {
        id: "q-2-5", moduleId: "m2", language: "Both", difficulty: "Easy", kind: "concept",
        question: "What happens if a recursive function lacks a reachable base case?",
        options: ["Compiler optimizes it into an empty loop", "Stack overflow at runtime", "Returns 0 automatically", "Runs in O(n) time"],
        correctIndex: 1,
        explanation: "Every recursive call pushes a new stack frame. Without a reachable base case, the call stack fills up and triggers a StackOverflowError / segmentation fault."
    },
    {
        id: "q-2-6", moduleId: "m2", language: "C++", difficulty: "Medium", kind: "output",
        question: "What does this C++ code print?",
        code: "void bump(int a, int& b) { a += 5; b += 5; }\nint main() {\n    int x = 10, y = 10;\n    bump(x, y);\n    std::cout << x << \" \" << y;\n}",
        options: ["15 15", "10 15", "15 10", "10 10"],
        correctIndex: 1,
        explanation: "a is passed by value (copy modified only), while b is passed by reference (aliases y directly), so x stays 10 and y becomes 15."
    },
    {
        id: "q-2-7", moduleId: "m2", language: "C++", difficulty: "Medium", kind: "bug",
        question: "What bug is hiding in this C++ switch statement when day == 1?",
        code: "switch (day) {\n    case 1: std::cout << \"Mon\";\n    case 2: std::cout << \"Tue\"; break;\n    default: std::cout << \"?\";\n}",
        options: ["switch cannot take int", "Missing break after case 1 causes fall-through, printing \"MonTue\"", "default is illegal", "std::cout cannot be used in switch"],
        correctIndex: 1,
        explanation: "Classic C++ switch statements fall through to subsequent cases unless terminated with break (or return)."
    },
    {
        id: "q-2-8", moduleId: "m2", language: "Java", difficulty: "Medium", kind: "output",
        question: "What does this Java array-reference snippet print?",
        code: "static void mutate(int[] arr) {\n    arr[0] = 42;\n    arr = new int[]{ 9, 9 };\n}\npublic static void main(String[] args) {\n    int[] nums = { 1, 2 };\n    mutate(nums);\n    System.out.println(nums[0] + \" \" + nums[1]);\n}",
        options: ["9 9", "42 2", "1 2", "42 9"],
        correctIndex: 1,
        explanation: "The copied reference still points to the caller's array, so arr[0] = 42 persists. Reassigning arr to a new array only affects the local parameter."
    },
    {
        id: "q-2-9", moduleId: "m2", language: "C++", difficulty: "Medium", kind: "bug",
        question: "Why does this C++ function declaration fail to compile?",
        code: "int calculate(int a = 1, int b, int c = 3);",
        options: ["Default arguments cannot be integers", "Non-default parameter b cannot follow a parameter with a default argument", "C++ forbids more than 2 parameters", "Missing void keyword"],
        correctIndex: 1,
        explanation: "In C++, all default arguments must be trailing (at the right end of the parameter list) so positional calls remain unambiguous."
    },
    {
        id: "q-2-10", moduleId: "m2", language: "Both", difficulty: "Hard", kind: "concept",
        question: "Can two functions in the same scope be overloaded if they differ ONLY in their return type?",
        options: ["Yes, in both Java and C++", "Yes, in Java only", "Yes, in C++ only", "No, in neither Java nor C++"],
        correctIndex: 3,
        explanation: "Overload resolution relies solely on parameter count and parameter types — callers can ignore a return value, making return-type-only overloading ambiguous."
    },

    // ================= MODULE 3: Arrays, Strings, Pointers & Memory (10) =================
    {
        id: "q-3-1", moduleId: "m3", language: "Java", difficulty: "Medium", kind: "concept",
        question: "What is the time complexity of building a length-n string by doing `s += \"a\"` inside a loop vs using StringBuilder?",
        options: ["Both are O(n)", "String += is O(n^2); StringBuilder is O(n)", "String += is O(n log n); StringBuilder is O(n)", "Both are O(n^2)"],
        correctIndex: 1,
        explanation: "Because Java Strings are immutable, each += allocates and copies the entire growing string (1+2+...+n = O(n^2)). StringBuilder appends in amortized O(1)."
    },
    {
        id: "q-3-2", moduleId: "m3", language: "C++", difficulty: "Easy", kind: "concept",
        question: "What happens when a std::unique_ptr<Student> goes out of scope?",
        options: ["Nothing — you must still call delete", "The Student object is automatically destroyed and freed", "It is queued for a background garbage collector", "A compile error occurs"],
        correctIndex: 1,
        explanation: "std::unique_ptr follows RAII: its destructor runs deterministically at the closing brace '}' and frees the owned object automatically."
    },
    {
        id: "q-3-3", moduleId: "m3", language: "C++", difficulty: "Medium", kind: "concept",
        question: "Which operation is ALLOWED on std::unique_ptr<int>?",
        options: ["Copying it to another unique_ptr", "Moving ownership with std::move()", "Releasing it via free()", "Having two unique_ptrs own the same pointer safely"],
        correctIndex: 1,
        explanation: "std::unique_ptr enforces single ownership, so copying is deleted at compile time. Ownership is transferred explicitly with std::move()."
    },
    {
        id: "q-3-4", moduleId: "m3", language: "C++", difficulty: "Medium", kind: "bug",
        question: "Why is returning a pointer or reference to a local stack variable inside a C++ function dangerous?",
        code: "int* makeNumber() {\n    int x = 42;\n    return &x;\n}",
        options: ["It causes a compile-time syntax error", "It creates a memory leak", "x is destroyed when the function returns, causing a dangling pointer (UB)", "It prevents inlining"],
        correctIndex: 2,
        explanation: "Local stack variables are popped when the function exits. Returning their address leaves the caller referencing invalid memory (undefined behavior)."
    },
    {
        id: "q-3-5", moduleId: "m3", language: "Java", difficulty: "Medium", kind: "concept",
        question: "When you copy an array of objects using Arrays.copyOf(group, group.length), what kind of copy is performed?",
        options: ["Deep copy of every nested object", "Shallow copy (new array referencing the same objects)", "Compile-time copy", "Immutable copy"],
        correctIndex: 1,
        explanation: "Arrays.copyOf creates a new array container, but each element still points to the same underlying object instance on the heap."
    },
    {
        id: "q-3-6", moduleId: "m3", language: "C++", difficulty: "Medium", kind: "output",
        question: "What does this C++ shared_ptr snippet print?",
        code: "auto s1 = std::make_shared<int>(99);\n{\n    auto s2 = s1;\n    std::cout << s1.use_count() << \" \";\n}\nstd::cout << s1.use_count();",
        options: ["1 1", "2 1", "2 2", "1 0"],
        correctIndex: 1,
        explanation: "Inside the inner block both s1 and s2 own the resource (use_count == 2). When s2 leaves scope, the count drops back to 1."
    },
    {
        id: "q-3-7", moduleId: "m3", language: "C++", difficulty: "Hard", kind: "bug",
        question: "Spot the memory bug in this legacy C++ snippet:",
        code: "int* arr = new int[100];\n// ... use arr ...\ndelete arr;",
        options: ["new int[100] should be new int(100)", "Arrays allocated with new[] must be freed with delete[] arr (or better, use std::vector<int>)", "Pointers cannot store arrays", "delete arr causes a syntax error"],
        correctIndex: 1,
        explanation: "Mismatched new[] and delete is Undefined Behavior. Modern C++ replaces raw dynamic arrays with std::vector<int>."
    },
    {
        id: "q-3-8", moduleId: "m3", language: "C++", difficulty: "Easy", kind: "output",
        question: "What does this pointer arithmetic code print?",
        code: "int a[4] = { 10, 20, 30, 40 };\nint* p = a;\nstd::cout << *(p + 2);",
        options: ["12", "20", "30", "Memory address"],
        correctIndex: 2,
        explanation: "Adding 2 to an int* advances by 2 * sizeof(int) bytes, landing on a[2] which is 30."
    },
    {
        id: "q-3-9", moduleId: "m3", language: "Both", difficulty: "Easy", kind: "concept",
        question: "What happens if you access index 5 of a length-3 array using Java arr[5] vs C++ std::array arr.at(5) vs raw C++ array raw[5]?",
        options: ["All three crash with the same exception", "Java throws ArrayIndexOutOfBoundsException; .at() throws std::out_of_range; raw[] is Undefined Behavior", "All three return 0", "Java ignores it; C++ throws"],
        correctIndex: 1,
        explanation: "Both Java arrays and C++ .at() perform runtime bounds checking. Raw C++ indexing [] skips checks for performance, causing UB on invalid indices."
    },
    {
        id: "q-3-10", moduleId: "m3", language: "Java", difficulty: "Medium", kind: "concept",
        question: "When does an object on the Java heap become eligible for Garbage Collection?",
        options: ["Immediately at the end of the line where it was printed", "As soon as no live reference chain can reach it", "When System.gc() is called (guaranteed immediate deletion)", "Only when the JVM exits"],
        correctIndex: 1,
        explanation: "Java GC uses reachability analysis. Setting the last reference to null (or exiting its scope) makes the object eligible, though exact collection timing is decided by the JVM."
    },

    // ================= MODULE 4: OOP: Classes, Encapsulation & RAII (10) =================
    {
        id: "q-4-1", moduleId: "m4", language: "C++", difficulty: "Easy", kind: "concept",
        question: "Why does class BankAccount declare `double getBalance() const;`?",
        options: ["Makes the return value immutable forever", "Allows calling getBalance() on const BankAccount references and promises not to mutate state", "Prevents subclasses from overriding it", "Makes it a static method"],
        correctIndex: 1,
        explanation: "A trailing const qualifier marks the implicit 'this' pointer as const, guaranteeing the method won't mutate member variables."
    },
    {
        id: "q-4-2", moduleId: "m4", language: "C++", difficulty: "Medium", kind: "concept",
        question: "In modern C++, what does the 'Rule of Zero' recommend?",
        options: ["Never write any constructors", "Never use more than zero pointers", "Use RAII wrappers (std::string, std::vector, smart pointers) so you don't need custom destructors/copy/move ops", "Avoid classes completely"],
        correctIndex: 2,
        explanation: "Delegating resource ownership to standard library RAII types lets the compiler generate correct, leak-free special member functions automatically."
    },
    {
        id: "q-4-3", moduleId: "m4", language: "Java", difficulty: "Easy", kind: "concept",
        question: "Inside a Java class, where must a constructor chaining call `this(...)` appear?",
        options: ["Anywhere inside the constructor", "As the very first statement", "As the very last statement", "Only inside static constructors"],
        correctIndex: 1,
        explanation: "Java requires this(...) or super(...) to be the very first statement of a constructor."
    },
    {
        id: "q-4-4", moduleId: "m4", language: "Both", difficulty: "Easy", kind: "concept",
        question: "How many copies of a static field exist if you instantiate 50 objects of a class?",
        options: ["50 copies", "1 shared copy belonging to the class", "0 copies until read", "2 copies (stack and heap)"],
        correctIndex: 1,
        explanation: "Static fields belong to the class itself, not individual instances, so all 50 objects share the same single variable."
    },
    {
        id: "q-4-5", moduleId: "m4", language: "C++", difficulty: "Medium", kind: "concept",
        question: "Which feature is REQUIRED in C++ when initializing a const data member or a reference member?",
        options: ["static_cast inside the constructor body", "A constructor member initializer list", "A destructor", "Making the field public"],
        correctIndex: 1,
        explanation: "const fields and reference fields cannot be assigned to after construction — they must be initialized in the member initializer list `: member(value)`."
    },
    {
        id: "q-4-6", moduleId: "m4", language: "C++", difficulty: "Hard", kind: "bug",
        question: "What critical line is missing from this custom copy assignment operator (Rule of Five)?",
        code: "Buffer& operator=(const Buffer& other) {\n    delete[] data_;\n    data_ = new int[other.size_];\n    size_ = other.size_;\n    std::copy_n(other.data_, size_, data_);\n    return *this;\n}",
        options: ["Missing const on return type", "Missing self-assignment check `if (this == &other) return *this;` — b = b deletes its own buffer before copying!", "Should return void", "new int[] cannot accept size_"],
        correctIndex: 1,
        explanation: "Without checking this == &other, self-assignment (b = b) frees data_ first and then reads dangling garbage (or crashes). Strong exception safety also allocates new memory before deleting the old buffer."
    },
    {
        id: "q-4-7", moduleId: "m4", language: "C++", difficulty: "Medium", kind: "output",
        question: "In what order are local stack object destructors called when leaving a block?",
        code: "{\n    Tracer a(\"A\");\n    Tracer b(\"B\");\n} // scope ends",
        options: ["~A then ~B (FIFO)", "~B then ~A (reverse construction order / LIFO)", "Random order", "Only ~B runs"],
        correctIndex: 1,
        explanation: "C++ always destroys automatic (stack) objects in the exact reverse order of their construction so later objects can safely depend on earlier ones."
    },
    {
        id: "q-4-8", moduleId: "m4", language: "Java", difficulty: "Medium", kind: "bug",
        question: "Why won't this Java static method compile?",
        code: "class Student {\n    private String name;\n    public static void printName() {\n        System.out.println(name);\n    }\n}",
        options: ["static methods cannot call System.out.println", "Cannot reference non-static field 'name' from a static context (no 'this' instance exists)", "name must be int", "printName must return String"],
        correctIndex: 1,
        explanation: "Static methods belong to the class and have no implicit 'this' reference, so they cannot directly access instance fields."
    },
    {
        id: "q-4-9", moduleId: "m4", language: "C++", difficulty: "Medium", kind: "concept",
        question: "Why should a C++ move constructor be marked `noexcept`?",
        options: ["Makes it run on the GPU", "Lets STL containers like std::vector move elements instead of copying during reallocation", "Required by C++ syntax or it won't compile", "Prevents the destructor from running"],
        correctIndex: 1,
        explanation: "To maintain the strong exception guarantee, std::vector::push_back only uses your move constructor during growth if it is declared noexcept."
    },
    {
        id: "q-4-10", moduleId: "m4", language: "Both", difficulty: "Easy", kind: "concept",
        question: "What is the primary purpose of encapsulation (private fields + validated setters)?",
        options: ["To make code run faster", "To protect class invariants so invalid state (like negative balance) cannot be injected directly", "To hide code from the compiler", "To avoid writing constructors"],
        correctIndex: 1,
        explanation: "Encapsulation lets a class guarantee its rules hold at all times and change its internal representation without breaking callers."
    },

    // ================= MODULE 5: OOP: Inheritance & Polymorphism (10) =================
    {
        id: "q-5-1", moduleId: "m5", language: "C++", difficulty: "Medium", kind: "concept",
        question: "What happens if you declare `std::vector<Shape> shapes;` and push a Circle (subclass of Shape) into it?",
        options: ["Dynamic dispatch works normally", "Compile error only if Circle has no methods", "Object slicing strips off Circle's derived members and virtual behavior", "Automatic boxing occurs"],
        correctIndex: 2,
        explanation: "Storing derived objects by value in a base-type container causes object slicing. Use std::vector<std::unique_ptr<Shape>> instead."
    },
    {
        id: "q-5-2", moduleId: "m5", language: "C++", difficulty: "Medium", kind: "concept",
        question: "Why should a C++ base class with virtual methods have `virtual ~Base() = default;`?",
        options: ["So the class becomes abstract", "To ensure deleting a derived object via a Base* runs the derived destructor first", "To speed up stack allocation", "To enable Java-style garbage collection"],
        correctIndex: 1,
        explanation: "Deleting a derived object through a base pointer without a virtual destructor causes undefined behavior and leaks derived resources."
    },
    {
        id: "q-5-3", moduleId: "m5", language: "Java", difficulty: "Easy", kind: "concept",
        question: "Which statement is TRUE about Java inheritance?",
        options: ["A class can extend multiple classes", "A class can extend one class and implement multiple interfaces", "Interfaces cannot contain method signatures", "Abstract classes can be instantiated with new"],
        correctIndex: 1,
        explanation: "Java avoids the diamond problem by restricting classes to single class inheritance while allowing multiple interface implementation."
    },
    {
        id: "q-5-4", moduleId: "m5", language: "C++", difficulty: "Easy", kind: "concept",
        question: "How do you declare a pure virtual method (making the C++ class abstract)?",
        options: ["abstract double area();", "virtual double area() const = 0;", "pure double area();", "interface double area();"],
        correctIndex: 1,
        explanation: "Appending `= 0` to a virtual function declaration makes it pure virtual, turning the enclosing class into an abstract base class."
    },
    {
        id: "q-5-5", moduleId: "m5", language: "Both", difficulty: "Easy", kind: "concept",
        question: "What is the default method dispatch behavior in Java vs C++?",
        options: ["Both default to static dispatch", "Both default to dynamic dispatch", "Java defaults to dynamic (virtual); C++ defaults to static (non-virtual)", "C++ defaults to dynamic; Java defaults to static"],
        correctIndex: 2,
        explanation: "Java instance methods are virtual by default. C++ uses static binding unless the base method is explicitly marked virtual."
    },
    {
        id: "q-5-6", moduleId: "m5", language: "C++", difficulty: "Hard", kind: "output",
        question: "Notice speak() is NOT virtual in Animal! What does this C++ code print?",
        code: "struct Animal { void speak() const { std::cout << \"...\"; } };\nstruct Dog : Animal { void speak() const { std::cout << \"Woof\"; } };\nvoid greet(const Animal& a) { a.speak(); }\nint main() { Dog d; greet(d); }",
        options: ["Woof", "...", "Compile error", "Nothing"],
        correctIndex: 1,
        explanation: "Because Animal::speak() is non-virtual, C++ uses static dispatch based on the parameter type (const Animal&), printing \"...\" instead of \"Woof\"."
    },
    {
        id: "q-5-7", moduleId: "m5", language: "C++", difficulty: "Medium", kind: "bug",
        question: "Why does adding `override` immediately catch a bug in this derived class?",
        code: "struct Shape { virtual double area() const = 0; };\nstruct Square : Shape {\n    double s = 4;\n    double area() override { return s * s; }\n};",
        options: ["Square must be final", "Missing trailing const means Square::area() doesn't match Shape::area() const", "return s * s must be int", "virtual is missing in Square"],
        correctIndex: 1,
        explanation: "Without override, forgetting const would silently leave Square abstract (or create a separate overload on non-pure methods). override turns the mismatch into a clear compile error."
    },
    {
        id: "q-5-8", moduleId: "m5", language: "Java", difficulty: "Easy", kind: "output",
        question: "What does this Java polymorphism snippet print?",
        code: "class Base { String tag() { return \"Base\"; } }\nclass Sub extends Base { @Override String tag() { return \"Sub\"; } }\nBase ref = new Sub();\nSystem.out.println(ref.tag());",
        options: ["Base", "Sub", "BaseSub", "Compile error"],
        correctIndex: 1,
        explanation: "Java dispatches instance methods dynamically based on the actual object on the heap (Sub), not the reference variable type (Base)."
    },
    {
        id: "q-5-9", moduleId: "m5", language: "Java", difficulty: "Medium", kind: "concept",
        question: "In modern Java (16+), what does `if (shape instanceof Circle c)` allow you to do safely?",
        options: ["Force-cast any object even if it's a Rectangle", "Test the runtime type AND bind a typed variable c in one step without an explicit cast", "Create a new Circle instance", "Override Circle's constructor"],
        correctIndex: 1,
        explanation: "Pattern matching for instanceof eliminates redundant boilerplate casts and guarantees c is only in scope when the type check succeeded."
    },
    {
        id: "q-5-10", moduleId: "m5", language: "Both", difficulty: "Medium", kind: "concept",
        question: "Which OOP design principle is generally preferred to avoid fragile, deeply nested inheritance trees?",
        options: ["Global mutable variables", "Composition over inheritance ('has-a' instead of deep 'is-a')", "Multiple inheritance everywhere", "Raw pointers in base classes"],
        correctIndex: 1,
        explanation: "Composing objects from smaller focused components keeps coupling low and behavior easy to swap at runtime in both Java and C++."
    },

    // ================= MODULE 6: Generics / Templates & Collections / STL (10) =================
    {
        id: "q-6-1", moduleId: "m6", language: "Java", difficulty: "Medium", kind: "concept",
        question: "Why is ArrayList<int> a compile error in Java, while std::vector<int> works in C++?",
        options: ["Java does not support integers in arrays", "Java generics use type erasure over Object references, requiring boxed Integer", "C++ vectors store everything as strings", "Java forbids generic classes"],
        correctIndex: 1,
        explanation: "Java generics erase to reference types (Object), so primitives must use wrapper classes like Integer. C++ templates generate type-specific machine code directly for int."
    },
    {
        id: "q-6-2", moduleId: "m6", language: "Both", difficulty: "Medium", kind: "output",
        question: "If you insert 10, 3, and 25 into a default priority queue, what is popped FIRST in Java vs C++?",
        options: ["Java: 3, C++: 3", "Java: 25, C++: 25", "Java: 3 (min-heap), C++: 25 (max-heap)", "Java: 25 (max-heap), C++: 3 (min-heap)"],
        correctIndex: 2,
        explanation: "Java's PriorityQueue is a min-heap by default. C++'s std::priority_queue is a max-heap by default (pass std::greater<int> for a min-heap)."
    },
    {
        id: "q-6-3", moduleId: "m6", language: "C++", difficulty: "Medium", kind: "bug",
        question: "What happens in C++ if you run `if (myMap[\"missing\"] > 0)` on an std::unordered_map<std::string, int>?",
        code: "std::unordered_map<std::string, int> scores;\nif (scores[\"ghost\"] > 0) { /* ... */ }\nstd::cout << scores.size();",
        options: ["Throws NoSuchElementException", "Returns false and prints 0", "Inserts key \"ghost\" with value 0 and prints 1", "Compile error"],
        correctIndex: 2,
        explanation: "operator[] on std::map/unordered_map default-constructs and inserts missing keys. Use find() or contains() to check safely without mutating the map."
    },
    {
        id: "q-6-4", moduleId: "m6", language: "Java", difficulty: "Easy", kind: "concept",
        question: "Which Java collection provides O(1) average-time lookup by key with no ordering guarantee?",
        options: ["TreeMap", "ArrayList", "HashMap", "PriorityQueue"],
        correctIndex: 2,
        explanation: "HashMap uses hashing for O(1) average lookup/insert. TreeMap uses a Red-Black tree for sorted keys in O(log n)."
    },
    {
        id: "q-6-5", moduleId: "m6", language: "C++", difficulty: "Easy", kind: "concept",
        question: "Which STL header contains std::sort, std::find_if, and std::reverse?",
        options: ["<vector>", "<utility>", "<algorithm>", "<numeric>"],
        correctIndex: 2,
        explanation: "<algorithm> provides sorting/searching/mutating algorithms. <numeric> holds std::accumulate, std::iota, and std::gcd."
    },
    {
        id: "q-6-6", moduleId: "m6", language: "Java", difficulty: "Medium", kind: "output",
        question: "What does this Java Stream pipeline evaluate to?",
        code: "int res = List.of(1, 2, 3, 4, 5).stream()\n    .filter(n -> n % 2 == 1)\n    .map(n -> n * 2)\n    .reduce(0, Integer::sum);",
        options: ["12", "18", "30", "15"],
        correctIndex: 1,
        explanation: "Odd numbers are 1, 3, 5 -> doubled gives 2, 6, 10 -> summed gives 18."
    },
    {
        id: "q-6-7", moduleId: "m6", language: "Java", difficulty: "Hard", kind: "bug",
        question: "What happens if you run this Java code twice on the same Stream?",
        code: "var s = List.of(1, 2, 3).stream();\nlong c = s.count();\nint sum = s.mapToInt(Integer::intValue).sum();",
        options: ["c=3, sum=6", "Throws IllegalStateException because a Stream can only be consumed once", "c=0, sum=0", "Compile error"],
        correctIndex: 1,
        explanation: "Java Streams are single-use pipelines. After a terminal operation (count), calling another operation throws IllegalStateException."
    },
    {
        id: "q-6-8", moduleId: "m6", language: "C++", difficulty: "Medium", kind: "concept",
        question: "Which C++ STL container keeps its keys sorted automatically in O(log n) lookup time?",
        options: ["std::unordered_map", "std::vector", "std::map", "std::deque"],
        correctIndex: 2,
        explanation: "std::map (and std::set) are typically Red-Black trees with guaranteed O(log n) operations and sorted iteration order."
    },
    {
        id: "q-6-9", moduleId: "m6", language: "C++", difficulty: "Hard", kind: "bug",
        question: "What subtle bug happens when erasing inside a std::vector loop like this?",
        code: "for (std::size_t i = 0; i < v.size(); ++i) {\n    if (v[i] < 0) v.erase(v.begin() + i);\n}",
        options: ["vector::erase does not exist", "After erasing at i, elements shift left and ++i skips checking the next element", "v.size() is frozen at loop start", "Compile error"],
        correctIndex: 1,
        explanation: "Use std::erase_if(v, [](int x){ return x < 0; }) in C++20 — clean, O(n), and bug-free!"
    },
    {
        id: "q-6-10", moduleId: "m6", language: "Both", difficulty: "Easy", kind: "concept",
        question: "What is the Java equivalent of C++'s std::deque for fast O(1) push/pop at both ends (stacks and queues)?",
        options: ["HashSet", "ArrayDeque", "TreeMap", "StringBuilder"],
        correctIndex: 1,
        explanation: "ArrayDeque is faster than the legacy Stack class and LinkedList for both LIFO stacks and FIFO queues in Java."
    },

    // ================= MODULE 7: Exceptions & File I/O (10) =================
    {
        id: "q-7-1", moduleId: "m7", language: "Java", difficulty: "Easy", kind: "concept",
        question: "What must a Java method do if it calls code that throws a checked exception (like IOException)?",
        options: ["Ignore it completely", "Either catch it in a try/catch block or declare throws IOException", "Wrap the class in final", "Mark the method static"],
        correctIndex: 1,
        explanation: "Checked exceptions are enforced by the Java compiler: handle them with try/catch or propagate them via throws."
    },
    {
        id: "q-7-2", moduleId: "m7", language: "C++", difficulty: "Easy", kind: "concept",
        question: "What is the recommended way to catch a standard or custom exception in C++?",
        options: ["catch (std::runtime_error e)", "catch (const std::runtime_error& e)", "catch (std::runtime_error* e)", "catch (void* e)"],
        correctIndex: 1,
        explanation: "Catching by const reference prevents object slicing and avoids copying the exception object."
    },
    {
        id: "q-7-3", moduleId: "m7", language: "Java", difficulty: "Easy", kind: "concept",
        question: "Which construct guarantees an AutoCloseable file stream is closed even when an exception occurs?",
        options: ["if-else", "try-with-resources: try (var r = ...) { }", "synchronized block", "switch expression"],
        correctIndex: 1,
        explanation: "try-with-resources automatically calls close() in reverse declaration order on every exit path."
    },
    {
        id: "q-7-4", moduleId: "m7", language: "C++", difficulty: "Medium", kind: "concept",
        question: "How does an std::ifstream get closed if an exception is thrown halfway through reading a file?",
        options: ["It stays leaked forever", "A finally block closes it", "Its destructor runs automatically during stack unwinding (RAII)", "The JVM closes it"],
        correctIndex: 2,
        explanation: "Standard file streams obey RAII: leaving the scope (normally or via exception) invokes ~ifstream(), closing the OS file handle."
    },
    {
        id: "q-7-5", moduleId: "m7", language: "C++", difficulty: "Medium", kind: "bug",
        question: "What is the common bug when mixing std::cin >> age; followed by std::getline(std::cin, fullName);?",
        code: "int age;\nstd::string fullName;\nstd::cin >> age;\nstd::getline(std::cin, fullName);",
        options: ["getline converts strings to lowercase", "getline immediately reads the leftover newline '\\n' and yields an empty string", "cin >> refuses to compile before getline", "getline deletes age"],
        correctIndex: 1,
        explanation: "Call std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\\n'); before std::getline to discard the trailing newline."
    },
    {
        id: "q-7-6", moduleId: "m7", language: "Java", difficulty: "Medium", kind: "output",
        question: "What does this Java try/catch/finally block print?",
        code: "try {\n    System.out.print(\"A \");\n    throw new RuntimeException();\n} catch (RuntimeException e) {\n    System.out.print(\"B \");\n} finally {\n    System.out.print(\"C\");\n}",
        options: ["A C", "A B", "A B C", "B C"],
        correctIndex: 2,
        explanation: "try prints A and throws -> catch runs and prints B -> finally ALWAYS executes and prints C."
    },
    {
        id: "q-7-7", moduleId: "m7", language: "C++", difficulty: "Medium", kind: "bug",
        question: "Why should you check `if (!in)` after opening `std::ifstream in(\"data.csv\");`?",
        options: ["To sort the file alphabetically", "Because std::ifstream does NOT throw an exception by default if the file is missing or unreadable", "To prevent syntax errors", "To flush the screen"],
        correctIndex: 1,
        explanation: "By default, C++ file streams set failbit silently on open errors rather than throwing — always check if (!in) before reading."
    },
    {
        id: "q-7-8", moduleId: "m7", language: "C++", difficulty: "Hard", kind: "concept",
        question: "What happens in C++ if a destructor throws an exception while the stack is already unwinding from another exception?",
        options: ["Both exceptions merge cleanly", "The second exception is silently ignored", "std::terminate() is called immediately, crashing the program", "C++ pauses and asks the user"],
        correctIndex: 2,
        explanation: "Two active exceptions cannot propagate simultaneously during unwinding, so C++ calls std::terminate(). Never let destructors throw."
    },
    {
        id: "q-7-9", moduleId: "m7", language: "Both", difficulty: "Easy", kind: "concept",
        question: "How are Java packages different from C++ namespaces?",
        options: ["Java packages map directly to folder paths; C++ namespaces have no folder requirement", "C++ namespaces require JAR files", "Java packages cannot contain classes", "They are identical in every detail"],
        correctIndex: 0,
        explanation: "Java enforces directory structure matching package declarations (e.g., com.app -> com/app). C++ namespaces purely organize identifier scopes."
    },
    {
        id: "q-7-10", moduleId: "m7", language: "C++", difficulty: "Easy", kind: "bug",
        question: "Why is writing `using namespace std;` inside a C++ header (.h / .hpp) file bad practice?",
        options: ["Makes programs 10x slower at runtime", "Pollutes the global namespace of every file that includes the header, risking silent name collisions", "Disables optimization flags", "Breaks std::string"],
        correctIndex: 1,
        explanation: "Headers are pasted into every includer; pulling all of std into scope can collide with common names like count, size, min, max, or distance."
    },

    // ================= MODULE 8: Data Structures & Algorithms (10) =================
    {
        id: "q-8-1", moduleId: "m8", language: "DSA", difficulty: "Easy", kind: "concept",
        question: "Which algorithm guarantees finding the shortest path (fewest edges) in an unweighted graph?",
        options: ["DFS (Depth-First Search)", "BFS (Breadth-First Search)", "Quick Sort", "Inorder Traversal"],
        correctIndex: 1,
        explanation: "BFS explores vertices strictly in order of edge distance from the start node using a FIFO queue."
    },
    {
        id: "q-8-2", moduleId: "m8", language: "DSA", difficulty: "Medium", kind: "concept",
        question: "What is the worst-case time complexity of Merge Sort vs Quick Sort (with naive last-element pivot)?",
        options: ["Both O(n log n)", "Merge Sort: O(n log n), Quick Sort: O(n^2)", "Merge Sort: O(n^2), Quick Sort: O(n log n)", "Both O(n^2)"],
        correctIndex: 1,
        explanation: "Merge Sort always splits evenly into halves (guaranteed O(n log n)). Naive Quick Sort degrades to O(n^2) on already-sorted inputs."
    },
    {
        id: "q-8-3", moduleId: "m8", language: "DSA", difficulty: "Easy", kind: "concept",
        question: "Why does Binary Search compute `int mid = lo + (hi - lo) / 2;` instead of `(lo + hi) / 2`?",
        options: ["It runs faster on CPUs", "It prevents signed integer overflow when lo and hi are large", "It rounds up instead of down", "It works on unsorted arrays"],
        correctIndex: 1,
        explanation: "If lo + hi exceeds Integer.MAX_VALUE / INT_MAX, it overflows to a negative index. Subtracting first avoids overflow completely."
    },
    {
        id: "q-8-4", moduleId: "m8", language: "DSA", difficulty: "Easy", kind: "concept",
        question: "What traversal of a Binary Search Tree yields all values in ascending sorted order?",
        options: ["Preorder (Root, Left, Right)", "Inorder (Left, Root, Right)", "Postorder (Left, Right, Root)", "Level-order (BFS)"],
        correctIndex: 1,
        explanation: "Because every left subtree holds smaller keys and every right subtree holds larger keys, Left -> Root -> Right outputs sorted order."
    },
    {
        id: "q-8-5", moduleId: "m8", language: "DSA", difficulty: "Easy", kind: "concept",
        question: "What is the time complexity of naive recursive Fibonacci vs DP (memoized or tabulated)?",
        options: ["O(n) vs O(log n)", "O(2^n) vs O(n)", "O(n^2) vs O(n)", "O(n log n) vs O(1)"],
        correctIndex: 1,
        explanation: "Naive Fibonacci recomputes overlapping subproblems exponentially (O(2^n)). Caching each state reduces it to linear O(n) time."
    },
    {
        id: "q-8-6", moduleId: "m8", language: "DSA", difficulty: "Medium", kind: "bug",
        question: "Spot the subtle performance/correctness bug in this BFS loop:",
        code: "q.offer(start);\nwhile (!q.isEmpty()) {\n    int u = q.poll();\n    visited.add(u); // <-- marked here instead of on enqueue!\n    for (int v : graph.get(u))\n        if (!visited.contains(v)) q.offer(v);\n}",
        options: ["Should use a Stack instead of Queue", "Marking visited on dequeue lets the same neighbor get enqueued multiple times", "visited must be a List", "Missing recursion"],
        correctIndex: 1,
        explanation: "Always mark nodes visited at the moment you enqueue them; otherwise dense graphs push duplicate copies of the same node into the queue."
    },
    {
        id: "q-8-7", moduleId: "m8", language: "DSA", difficulty: "Medium", kind: "output",
        question: "For Coin Change with coins {1, 3, 4} and target amount = 6, what does optimal DP return vs a naive greedy algorithm?",
        options: ["DP: 2 coins (3+3), Greedy: 3 coins (4+1+1)", "DP: 3 coins, Greedy: 2 coins", "Both return 2 coins", "Both return 3 coins"],
        correctIndex: 0,
        explanation: "Greedy picks the largest coin 4 first (4+1+1 = 3 coins), missing the optimal solution 3+3 = 2 coins that DP finds."
    },
    {
        id: "q-8-8", moduleId: "m8", language: "C++", difficulty: "Hard", kind: "bug",
        question: "What happens if `arr` is EMPTY when running this C++ Binary Search?",
        code: "int lo = 0;\nauto hi = arr.size() - 1; // arr.size() is unsigned size_t!\nwhile (lo <= hi) { /* ... */ }",
        options: ["Loop exits cleanly immediately", "arr.size() - 1 underflows unsigned size_t to a huge positive number (~18 quintillion)!", "Returns -1 safely", "Compile error"],
        correctIndex: 1,
        explanation: "Unsigned underflow turns 0u - 1 into SIZE_MAX. Cast to signed int (`static_cast<int>(arr.size()) - 1`) or use a half-open range `[lo, hi)`."
    },
    {
        id: "q-8-9", moduleId: "m8", language: "DSA", difficulty: "Medium", kind: "concept",
        question: "What is the time complexity of searching a completely skewed (linked-list-shaped) Binary Search Tree with n nodes?",
        options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
        correctIndex: 2,
        explanation: "Inserting already-sorted keys into an unbalanced BST creates a chain of height n, degrading search from O(log n) to O(n)."
    },
    {
        id: "q-8-10", moduleId: "m8", language: "DSA", difficulty: "Medium", kind: "concept",
        question: "Which sorting algorithm is STABLE (preserves relative order of equal keys) AND guarantees O(n log n) worst-case time?",
        options: ["Quick Sort", "Selection Sort", "Merge Sort", "Bubble Sort"],
        correctIndex: 2,
        explanation: "Merge Sort is both stable and strictly O(n log n) in best, average, and worst cases (at the cost of O(n) extra space)."
    }
];

// ================= 24 FILL-IN-THE-BLANK SYNTAX DRILLS (3 per module) =================
window.CourseReviewerData.codeDrills = [
    // M1
    {
        id: "d-1-1", moduleId: "m1", language: "Java", title: "Compare String text safely",
        prompt: "Fill in the method call that compares text content (not object reference).",
        codeBefore: "if (input.",
        codeAfter: "(expected)) { System.out.println(\"Match!\"); }",
        answers: ["equals"],
        hint: "Starts with e — do not use == for Java String content.",
        explanation: "Java String.equals() compares the actual characters inside both String objects."
    },
    {
        id: "d-1-2", moduleId: "m1", language: "C++", title: "Safe floating-point cast in C++",
        prompt: "Cast integer a to double using modern C++ casting syntax so division yields 3.5.",
        codeBefore: "double exact = ",
        codeAfter: "(a) / b;",
        answers: ["static_cast<double>"],
        hint: "Use C++'s compile-time checked cast keyword with <double>.",
        explanation: "static_cast<double>(a) is explicit, compiler-checked, and preferred over C-style (double)a in C++."
    },
    {
        id: "d-1-3", moduleId: "m1", language: "C++", title: "Compile-time constant",
        prompt: "Declare TAX_RATE so the compiler guarantees it is evaluated at compile time.",
        codeBefore: "",
        codeAfter: " double TAX_RATE = 0.12;",
        answers: ["constexpr"],
        hint: "Stronger than const — starts with const...",
        explanation: "constexpr requires a compile-time constant expression usable in array sizes and templates."
    },

    // M2
    {
        id: "d-2-1", moduleId: "m2", language: "C++", title: "Pass-by-reference parameter",
        prompt: "Complete the parameter type so swapInts mutates the caller's variables directly.",
        codeBefore: "void swapInts(",
        codeAfter: " a, int& b) { int t = a; a = b; b = t; }",
        answers: ["int&", "int &"],
        hint: "Add the reference symbol to int.",
        explanation: "int& creates an alias to the caller's variable with no copy and no null risk."
    },
    {
        id: "d-2-2", moduleId: "m2", language: "C++", title: "Read-only zero-copy string parameter",
        prompt: "Fill in the idiomatic parameter type for reading a std::string without copying.",
        codeBefore: "void printBanner(",
        codeAfter: " text) { std::cout << text; }",
        answers: ["const std::string&", "const std::string &", "std::string const&", "std::string const &"],
        hint: "Combine const + std::string + &",
        explanation: "const std::string& avoids allocating a copy while preventing accidental mutation."
    },
    {
        id: "d-2-3", moduleId: "m2", language: "Java", title: "Modern switch arrow syntax",
        prompt: "Complete the Java 14+ switch expression branch operator (no fall-through).",
        codeBefore: "String day = switch (d) {\n    case 1 ",
        codeAfter: " \"Monday\";\n    default -> \"Other\";\n};",
        answers: ["->"],
        hint: "Two-character arrow operator.",
        explanation: "Arrow switch labels (->) execute only the matched branch and eliminate break bugs."
    },

    // M3
    {
        id: "d-3-1", moduleId: "m3", language: "Java", title: "O(n) mutable string builder",
        prompt: "Fill in the Java class name used to concatenate strings efficiently in loops.",
        codeBefore: "",
        codeAfter: " sb = new StringBuilder();\nsb.append(\"Node\");",
        answers: ["StringBuilder"],
        hint: "Starts with String...",
        explanation: "StringBuilder mutates an internal buffer in amortized O(n) total time vs O(n^2) for String +=."
    },
    {
        id: "d-3-2", moduleId: "m3", language: "C++", title: "Create exclusive smart pointer",
        prompt: "Fill in the standard factory function that allocates a unique_ptr safely without raw new.",
        codeBefore: "auto node = std::",
        codeAfter: "<Node>(42);",
        answers: ["make_unique"],
        hint: "Matches unique_ptr: make_...",
        explanation: "std::make_unique<T>(...) allocates and wraps ownership in a single exception-safe expression."
    },
    {
        id: "d-3-3", moduleId: "m3", language: "C++", title: "Bounds-checked std::array access",
        prompt: "Fill in the member function that throws std::out_of_range on invalid index.",
        codeBefore: "int safe = modern.",
        codeAfter: "(2);",
        answers: ["at"],
        hint: "Two-letter method name.",
        explanation: "std::array::at() and std::vector::at() perform runtime bounds checking, unlike operator[]."
    },

    // M4
    {
        id: "d-4-1", moduleId: "m4", language: "Java", title: "Constructor chaining",
        prompt: "Chain this 1-arg constructor to the 2-arg constructor passing owner and 0.0.",
        codeBefore: "public BankAccount(String owner) {\n    ",
        codeAfter: ";\n}",
        answers: ["this(owner, 0.0)", "this(owner, 0)", "this(owner,0.0)", "this(owner,0)"],
        hint: "Use the this(...) keyword as the first statement.",
        explanation: "this(...) delegates initialization to another constructor in the same class to avoid duplicate validation."
    },
    {
        id: "d-4-2", moduleId: "m4", language: "C++", title: "Const-correct getter",
        prompt: "Add the trailing keyword promising getBalance() will not mutate the object.",
        codeBefore: "double getBalance() ",
        codeAfter: " { return balance; }",
        answers: ["const"],
        hint: "Single keyword placed after the parameter list.",
        explanation: "Trailing const lets the getter be called on const BankAccount& parameters."
    },
    {
        id: "d-4-3", moduleId: "m4", language: "C++", title: "Exception-safe move constructor",
        prompt: "Mark the move constructor so std::vector moves elements instead of copying during growth.",
        codeBefore: "IntBuffer(IntBuffer&& other) ",
        codeAfter: " : size_(other.size_), data_(other.data_) {}",
        answers: ["noexcept"],
        hint: "Promises the function will not throw exceptions.",
        explanation: "Marking move constructors noexcept enables strong exception safety optimizations in STL containers."
    },

    // M5
    {
        id: "d-5-1", moduleId: "m5", language: "C++", title: "Polymorphic base destructor",
        prompt: "Declare the base class destructor so deleting Derived* via Shape* runs Derived's destructor.",
        codeBefore: "class Shape {\npublic:\n    ",
        codeAfter: " ~Shape() = default;\n    virtual double area() const = 0;\n};",
        answers: ["virtual"],
        hint: "Same keyword used for dynamic method dispatch.",
        explanation: "Without a virtual destructor, deleting through a base pointer skips derived cleanup (UB)."
    },
    {
        id: "d-5-2", moduleId: "m5", language: "C++", title: "Compiler-checked override",
        prompt: "Add the keyword verifying Circle::area() matches Shape::area() const.",
        codeBefore: "double area() const ",
        codeAfter: " { return 3.14 * r * r; }",
        answers: ["override"],
        hint: "Placed after const in C++11+.",
        explanation: "override turns accidental signature typos into immediate compile-time errors."
    },
    {
        id: "d-5-3", moduleId: "m5", language: "Java", title: "Pattern-matching type check",
        prompt: "Complete the Java 16+ instanceof check that binds c as a Circle variable.",
        codeBefore: "if (shape ",
        codeAfter: ") {\n    System.out.println(c.getRadius());\n}",
        answers: ["instanceof Circle c"],
        hint: "instanceof <Type> <varName>",
        explanation: "Pattern matching for instanceof tests type and binds a typed local variable in one step."
    },

    // M6
    {
        id: "d-6-1", moduleId: "m6", language: "C++", title: "Convert C++ priority_queue to min-heap",
        prompt: "Fill in the comparator template argument to make std::priority_queue pop the smallest item first.",
        codeBefore: "std::priority_queue<int, std::vector<int>, ",
        codeAfter: "> minHeap;",
        answers: ["std::greater<int>", "std::greater<>"],
        hint: "Opposite of std::less<int>.",
        explanation: "C++ priority_queue defaults to a max-heap; std::greater<int> flips it into a min-heap."
    },
    {
        id: "d-6-2", moduleId: "m6", language: "Java", title: "Safe frequency count increment",
        prompt: "Use the HashMap helper that returns 0 if word is missing.",
        codeBefore: "freq.put(word, freq.",
        codeAfter: "(word, 0) + 1);",
        answers: ["getOrDefault"],
        hint: "getOr... (camelCase)",
        explanation: "Map.getOrDefault(key, defaultValue) cleanly avoids NullPointerException when counting frequencies."
    },
    {
        id: "d-6-3", moduleId: "m6", language: "C++", title: "Check key existence without inserting",
        prompt: "Use the C++20 method to check if key exists in unordered_map without creating a default entry.",
        codeBefore: "if (freq.",
        codeAfter: "(\"java\")) { /* found */ }",
        answers: ["contains"],
        hint: "Added in C++20 — returns true or false.",
        explanation: "contains() checks membership cleanly without operator[]'s side effect of inserting 0."
    },

    // M7
    {
        id: "d-7-1", moduleId: "m7", language: "Java", title: "Propagate checked exception",
        prompt: "Fill in the method header keyword required when a method does not catch IOException itself.",
        codeBefore: "static void load() ",
        codeAfter: " IOException {\n    Files.readAllLines(Path.of(\"a.txt\"));\n}",
        answers: ["throws"],
        hint: "Plural — different from 'throw new ...'.",
        explanation: "throws declares checked exceptions that callers must handle or propagate."
    },
    {
        id: "d-7-2", moduleId: "m7", language: "C++", title: "Catch exception without slicing",
        prompt: "Catch std::runtime_error by const reference.",
        codeBefore: "} catch (",
        codeAfter: " ex) {\n    std::cerr << ex.what();\n}",
        answers: ["const std::runtime_error&", "const std::runtime_error &", "std::runtime_error const&"],
        hint: "const + exception type + &",
        explanation: "Catching by const reference preserves polymorphism and avoids extra copies."
    },
    {
        id: "d-7-3", moduleId: "m7", language: "C++", title: "Discard leftover newline after std::cin >>",
        prompt: "Call the stream method that skips the trailing newline before std::getline.",
        codeBefore: "std::cin >> age;\nstd::cin.",
        codeAfter: "(std::numeric_limits<std::streamsize>::max(), '\\n');",
        answers: ["ignore"],
        hint: "6-letter verb meaning 'skip'.",
        explanation: "cin.ignore(...) clears the buffered '\\n' so std::getline reads the next real line of text."
    },

    // M8
    {
        id: "d-8-1", moduleId: "m8", language: "Both", title: "Overflow-safe Binary Search midpoint",
        prompt: "Compute mid safely from lo and hi without risking signed integer overflow.",
        codeBefore: "int mid = ",
        codeAfter: ";",
        answers: ["lo + (hi - lo) / 2", "lo+(hi-lo)/2"],
        hint: "Start with lo + (...) / 2",
        explanation: "Subtracting first keeps intermediate values within range even when lo and hi are near INT_MAX."
    },
    {
        id: "d-8-2", moduleId: "m8", language: "Java", title: "Modern BFS Queue implementation",
        prompt: "Fill in the recommended Java Queue/Deque class used for BFS traversal.",
        codeBefore: "Queue<Integer> q = new ",
        codeAfter: "<>();",
        answers: ["ArrayDeque"],
        hint: "Faster than LinkedList for FIFO queues.",
        explanation: "ArrayDeque is cache-friendly and the preferred queue/stack implementation in Java."
    },
    {
        id: "d-8-3", moduleId: "m8", language: "C++", title: "Leak-free BST child pointer",
        prompt: "Wrap child node links in the smart pointer that guarantees automatic tree cleanup.",
        codeBefore: "struct Node {\n    int val;\n    ",
        codeAfter: " left;\n    std::unique_ptr<Node> right;\n};",
        answers: ["std::unique_ptr<Node>", "std::unique_ptr< Node >"],
        hint: "Match the right child declaration right below it.",
        explanation: "std::unique_ptr<Node> gives clear single ownership so destroying root cleans up the entire tree."
    }
];
