window.CourseReviewerData = window.CourseReviewerData || {};

window.CourseReviewerData.comparisons = [
    {
        topic: "Compilation & Execution",
        category: "Core",
        java: "Compiled by javac into platform-independent bytecode (.class), then executed by the JVM (with JIT compilation). 'Write once, run anywhere.'",
        cpp: "Compiled ahead-of-time by g++/clang++ into native machine code (.exe / ELF / Mach-O) for a specific OS and CPU architecture.",
        note: "C++ has faster startup and zero VM overhead; Java offers portable binaries and strong runtime safety."
    },
    {
        topic: "Memory Management",
        category: "Memory",
        java: "Automatic Garbage Collection (GC) reclaims unreachable heap objects. Developers do not manually free memory.",
        cpp: "Deterministic scope-based cleanup via RAII and destructors. Use smart pointers (std::unique_ptr, std::shared_ptr) instead of raw new/delete.",
        note: "GC prevents dangling pointers but can cause brief pauses; RAII guarantees exact cleanup timing."
    },
    {
        topic: "Pointers & References",
        category: "Memory",
        java: "No raw pointer arithmetic or explicit address-of (&) / dereference (*). Object variables are safe, managed references (nullable).",
        cpp: "Supports raw pointers (T*, nullable, reseatable, arithmetic) and references (T&, must be initialized, non-null alias).",
        note: "Use references for parameters/aliases; use smart pointers for ownership; avoid raw owning pointers."
    },
    {
        topic: "Primitive Types & Sizes",
        category: "Core",
        java: "Strictly fixed sizes across all platforms: byte (1B), short (2B), int (4B), long (8B), char (2B UTF-16), float (4B), double (8B).",
        cpp: "Minimum guaranteed sizes vary by platform (e.g., long is 4B on Windows, 8B on Linux). Use sizeof() or <cstdint> (int32_t, int64_t).",
        note: "Java has no unsigned integer primitives (except char)."
    },
    {
        topic: "Strings",
        category: "Core",
        java: "String is immutable. Content equality uses .equals() (== checks reference identity). Use StringBuilder for loops.",
        cpp: "std::string is mutable and owns its buffer. Content equality uses == directly. Use std::string_view for zero-copy slices.",
        note: "Mixing up == vs .equals() in Java is a top exam trap."
    },
    {
        topic: "Arrays",
        category: "Memory",
        java: "Always heap-allocated objects with .length and runtime bounds checking (throws ArrayIndexOutOfBoundsException).",
        cpp: "Raw C arrays decay to pointers with no bounds checking (UB on out-of-bounds). Prefer std::array<T, N> or std::vector<T> (.at() checks bounds).",
        note: "Java 2D arrays are arrays of arrays (jagged rows allowed)."
    },
    {
        topic: "Parameter Passing",
        category: "Core",
        java: "Strictly pass-by-value. For objects, the reference value itself is copied (can mutate fields, cannot reseat caller's variable).",
        cpp: "Developer chooses: by value (copy), by reference (T&), by const reference (const T& — zero-copy read-only), or by pointer (T*).",
        note: "In C++, prefer const T& for passing strings, vectors, and large objects."
    },
    {
        topic: "Object Creation (Stack vs Heap)",
        category: "Memory",
        java: "All class instances live on the heap and are created with new. Only primitives and references live on the stack.",
        cpp: "Objects can live directly on the stack (Point p(1, 2); — preferred!) or on the heap (std::make_unique<Point>(1, 2)).",
        note: "Stack allocation in C++ is blazing fast and avoids heap fragmentation."
    },
    {
        topic: "Destructors & Resource Cleanup",
        category: "OOP",
        java: "No deterministic destructor. Use AutoCloseable with try-with-resources for files, sockets, and database connections.",
        cpp: "Destructors (~ClassName()) run automatically and deterministically when an object goes out of scope (RAII).",
        note: "Always declare virtual ~Base() = default; in C++ polymorphic base classes."
    },
    {
        topic: "Inheritance",
        category: "OOP",
        java: "Single class inheritance (extends), multiple interface implementation (implements). All methods are virtual by default (except private/static/final).",
        cpp: "Supports single and multiple class inheritance. Access specifier (public/protected/private) appears in the inheritance list.",
        note: "Prefer composition over deep inheritance hierarchies in both languages."
    },
    {
        topic: "Polymorphism & Virtual Dispatch",
        category: "OOP",
        java: "Dynamic dispatch is the default for instance methods. Mark overrides with @Override; prevent overriding with final.",
        cpp: "Static dispatch is the default! You must mark base methods virtual and store/pass objects via pointer or reference to avoid object slicing.",
        note: "Always use the override keyword in derived C++ classes so typos become compile errors."
    },
    {
        topic: "Generics vs Templates",
        category: "STL / Collections",
        java: "Type erasure at compile time: List<String> and List<Integer> share one class at runtime. Cannot instantiate new T() or use primitives like List<int>.",
        cpp: "Compile-time monomorphization: std::vector<int> and std::vector<double> generate distinct, optimized machine code with zero boxing.",
        note: "C++ templates give better performance and accept primitives directly, at the cost of longer compile times."
    },
    {
        topic: "Collections vs STL Containers",
        category: "STL / Collections",
        java: "ArrayList, HashMap, HashSet, TreeMap, ArrayDeque, PriorityQueue (min-heap by default).",
        cpp: "std::vector, std::unordered_map, std::unordered_set, std::map, std::deque, std::priority_queue (max-heap by default).",
        note: "Watch the heap default trap: Java PriorityQueue = min-heap; C++ priority_queue = max-heap."
    },
    {
        topic: "Exception Handling",
        category: "Safety",
        java: "Distinguishes checked exceptions (must catch or declare throws) from unchecked RuntimeExceptions. Has a finally block.",
        cpp: "All exceptions are unchecked. Catch by const reference (const std::exception&). No finally block — use RAII for cleanup.",
        note: "Never throw exceptions out of C++ destructors."
    },
    {
        topic: "File I/O",
        category: "Safety",
        java: "java.nio.file.Files (Files.readAllLines, Files.write) or BufferedReader/BufferedWriter inside try-with-resources.",
        cpp: "std::ifstream / std::ofstream from <fstream>. Streams automatically flush and close when leaving scope.",
        note: "Always check if (!in) after opening a C++ file stream."
    },
    {
        topic: "Packages vs Namespaces & Use Cases",
        category: "Core",
        java: "Organizes code into packages matching directory paths. Dominates enterprise backends, Android apps, big data (Kafka/Spark), cloud APIs.",
        cpp: "Organizes symbols with namespaces (no folder requirement) and #include headers. Dominates game engines, OS kernels, embedded, browsers, HFT.",
        note: "Avoid 'using namespace std;' in headers; explicit std:: keeps code collision-free."
    }
];
