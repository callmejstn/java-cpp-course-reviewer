// Module 06: Templates, STL Containers, Iterators, Lambdas & <algorithm>.
// Build & Run: g++ -std=c++20 -Wall -Wextra -g m06_templates_stl.cpp -o m06_templates_stl && ./m06_templates_stl

#include <algorithm>
#include <deque>
#include <iostream>
#include <numeric>
#include <queue>
#include <sstream>
#include <string>
#include <unordered_map>
#include <unordered_set>
#include <utility>
#include <vector>

// Function template (zero-overhead compile-time polymorphism)
template <typename T>
T maxValue(T a, T b) {
    return (a > b) ? a : b;
}

// Class template
template <typename T>
class Box {
private:
    T value;
public:
    explicit Box(T v) : value(std::move(v)) {}
    const T& get() const { return value; }
    void set(T v) { value = std::move(v); }
};

int main() {
    std::cout << "=== Module 06: Templates & STL (C++20) ===\n\n";

    // 1. Templates
    std::cout << "maxValue(12, 7)      = " << maxValue(12, 7) << "\n";
    std::cout << "maxValue(3.14, 2.71) = " << maxValue(3.14, 2.71) << "\n";
    Box<std::string> label("Algorithms");
    std::cout << "Box<string>          = " << label.get() << "\n\n";

    // 2. std::vector + std::sort with lambda comparator
    std::vector<std::string> courses = { "DSA", "OS", "Compilers", "AI", "Databases" };
    std::sort(courses.begin(), courses.end(), [](const std::string& a, const std::string& b) {
        if (a.size() != b.size()) return a.size() < b.size();
        return a < b;
    });
    std::cout << "Sorted courses: ";
    for (const auto& c : courses) std::cout << c << " ";
    std::cout << "\n";

    // 3. std::unordered_map: word frequency counter
    std::string sentence = "java is fast and java is portable and cpp is fast";
    std::unordered_map<std::string, int> freq;
    std::istringstream iss(sentence);
    std::string word;
    while (iss >> word) {
        ++freq[word];
    }
    std::cout << "freq[\"is\"] = " << freq["is"]
              << ", freq[\"cpp\"] = " << freq["cpp"]
              << ", distinct words = " << freq.size() << "\n";

    // 4. std::unordered_set: unique elements
    std::unordered_set<int> unique = { 3, 1, 4, 1, 5, 9, 3 };
    std::cout << "Unique count (unordered_set): " << unique.size() << "\n";

    // 5. std::deque & std::priority_queue (max-heap by default in C++!)
    std::deque<std::string> dq;
    dq.push_back("task1");
    dq.push_back("task2");
    std::cout << "Queue front: " << dq.front() << "\n";
    dq.pop_front();

    std::priority_queue<int, std::vector<int>, std::greater<int>> minHeap;
    for (int v : { 42, 7, 19, 3, 25 }) minHeap.push(v);
    std::cout << "Min-heap top 3: ";
    for (int i = 0; i < 3; ++i) {
        std::cout << minHeap.top() << (i < 2 ? ", " : "\n\n");
        minHeap.pop();
    }

    // 6. <algorithm> + <numeric>
    std::vector<int> numbers = { 1, 2, 3, 4, 5, 6, 7, 8 };
    int sumEvenSquares = std::accumulate(numbers.begin(), numbers.end(), 0,
        [](int acc, int n) { return (n % 2 == 0) ? acc + n * n : acc; });
    std::cout << "Sum of squares of even numbers (1..8) = " << sumEvenSquares << "\n";
    return 0;
}
