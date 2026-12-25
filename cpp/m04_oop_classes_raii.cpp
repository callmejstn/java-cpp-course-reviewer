// Module 04: OOP — Classes, Encapsulation, Const Methods, RAII & Rule of Five.
// Build & Run: g++ -std=c++20 -Wall -Wextra -g m04_oop_classes_raii.cpp -o m04_oop_classes_raii && ./m04_oop_classes_raii

#include <algorithm>
#include <cstddef>
#include <iomanip>
#include <iostream>
#include <stdexcept>
#include <string>
#include <utility>

class BankAccount {
private:
    inline static int nextAccountNumber = 1001; // C++17 inline static member
    const int accountNumber;
    std::string owner;
    double balance;

public:
    BankAccount(std::string ownerName, double initialBalance = 0.0)
        : accountNumber(nextAccountNumber++),
          owner(std::move(ownerName)),
          balance(initialBalance) {
        if (owner.empty()) throw std::invalid_argument("Owner cannot be empty.");
        if (balance < 0.0) throw std::invalid_argument("Initial balance cannot be negative.");
    }

    // const member functions promise not to mutate the object
    int getAccountNumber() const { return accountNumber; }
    const std::string& getOwner() const { return owner; }
    double getBalance() const { return balance; }

    void deposit(double amount) {
        if (amount <= 0.0) throw std::invalid_argument("Deposit must be positive.");
        balance += amount;
    }

    bool withdraw(double amount) {
        if (amount <= 0.0 || amount > balance) return false;
        balance -= amount;
        return true;
    }

    static int getAccountsCreated() { return nextAccountNumber - 1001; }

    void print() const {
        std::cout << "Account #" << accountNumber << " (" << owner
                  << ") — Balance: $" << std::fixed << std::setprecision(2) << balance << "\n";
    }
};

// Demonstrates Rule of Five when manually owning a heap resource
// (In real projects, prefer Rule of Zero by using std::vector<int> instead!)
class IntBuffer {
private:
    std::size_t size_;
    int* data_;

public:
    explicit IntBuffer(std::size_t size, int fill = 0)
        : size_(size), data_(size ? new int[size] : nullptr) {
        std::fill_n(data_, size_, fill);
        std::cout << "  [IntBuffer ctor] size=" << size_ << "\n";
    }

    // 1. Destructor
    ~IntBuffer() {
        delete[] data_;
        std::cout << "  [IntBuffer dtor] freed size=" << size_ << "\n";
    }

    // 2. Copy constructor (deep copy)
    IntBuffer(const IntBuffer& other)
        : size_(other.size_), data_(other.size_ ? new int[other.size_] : nullptr) {
        std::copy_n(other.data_, size_, data_);
        std::cout << "  [IntBuffer copy ctor] deep copied size=" << size_ << "\n";
    }

    // 3. Copy assignment operator
    IntBuffer& operator=(const IntBuffer& other) {
        if (this == &other) return *this;
        int* newData = other.size_ ? new int[other.size_] : nullptr;
        std::copy_n(other.data_, other.size_, newData);
        delete[] data_;
        data_ = newData;
        size_ = other.size_;
        std::cout << "  [IntBuffer copy assign]\n";
        return *this;
    }

    // 4. Move constructor (steals pointer in O(1))
    IntBuffer(IntBuffer&& other) noexcept
        : size_(other.size_), data_(other.data_) {
        other.size_ = 0;
        other.data_ = nullptr;
        std::cout << "  [IntBuffer move ctor] stole buffer\n";
    }

    // 5. Move assignment operator
    IntBuffer& operator=(IntBuffer&& other) noexcept {
        if (this == &other) return *this;
        delete[] data_;
        size_ = other.size_;
        data_ = other.data_;
        other.size_ = 0;
        other.data_ = nullptr;
        std::cout << "  [IntBuffer move assign]\n";
        return *this;
    }

    int& operator[](std::size_t idx) { return data_[idx]; }
    std::size_t size() const { return size_; }
};

int main() {
    std::cout << "=== Module 04: OOP — Classes & RAII (C++20) ===\n\n";

    BankAccount a1("Maya", 500.0);
    BankAccount a2("Liam");
    a1.deposit(150.0);
    a1.withdraw(200.0);
    a1.print();
    a2.print();
    std::cout << "Total accounts created: " << BankAccount::getAccountsCreated() << "\n\n";

    std::cout << "Rule of Five demo:\n";
    IntBuffer b1(3, 7);
    IntBuffer b2 = b1;              // Calls copy constructor (deep copy)
    b1[0] = 99;
    std::cout << "  b1[0]=" << b1[0] << ", b2[0]=" << b2[0] << " (independent!)\n";
    IntBuffer b3 = std::move(b1);   // Calls move constructor (no allocation!)
    std::cout << "  b3.size()=" << b3.size() << ", moved-from b1.size()=" << b1.size() << "\n";
    return 0;
}
