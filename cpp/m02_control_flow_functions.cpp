// Module 02: Control Flow, Functions, Parameter Passing, Overloading, and Recursion.
// Build & Run: g++ -std=c++20 -Wall -Wextra -g m02_control_flow_functions.cpp -o m02_control_flow_functions && ./m02_control_flow_functions

#include <iostream>
#include <string>
#include <vector>

// Pass by value: copies the argument (original unchanged)
void byValue(int x) { x = 999; }

// Pass by reference: aliases the caller's variable (mutates original)
void byReference(int& x) { x = 999; }

// Pass by const reference: zero-copy read-only access (best for strings/vectors)
void printBanner(const std::string& text) {
    std::cout << "[Banner] " << text << "\n";
}

// Pass by pointer: can be nullptr; caller passes an address (&val)
void byPointer(int* p) {
    if (p != nullptr) {
        *p += 1;
    }
}

// Function overloading & default arguments
int add(int a, int b) { return a + b; }
double add(double a, double b) { return a + b; }
int power(int base, int exp = 2) {
    int result = 1;
    for (int i = 0; i < exp; ++i) result *= base;
    return result;
}

// Recursion
long long factorial(int n) {
    if (n <= 1) return 1;
    return n * factorial(n - 1);
}

int fibonacci(int n) {
    if (n <= 1) return n;
    return fibonacci(n - 1) + fibonacci(n - 2);
}

int main() {
    std::cout << "=== Module 02: Control Flow & Functions (C++20) ===\n\n";

    // 1. if / else-if / else
    int score = 86;
    std::string standing = (score >= 90) ? "Excellent"
                         : (score >= 80) ? "Very Good"
                         : (score >= 70) ? "Satisfactory"
                         : "Needs Review";
    std::cout << "Score " << score << " -> " << standing << "\n";

    // 2. Classic switch
    int day = 5;
    std::cout << "Day " << day << " -> ";
    switch (day) {
        case 1: std::cout << "Monday\n"; break;
        case 2: std::cout << "Tuesday\n"; break;
        case 3: std::cout << "Wednesday\n"; break;
        case 4: std::cout << "Thursday\n"; break;
        case 5: std::cout << "Friday\n"; break;
        case 6:
        case 7: std::cout << "Weekend\n"; break;
        default: std::cout << "Invalid day\n"; break;
    }
    std::cout << "\n";

    // 3. Range-based for loop
    std::vector<int> nums = { 10, 20, 30, 40 };
    int sum = 0;
    for (const int& n : nums) {
        sum += n;
    }
    std::cout << "Sum via range-for = " << sum << "\n\n";

    // 4. Parameter passing comparison
    int value = 10;
    byValue(value);
    std::cout << "After byValue(value)     : " << value << "\n";
    byReference(value);
    std::cout << "After byReference(value) : " << value << "\n";
    byPointer(&value);
    std::cout << "After byPointer(&value)  : " << value << "\n";
    printBanner("No copy made with const std::string&");
    std::cout << "\n";

    // 5. Overloading & default arguments
    std::cout << "add(2, 3)     = " << add(2, 3) << "\n";
    std::cout << "add(2.5, 3.1) = " << add(2.5, 3.1) << "\n";
    std::cout << "power(5)      = " << power(5) << " (default exp=2)\n";
    std::cout << "power(2, 8)   = " << power(2, 8) << "\n\n";

    // 6. Recursion
    std::cout << "factorial(6)    = " << factorial(6) << "\n";
    std::cout << "fibonacci(0..7) = ";
    for (int i = 0; i <= 7; ++i) {
        std::cout << fibonacci(i) << (i < 7 ? ", " : "\n");
    }
    return 0;
}
