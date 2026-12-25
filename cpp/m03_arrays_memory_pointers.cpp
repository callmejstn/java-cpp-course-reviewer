// Module 03: Arrays, Pointers, Stack vs Heap, and Smart Pointers (RAII).
// Build & Run: g++ -std=c++20 -Wall -Wextra -g m03_arrays_memory_pointers.cpp -o m03_arrays_memory_pointers && ./m03_arrays_memory_pointers

#include <array>
#include <iostream>
#include <memory>
#include <string>

struct StudentTag {
    std::string name;
    explicit StudentTag(std::string n) : name(std::move(n)) {
        std::cout << "  [ctor] StudentTag(" << name << ")\n";
    }
    ~StudentTag() {
        std::cout << "  [dtor] ~StudentTag(" << name << ")\n";
    }
};

int main() {
    std::cout << "=== Module 03: Arrays, Pointers & Memory (C++20) ===\n\n";

    // 1. Raw C-style array vs std::array (prefer std::array in modern C++)
    int raw[4] = { 10, 20, 30, 40 };
    std::array<int, 4> modern = { 10, 20, 30, 40 };
    std::cout << "std::array size = " << modern.size()
              << ", safe access modern.at(2) = " << modern.at(2) << "\n";

    // 2. Pointers and pointer arithmetic
    int* ptr = raw; // Array decays to pointer to its first element
    std::cout << "Pointer arithmetic: *ptr=" << *ptr
              << ", *(ptr + 2)=" << *(ptr + 2)
              << ", address(ptr)=" << static_cast<const void*>(ptr) << "\n\n";

    // 3. References vs Pointers
    int x = 42;
    int& ref = x;      // Must be initialized; cannot be reseated or null
    ref = 100;
    std::cout << "After ref = 100, x = " << x << "\n\n";

    // 4. Manual heap allocation (legacy — easy to leak if you forget delete!)
    int* manualHeap = new int(77);
    std::cout << "Manual heap value: " << *manualHeap << "\n";
    delete manualHeap;
    manualHeap = nullptr; // Prevents dangling pointer reuse

    // 5. Modern C++ Smart Pointers (RAII — automatic deterministic cleanup!)
    std::cout << "\nEntering unique_ptr scope:\n";
    {
        auto uPtr = std::make_unique<StudentTag>("Maya");
        std::cout << "  Using uPtr->name: " << uPtr->name << "\n";
        // No delete needed! Destructor runs automatically at '}'
    }
    std::cout << "Exited unique_ptr scope.\n\n";

    // 6. Shared ownership with std::shared_ptr (reference counted)
    std::cout << "Entering shared_ptr scope:\n";
    {
        auto s1 = std::make_shared<StudentTag>("SharedResource");
        std::cout << "  use_count = " << s1.use_count() << "\n";
        {
            auto s2 = s1;
            std::cout << "  use_count (with s2) = " << s1.use_count() << "\n";
        }
        std::cout << "  use_count (after s2 dies) = " << s1.use_count() << "\n";
    }
    std::cout << "Exited shared_ptr scope.\n";
    return 0;
}
