// Module 07: Exception Handling, Namespaces, and RAII File I/O.
// Build & Run: g++ -std=c++20 -Wall -Wextra -g m07_exceptions_file_io.cpp -o m07_exceptions_file_io && ./m07_exceptions_file_io

#include <cstdio>
#include <fstream>
#include <iostream>
#include <sstream>
#include <stdexcept>
#include <string>

namespace grading {

// Custom exception inheriting from std::runtime_error
class InvalidScoreError : public std::runtime_error {
public:
    explicit InvalidScoreError(const std::string& msg)
        : std::runtime_error(msg) {}
};

std::string toLetterGrade(int score) {
    if (score < 0 || score > 100) {
        throw InvalidScoreError("Score out of range (0-100): " + std::to_string(score));
    }
    if (score >= 90) return "A";
    if (score >= 80) return "B";
    if (score >= 70) return "C";
    if (score >= 60) return "D";
    return "F";
}

} // namespace grading

int main() {
    std::cout << "=== Module 07: Exceptions & File I/O (C++20) ===\n\n";

    // 1. Always catch exceptions by const reference to avoid slicing & copies
    for (int s : { 94, 72, 115 }) {
        try {
            std::cout << "Score " << s << " -> Grade " << grading::toLetterGrade(s) << "\n";
        } catch (const grading::InvalidScoreError& ex) {
            std::cout << "Caught InvalidScoreError: " << ex.what() << "\n";
        }
    }
    std::cout << "\n";

    // 2. RAII File I/O: ofstream/ifstream automatically close on scope exit
    const std::string filename = "sample_grades_cpp.csv";
    {
        std::ofstream out(filename);
        if (!out) {
            std::cerr << "Failed to open file for writing: " << filename << "\n";
            return 1;
        }
        out << "name,score\nMaya,92\nLiam,84\nClara,78\n";
        std::cout << "Wrote file: " << filename << "\n";
    } // out is automatically flushed and closed here

    {
        std::ifstream in(filename);
        if (!in) {
            std::cerr << "Failed to open file for reading: " << filename << "\n";
            return 1;
        }
        std::string line;
        std::getline(in, line); // Skip CSV header
        std::cout << "Parsed rows:\n";
        while (std::getline(in, line)) {
            std::istringstream row(line);
            std::string name;
            std::string scoreStr;
            if (std::getline(row, name, ',') && std::getline(row, scoreStr)) {
                int score = std::stoi(scoreStr);
                std::cout << "  " << name << " -> " << score
                          << " (" << grading::toLetterGrade(score) << ")\n";
            }
        }
    } // in is automatically closed here

    // Remove temporary demo file
    std::remove(filename.c_str());
    std::cout << "Cleaned up temporary file: " << filename << "\n";
    return 0;
}
