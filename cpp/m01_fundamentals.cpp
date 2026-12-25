// Module 01: C++20 Fundamentals, Built-in Types, Casting, and std::string.
// Build & Run: g++ -std=c++20 -Wall -Wextra -g m01_fundamentals.cpp -o m01_fundamentals && ./m01_fundamentals

#include <iomanip>
#include <iostream>
#include <string>

int main() {
    std::cout << "=== Module 01: C++20 Fundamentals ===\n\n";

    // 1. Built-in types (exact sizes can vary by platform; check with sizeof)
    char grade = 'A';
    int age = 21;
    long long population = 8'100'000'000LL;
    double gpa = 3.875;
    bool enrolled = true;

    std::cout << "sizeof(char)=" << sizeof(char)
              << ", sizeof(int)=" << sizeof(int)
              << ", sizeof(long long)=" << sizeof(long long)
              << ", sizeof(double)=" << sizeof(double)
              << ", sizeof(bool)=" << sizeof(bool) << "\n\n";

    std::cout << std::fixed << std::setprecision(2);
    std::cout << "age=" << age << ", population=" << population
              << ", gpa=" << gpa << ", grade=" << grade
              << ", enrolled=" << std::boolalpha << enrolled << "\n\n";

    // 2. Explicit casting with static_cast (preferred over C-style casts)
    int narrowed = static_cast<int>(9.99);
    int intDiv = 7 / 2;
    double floatDiv = static_cast<double>(7) / 2;
    std::cout << "narrowed=" << narrowed << ", 7/2=" << intDiv
              << ", static_cast<double>(7)/2=" << floatDiv << "\n\n";

    // 3. Constants: const (runtime) vs constexpr (compile-time)
    constexpr double TAX_RATE = 0.12;
    const double price = 250.00;
    std::cout << "Price=" << price << ", With 12% tax=" << price * (1.0 + TAX_RATE) << "\n\n";

    // 4. std::string is MUTABLE and compares content directly with ==
    std::string lang = "C++";
    std::string other = "C++";
    std::cout << "lang == other : " << (lang == other) << " (compares characters, not address!)\n";

    lang += "20"; // Mutates the existing string in place
    std::cout << "After lang += \"20\": " << lang << "\n";
    return 0;
}
