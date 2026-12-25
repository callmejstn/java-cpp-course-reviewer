/**
 * Module 05: OOP — Inheritance, Abstract Classes, Interfaces, and Polymorphism.
 * Run: javac M05_OOP_InheritancePolymorphism.java && java M05_OOP_InheritancePolymorphism
 */
public class M05_OOP_InheritancePolymorphism {

    interface Drawable {
        void draw();
    }

    abstract static class Shape implements Drawable {
        private final String color;

        protected Shape(String color) {
            this.color = color;
        }

        public String getColor() {
            return color;
        }

        public abstract double area();
        public abstract double perimeter();

        @Override
        public String toString() {
            return String.format("%s %s (area=%.2f, perimeter=%.2f)",
                    color, getClass().getSimpleName(), area(), perimeter());
        }
    }

    static class Circle extends Shape {
        private final double radius;

        public Circle(String color, double radius) {
            super(color);
            this.radius = radius;
        }

        public double getRadius() { return radius; }

        @Override
        public double area() {
            return Math.PI * radius * radius;
        }

        @Override
        public double perimeter() {
            return 2 * Math.PI * radius;
        }

        @Override
        public void draw() {
            System.out.println("Drawing a " + getColor() + " circle with r=" + radius);
        }
    }

    static class Rectangle extends Shape {
        private final double width;
        private final double height;

        public Rectangle(String color, double width, double height) {
            super(color);
            this.width = width;
            this.height = height;
        }

        @Override
        public double area() {
            return width * height;
        }

        @Override
        public double perimeter() {
            return 2 * (width + height);
        }

        @Override
        public void draw() {
            System.out.println("Drawing a " + getColor() + " rectangle " + width + "x" + height);
        }
    }

    public static void main(String[] args) {
        System.out.println("=== Module 05: Inheritance & Polymorphism ===\n");

        // Runtime polymorphism: methods dispatch dynamically based on the actual object type
        Shape[] canvas = {
            new Circle("Crimson", 3.0),
            new Rectangle("Cobalt", 4.0, 6.0),
            new Circle("Emerald", 2.5)
        };

        double totalArea = 0;
        for (Shape shape : canvas) {
            shape.draw();
            System.out.println("  -> " + shape);
            totalArea += shape.area();

            // Modern Java instanceof pattern matching (Java 16+)
            if (shape instanceof Circle c) {
                System.out.printf("     (diameter = %.2f)%n", c.getRadius() * 2);
            }
        }
        System.out.printf("%nTotal canvas area: %.2f%n", totalArea);
    }
}
