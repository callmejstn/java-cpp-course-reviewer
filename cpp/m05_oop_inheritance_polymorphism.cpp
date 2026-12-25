// Module 05: OOP — Inheritance, Pure Virtual Functions, Polymorphism & Slicing.
// Build & Run: g++ -std=c++20 -Wall -Wextra -g m05_oop_inheritance_polymorphism.cpp -o m05_oop_inheritance_polymorphism && ./m05_oop_inheritance_polymorphism

#include <cmath>
#include <iomanip>
#include <iostream>
#include <memory>
#include <numbers>
#include <string>
#include <vector>

// Abstract base class (contains at least one pure virtual function = 0)
class Shape {
protected:
    std::string color;

public:
    explicit Shape(std::string c) : color(std::move(c)) {}

    // Always give polymorphic base classes a virtual destructor!
    virtual ~Shape() = default;

    const std::string& getColor() const { return color; }
    virtual double area() const = 0;
    virtual double perimeter() const = 0;
    virtual void draw() const = 0;
};

class Circle : public Shape {
private:
    double radius;

public:
    Circle(std::string c, double r) : Shape(std::move(c)), radius(r) {}

    double area() const override {
        return std::numbers::pi * radius * radius;
    }

    double perimeter() const override {
        return 2.0 * std::numbers::pi * radius;
    }

    void draw() const override {
        std::cout << "Drawing a " << color << " circle (r=" << radius << ")\n";
    }
};

class Rectangle : public Shape {
private:
    double width;
    double height;

public:
    Rectangle(std::string c, double w, double h)
        : Shape(std::move(c)), width(w), height(h) {}

    double area() const override { return width * height; }
    double perimeter() const override { return 2.0 * (width + height); }

    void draw() const override {
        std::cout << "Drawing a " << color << " rectangle (" << width << "x" << height << ")\n";
    }
};

void printSummary(const Shape& s) {
    // Passing by const reference preserves dynamic dispatch (avoids object slicing)
    std::cout << std::fixed << std::setprecision(2)
              << "  -> area=" << s.area() << ", perimeter=" << s.perimeter() << "\n";
}

int main() {
    std::cout << "=== Module 05: Inheritance & Polymorphism (C++20) ===\n\n";

    // Store polymorphic objects via smart pointers (never by value, which slices!)
    std::vector<std::unique_ptr<Shape>> canvas;
    canvas.push_back(std::make_unique<Circle>("Crimson", 3.0));
    canvas.push_back(std::make_unique<Rectangle>("Cobalt", 4.0, 6.0));
    canvas.push_back(std::make_unique<Circle>("Emerald", 2.5));

    double totalArea = 0.0;
    for (const auto& shape : canvas) {
        shape->draw();
        printSummary(*shape);
        totalArea += shape->area();
    }
    std::cout << "\nTotal canvas area: " << std::fixed << std::setprecision(2)
              << totalArea << "\n";
    return 0;
}
