window.CourseReviewerData = window.CourseReviewerData || {};

window.CourseReviewerData.quizzes = [
    // Module 1 (5)
    {
        id: "q-1-1", moduleId: "m1", language: "Java",
        question: "What does the following Java snippet print?",
        code: "String a = new String(\"CS101\");\nString b = new String(\"CS101\");\nSystem.out.println((a == b) + \", \" + a.equals(b));",
        options: ["true, true", "false, true", "true, false", "false, false"],
        correctIndex: 1,
        explanation: "new String(...) forces two distinct heap objects, so == (reference comparison) returns false, while .equals() (content comparison) returns true."
    },
    {
        id: "q-1-2", moduleId: "m1", language: "C++",
        question: "What is the result of evaluating `7 / 2` and `static_cast<double>(7) / 2` in C++?",
        options: ["3.5 and 3.5", "3 and 3", "3 and 3.5", "Compile error"],
        correctIndex: 2,
        explanation: "Dividing two integers performs truncating integer division (3). Casting at least one operand to double triggers floating-point division (3.5)."
    },
    {
        id: "q-1-3", moduleId: "m1", language: "Both",
        question: "Which primitive type has a DIFFERENT guaranteed size on Windows vs Linux in C++, whereas Java fixes it at 8 bytes?",
        options: ["char", "int", "long", "bool"],
        correctIndex: 2,
        explanation: "In C++, long is 4 bytes on 64-bit Windows (LLP64) and 8 bytes on 64-bit Linux/macOS (LP64). In Java, long is always exactly 8 bytes."
    },
    {
        id: "q-1-4", moduleId: "m1", language: "C++",
        question: "Which keyword guarantees a C++ constant is usable as a compile-time constant expression?",
        options: ["final", "static", "constexpr", "volatile"],
        correctIndex: 2,
        explanation: "constexpr requires evaluation at compile time whenever possible (e.g., for array bounds or template arguments). Java uses final."
    },
    {
        id: "q-1-5", moduleId: "m1", language: "Java",
        question: "What happens when `int x = Integer.MAX_VALUE; x = x + 1;` executes in Java?",
        options: ["Throws ArithmeticException", "Clamps to Integer.MAX_VALUE", "Wraps silently to Integer.MIN_VALUE", "Automatically promotes to long"],
        correctIndex: 2,
        explanation: "Standard + in Java wraps around silently in two's complement arithmetic. Use Math.addExact() if you want an exception on overflow."
    },

    // Module 2 (5)
    {
        id: "q-2-1", moduleId: "m2", language: "Java",
        question: "What does this Java code print?",
        code: "static void swap(int a, int b) { int t = a; a = b; b = t; }\npublic static void main(String[] args) {\n    int x = 3, y = 9;\n    swap(x, y);\n    System.out.println(x + \" \" + y);\n}",
        options: ["9 3", "3 9", "3 3", "Compile error"],
        correctIndex: 1,
        explanation: "Java is strictly pass-by-value. swap() only exchanges its local copies of a and b, leaving x and y unchanged."
    },
    {
        id: "q-2-2", moduleId: "m2", language: "C++",
        question: "Which C++ signature is best for a read-only function taking a large std::vector<int>?",
        options: ["void inspect(std::vector<int> v)", "void inspect(std::vector<int>& v)", "void inspect(const std::vector<int>& v)", "void inspect(std::vector<int>* v)"],
        correctIndex: 2,
        explanation: "Passing by const reference (const T&) avoids copying the entire vector while guaranteeing the function cannot modify it."
    },
    {
        id: "q-2-3", moduleId: "m2", language: "C++",
        question: "Which statement about C++ references (`T&`) is TRUE?",
        options: ["A reference can be null", "A reference can be reseated to alias a different variable later", "A reference must be initialized when declared", "References require the * operator to read"],
        correctIndex: 2,
        explanation: "Unlike pointers, C++ references must be bound to a valid object upon initialization, cannot be null, and cannot be rebound."
    },
    {
        id: "q-2-4", moduleId: "m2", language: "Java",
        question: "What is the key advantage of Java's arrow `switch` expression (`case 1 -> \"Mon\";`)?",
        options: ["Runs in O(log n) guaranteed", "Allows modifying variables in outer scope", "No accidental fall-through and can return a value", "Replaces all if/else statements"],
        correctIndex: 2,
        explanation: "Arrow switch cases do not fall through to the next case, so missing break bugs disappear, and the switch itself evaluates to an expression."
    },
    {
        id: "q-2-5", moduleId: "m2", language: "Both",
        question: "What happens if a recursive function lacks a reachable base case?",
        options: ["Compiler optimizes it into an empty loop", "Stack overflow at runtime", "Returns 0 automatically", "Runs in O(n) time"],
        correctIndex: 1,
        explanation: "Every recursive call pushes a new stack frame. Without a reachable base case, the call stack fills up and triggers a StackOverflowError / segmentation fault."
    },

    // Module 3 (5)
    {
        id: "q-3-1", moduleId: "m3", language: "Java",
        question: "What is the time complexity of building a length-n string by doing `s += \"a\"` inside a loop vs using `StringBuilder`?",
        options: ["Both are O(n)", "String += is O(n^2); StringBuilder is O(n)", "String += is O(n log n); StringBuilder is O(n)", "Both are O(n^2)"],
        correctIndex: 1,
        explanation: "Because Java Strings are immutable, each += allocates and copies the entire growing string (1+2+...+n = O(n^2)). StringBuilder appends in amortized O(1)."
    },
    {
        id: "q-3-2", moduleId: "m3", language: "C++",
        question: "What happens when a `std::unique_ptr<Student>` goes out of scope?",
        options: ["Nothing — you must still call delete", "The Student object is automatically destroyed and freed", "It is queued for a background garbage collector", "A compile error occurs"],
        correctIndex: 1,
        explanation: "std::unique_ptr follows RAII: its destructor runs deterministically at the closing brace '}' and frees the owned object automatically."
    },
    {
        id: "q-3-3", moduleId: "m3", language: "C++",
        question: "Which operation is ALLOWED on `std::unique_ptr<int>`?",
        options: ["Copying it to another unique_ptr", "Moving ownership with std::move()", "Releasing it via free()", "Having two unique_ptrs own the same pointer safely"],
        correctIndex: 1,
        explanation: "std::unique_ptr enforces single ownership, so copying is deleted at compile time. Ownership is transferred explicitly with std::move()."
    },
    {
        id: "q-3-4", moduleId: "m3", language: "C++",
        question: "Why is returning a pointer or reference to a local stack variable inside a C++ function dangerous?",
        options: ["It causes a compile-time syntax error", "It creates a memory leak", "The variable is destroyed when the function returns, causing a dangling pointer/reference (UB)", "It prevents inlining"],
        correctIndex: 2,
        explanation: "Local stack variables are popped when the function exits. Returning their address leaves the caller referencing invalid memory (undefined behavior)."
    },
    {
        id: "q-3-5", moduleId: "m3", language: "Java",
        question: "When you copy an array of objects using `Arrays.copyOf(group, group.length)`, what kind of copy is performed?",
        options: ["Deep copy of every nested object", "Shallow copy (new array referencing the same objects)", "Compile-time copy", "Immutable copy"],
        correctIndex: 1,
        explanation: "Arrays.copyOf creates a new array container, but each element still points to the same underlying object instance on the heap."
    },

    // Module 4 (5)
    {
        id: "q-4-1", moduleId: "m4", language: "C++",
        question: "Why does `class BankAccount` declare `double getBalance() const;`?",
        options: ["Makes the return value immutable forever", "Allows calling getBalance() on const BankAccount references and promises not to mutate state", "Prevents subclasses from overriding it", "Makes it a static method"],
        correctIndex: 1,
        explanation: "A trailing const qualifier marks the implicit 'this' pointer as const, guaranteeing the method won't mutate member variables."
    },
    {
        id: "q-4-2", moduleId: "m4", language: "C++",
        question: "In modern C++, what does the 'Rule of Zero' recommend?",
        options: ["Never write any constructors", "Never use more than zero pointers", "Use RAII wrappers (std::string, std::vector, smart pointers) so you don't need custom destructors/copy/move ops", "Avoid classes completely"],
        correctIndex: 2,
        explanation: "Delegating resource ownership to standard library RAII types lets the compiler generate correct, leak-free special member functions automatically."
    },
    {
        id: "q-4-3", moduleId: "m4", language: "Java",
        question: "Inside a Java class, where must a constructor chaining call `this(...)` appear?",
        options: ["Anywhere inside the constructor", "As the very first statement", "As the very last statement", "Only inside static constructors"],
        correctIndex: 1,
        explanation: "Java requires this(...) or super(...) to be the very first statement of a constructor."
    },
    {
        id: "q-4-4", moduleId: "m4", language: "Both",
        question: "How many copies of a `static` field exist if you instantiate 50 objects of a class?",
        options: ["50 copies", "1 shared copy belonging to the class", "0 copies until read", "2 copies (stack and heap)"],
        correctIndex: 1,
        explanation: "Static fields belong to the class itself, not individual instances, so all 50 objects share the same single variable."
    },
    {
        id: "q-4-5", moduleId: "m4", language: "C++",
        question: "Which feature is REQUIRED in C++ when initializing a `const` data member or a reference member?",
        options: ["static_cast inside the constructor body", "A constructor member initializer list", "A destructor", "Making the field public"],
        correctIndex: 1,
        explanation: "const fields and reference fields cannot be assigned to after construction — they must be initialized in the member initializer list `: member(value)`."
    },

    // Module 5 (5)
    {
        id: "q-5-1", moduleId: "m5", language: "C++",
        question: "What happens if you declare `std::vector<Shape> shapes;` and push a `Circle` (subclass of `Shape`) into it?",
        options: ["Dynamic dispatch works normally", "Compile error only if Circle has no methods", "Object slicing strips off Circle's derived members and virtual behavior", "Automatic boxing occurs"],
        correctIndex: 2,
        explanation: "Storing derived objects by value in a base-type container causes object slicing. Use std::vector<std::unique_ptr<Shape>> instead."
    },
    {
        id: "q-5-2", moduleId: "m5", language: "C++",
        question: "Why should a C++ base class with virtual methods have `virtual ~Base() = default;`?",
        options: ["So the class becomes abstract", "To ensure deleting a derived object via a Base* runs the derived destructor first", "To speed up stack allocation", "To enable Java-style garbage collection"],
        correctIndex: 1,
        explanation: "Deleting a derived object through a base pointer without a virtual destructor causes undefined behavior and leaks derived resources."
    },
    {
        id: "q-5-3", moduleId: "m5", language: "Java",
        question: "Which statement is TRUE about Java inheritance?",
        options: ["A class can extend multiple classes", "A class can extend one class and implement multiple interfaces", "Interfaces cannot contain method signatures", "Abstract classes can be instantiated with new"],
        correctIndex: 1,
        explanation: "Java avoids the diamond problem by restricting classes to single class inheritance while allowing multiple interface implementation."
    },
    {
        id: "q-5-4", moduleId: "m5", language: "C++",
        question: "How do you declare a pure virtual method (making the C++ class abstract)?",
        options: ["abstract double area();", "virtual double area() const = 0;", "pure double area();", "interface double area();"],
        correctIndex: 1,
        explanation: "Appending `= 0` to a virtual function declaration makes it pure virtual, turning the enclosing class into an abstract base class."
    },
    {
        id: "q-5-5", moduleId: "m5", language: "Both",
        question: "What is the default method dispatch behavior in Java vs C++?",
        options: ["Both default to static dispatch", "Both default to dynamic dispatch", "Java defaults to dynamic (virtual); C++ defaults to static (non-virtual)", "C++ defaults to dynamic; Java defaults to static"],
        correctIndex: 2,
        explanation: "Java instance methods are virtual by default. C++ uses static binding unless the base method is explicitly marked virtual."
    },

    // Module 6 (5)
    {
        id: "q-6-1", moduleId: "m6", language: "Java",
        question: "Why is `ArrayList<int>` a compile error in Java, while `std::vector<int>` works in C++?",
        options: ["Java does not support integers in arrays", "Java generics use type erasure over Object references, requiring boxed Integer", "C++ vectors store everything as strings", "Java forbids generic classes"],
        correctIndex: 1,
        explanation: "Java generics erase to reference types (Object), so primitives must use wrapper classes like Integer. C++ templates generate type-specific machine code directly for int."
    },
    {
        id: "q-6-2", moduleId: "m6", language: "Both",
        question: "If you insert 10, 3, and 25 into a default priority queue, what is popped FIRST in Java vs C++?",
        options: ["Java: 3, C++: 3", "Java: 25, C++: 25", "Java: 3 (min-heap), C++: 25 (max-heap)", "Java: 25 (max-heap), C++: 3 (min-heap)"],
        correctIndex: 2,
        explanation: "Java's PriorityQueue is a min-heap by default. C++'s std::priority_queue is a max-heap by default (pass std::greater<int> for a min-heap)."
    },
    {
        id: "q-6-3", moduleId: "m6", language: "C++",
        question: "What happens in C++ if you run `if (myMap[\"missing\"] > 0)` on an `std::unordered_map<std::string, int>`?",
        options: ["Throws NoSuchElementException", "Returns false without changing myMap", "Inserts key \"missing\" with value 0 into myMap", "Compile error"],
        correctIndex: 2,
        explanation: "operator[] on std::map/unordered_map default-constructs and inserts missing keys. Use find() or contains() to check safely."
    },
    {
        id: "q-6-4", moduleId: "m6", language: "Java",
        question: "Which Java collection provides O(1) average-time lookup by key with no ordering guarantee?",
        options: ["TreeMap", "ArrayList", "HashMap", "PriorityQueue"],
        correctIndex: 2,
        explanation: "HashMap uses hashing for O(1) average lookup/insert. TreeMap uses a Red-Black tree for sorted keys in O(log n)."
    },
    {
        id: "q-6-5", moduleId: "m6", language: "C++",
        question: "Which STL header contains `std::sort`, `std::find_if`, and `std::reverse`?",
        options: ["<vector>", "<utility>", "<algorithm>", "<numeric>"],
        correctIndex: 2,
        explanation: "<algorithm> provides sorting/searching/mutating algorithms. <numeric> holds std::accumulate, std::iota, and std::gcd."
    },

    // Module 7 (5)
    {
        id: "q-7-1", moduleId: "m7", language: "Java",
        question: "What must a Java method do if it calls code that throws a checked exception (like `IOException`)?",
        options: ["Ignore it completely", "Either catch it in a try/catch block or declare `throws IOException`", "Wrap the class in final", "Mark the method static"],
        correctIndex: 1,
        explanation: "Checked exceptions are enforced by the Java compiler: handle them with try/catch or propagate them via throws."
    },
    {
        id: "q-7-2", moduleId: "m7", language: "C++",
        question: "What is the recommended way to catch a standard or custom exception in C++?",
        options: ["catch (std::runtime_error e)", "catch (const std::runtime_error& e)", "catch (std::runtime_error* e)", "catch (void* e)"],
        correctIndex: 1,
        explanation: "Catching by const reference prevents object slicing and avoids copying the exception object."
    },
    {
        id: "q-7-3", moduleId: "m7", language: "Java",
        question: "Which construct guarantees an `AutoCloseable` file stream is closed even when an exception occurs?",
        options: ["if-else", "try-with-resources: try (var r = ...) { }", "synchronized block", "switch expression"],
        correctIndex: 1,
        explanation: "try-with-resources automatically calls close() in reverse declaration order on every exit path."
    },
    {
        id: "q-7-4", moduleId: "m7", language: "C++",
        question: "How does an `std::ifstream` get closed if an exception is thrown halfway through reading a file?",
        options: ["It stays leaked forever", "A finally block closes it", "Its destructor runs automatically during stack unwinding (RAII)", "The JVM closes it"],
        correctIndex: 2,
        explanation: "Standard file streams obey RAII: leaving the scope (normally or via exception) invokes ~ifstream(), closing the OS file handle."
    },
    {
        id: "q-7-5", moduleId: "m7", language: "C++",
        question: "What is a common bug when mixing `std::cin >> age;` followed by `std::getline(std::cin, fullName);`?",
        options: ["getline converts strings to lowercase", "getline immediately reads the leftover newline '\\n' and yields an empty string", "cin >> refuses to compile before getline", "getline deletes age"],
        correctIndex: 1,
        explanation: "Call std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\\n'); before std::getline to discard the trailing newline."
    },

    // Module 8 (5)
    {
        id: "q-8-1", moduleId: "m8", language: "DSA",
        question: "Which algorithm guarantees finding the shortest path (fewest edges) in an unweighted graph?",
        options: ["DFS (Depth-First Search)", "BFS (Breadth-First Search)", "Quick Sort", "Inorder Traversal"],
        correctIndex: 1,
        explanation: "BFS explores vertices strictly in order of edge distance from the start node using a FIFO queue."
    },
    {
        id: "q-8-2", moduleId: "m8", language: "DSA",
        question: "What is the worst-case time complexity of Merge Sort vs Quick Sort (with naive last-element pivot)?",
        options: ["Both O(n log n)", "Merge Sort: O(n log n), Quick Sort: O(n^2)", "Merge Sort: O(n^2), Quick Sort: O(n log n)", "Both O(n^2)"],
        correctIndex: 1,
        explanation: "Merge Sort always splits evenly into halves (guaranteed O(n log n)). Naive Quick Sort degrades to O(n^2) on already-sorted inputs."
    },
    {
        id: "q-8-3", moduleId: "m8", language: "DSA",
        question: "Why does Binary Search compute `int mid = lo + (hi - lo) / 2;` instead of `(lo + hi) / 2`?",
        options: ["It runs faster on CPUs", "It prevents signed integer overflow when lo and hi are large", "It rounds up instead of down", "It works on unsorted arrays"],
        correctIndex: 1,
        explanation: "If lo + hi exceeds Integer.MAX_VALUE / INT_MAX, it overflows to a negative index. Subtracting first avoids overflow completely."
    },
    {
        id: "q-8-4", moduleId: "m8", language: "DSA",
        question: "What traversal of a Binary Search Tree yields all values in ascending sorted order?",
        options: ["Preorder (Root, Left, Right)", "Inorder (Left, Root, Right)", "Postorder (Left, Right, Root)", "Level-order (BFS)"],
        correctIndex: 1,
        explanation: "Because every left subtree holds smaller keys and every right subtree holds larger keys, Left -> Root -> Right outputs sorted order."
    },
    {
        id: "q-8-5", moduleId: "m8", language: "DSA",
        question: "What is the time complexity of naive recursive Fibonacci vs DP (memoized or tabulated)?",
        options: ["O(n) vs O(log n)", "O(2^n) vs O(n)", "O(n^2) vs O(n)", "O(n log n) vs O(1)"],
        correctIndex: 1,
        explanation: "Naive Fibonacci recomputes overlapping subproblems exponentially (O(2^n)). Caching each state reduces it to linear O(n) time."
    }
];
