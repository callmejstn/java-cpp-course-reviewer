# Java & C++ Practice Workbook (16 Challenges)

Solve each challenge in **both Java and C++** to lock in the syntax and conceptual differences across the Full CS Track. Reference solutions for every exercise are built right into the **Curriculum** tab of `reviewer-app/index.html`.

---

## Module 01 — Fundamentals & Types

### Exercise 1.1: Temperature Converter (`Easy`)
- **Prompt**: Convert a Celsius value (`double`) into Fahrenheit and Kelvin, printing both rounded to 2 decimal places.
- **Sample Input**: `36.6`
- **Expected Output**: `Fahrenheit: 97.88 | Kelvin: 309.75`
- **Hint**: Avoid integer division `9 / 5` (which evaluates to `1`). Use `9.0 / 5.0`.
- **Java / C++ Tip**: Java uses `System.out.printf("%.2f", val)`; C++ uses `std::fixed << std::setprecision(2)`.

### Exercise 1.2: Safe Integer Division & Type Audit (`Easy`)
- **Prompt**: Given two integers `a` and `b`, print the integer quotient, the exact decimal quotient, and the remainder. Reject division by zero cleanly.
- **Sample Input**: `a = 17, b = 5`
- **Expected Output**: `intDiv=3, exactDiv=3.40, remainder=2`
- **Hint**: Cast one operand before dividing: `(double) a / b` in Java, `static_cast<double>(a) / b` in C++.
- **Java / C++ Tip**: Compare `String` values with `.equals()` in Java and `==` in C++.

---

## Module 02 — Control Flow, Functions & Recursion

### Exercise 2.1: FizzBuzz with Modern Branching (`Easy`)
- **Prompt**: Write a function that returns `"Fizz"` for multiples of 3, `"Buzz"` for multiples of 5, `"FizzBuzz"` for multiples of both, or the number as a string otherwise. Print results for `1..20`.
- **Sample Output**: `1, 2, Fizz, 4, Buzz, ..., 14, FizzBuzz`
- **Hint**: Check divisibility by `15` (both 3 and 5) first so it isn't shadowed by the `3` or `5` branch.
- **Java / C++ Tip**: `Integer.toString(n)` in Java vs `std::to_string(n)` in C++.

### Exercise 2.2: Swap Two Integers & Recursive Power (`Medium`)
- **Prompt**: Implement `power(base, exp)` recursively (handling `exp == 0` -> `1`), AND attempt to write a `swap(a, b)` function in both languages. Notice how C++ references (`int&`) make `swap` trivial while Java requires wrapping values or mutating an array.
- **Sample Input**: `power(2, 10)` -> `1024`; `swap(x=3, y=9)` -> `x=9, y=3`
- **Hint**: Use exponentiation by squaring (`O(log exp)`) as a bonus stretch goal.
- **Java / C++ Tip**: Java is always pass-by-value; C++ supports explicit pass-by-reference (`T&`).

---

## Module 03 — Arrays, Strings, Pointers & Memory

### Exercise 3.1: Palindrome Checker (`Easy`)
- **Prompt**: Return `true` if a string reads the same forward and backward, ignoring case and non-alphanumeric characters.
- **Sample Input**: `"A man, a plan, a canal: Panama"`
- **Expected Output**: `true`
- **Hint**: Use two pointers `left` and `right` moving inward.
- **Java / C++ Tip**: Use `Character.isLetterOrDigit` / `Character.toLowerCase` in Java; `std::isalnum` / `std::tolower` with `static_cast<unsigned char>(c)` in C++.

### Exercise 3.2: Reverse an Array In Place (`Medium`)
- **Prompt**: Reverse the elements of an array in place using `O(1)` extra space.
- **Sample Input**: `[1, 2, 3, 4, 5]`
- **Expected Output**: `[5, 4, 3, 2, 1]`
- **Hint**: Swap `arr[l]` with `arr[r]` while `l < r`.
- **Java / C++ Tip**: In C++, try writing it once with indices and once with pointer arithmetic (`*l` and `*r`).

---

## Module 04 — OOP: Classes, Encapsulation & RAII

### Exercise 4.1: Rectangle Class with Validation (`Easy`)
- **Prompt**: Design a `Rectangle` class with private `width` and `height` fields that reject non-positive values, plus `area()`, `perimeter()`, and `scale(factor)` methods.
- **Sample Input**: `Rectangle(3, 4)` scaled by `2`
- **Expected Output**: `area=48.00, perimeter=28.00`
- **Hint**: Call validation logic from both the constructor and setters so invariants can never be broken.
- **Java / C++ Tip**: Mark `area()` and `perimeter()` as `const` in C++.

### Exercise 4.2: Counter with Static Tracking & Resource Lifetime (`Medium`)
- **Prompt**: Build a `ScopedTimer` or `TrackedObject` class that assigns each instance a unique ID from a `static` counter and counts how many objects are currently alive.
- **Sample Output**: Creating 2 objects yields `live=2`; leaving a block in C++ immediately drops `live` to `1`.
- **Hint**: In C++, increment in the constructor and decrement in the destructor (`~TrackedObject()`).
- **Java / C++ Tip**: C++ destructors run deterministically on scope exit; Java garbage collection is non-deterministic (use `AutoCloseable` + `try-with-resources` for deterministic cleanup).

---

## Module 05 — OOP: Inheritance & Polymorphism

### Exercise 5.1: Payroll Hierarchy (`Medium`)
- **Prompt**: Create an abstract `Employee` base class with `calculatePay()`. Subclass `SalariedEmployee` (fixed weekly pay) and `HourlyEmployee` (`rate * hours` with `1.5x` overtime above 40 hours). Total the payroll polymorphically over a mixed collection.
- **Sample Input**: `Salaried(1200)`, `Hourly(25, 45)`
- **Expected Output**: `1200.00 + 1187.50 = 2387.50`
- **Hint**: Never store polymorphic C++ objects directly in `std::vector<Employee>` — that triggers object slicing. Use `std::vector<std::unique_ptr<Employee>>`.
- **Java / C++ Tip**: Don't forget `virtual ~Employee() = default;` on every C++ polymorphic base class.

### Exercise 5.2: Notification Interface / Pure Virtual Contract (`Medium`)
- **Prompt**: Define a `Notifier` contract with `send(message)` implemented by `EmailNotifier` and `SmsNotifier`. Write a helper `broadcast(notifiers, msg)` that notifies all targets without knowing their concrete types.
- **Hint**: In Java use an `interface`; in C++ use an abstract class with only pure virtual methods.
- **Java / C++ Tip**: Always annotate overridden methods with `@Override` (Java) or `override` (C++) so the compiler catches signature typos.

---

## Module 06 — Generics / Templates & Collections / STL

### Exercise 6.1: Two Sum in `O(n)` (`Medium`)
- **Prompt**: Given an integer array and a `target`, return the indices of two distinct elements summing to `target`.
- **Sample Input**: `nums = [2, 7, 11, 15], target = 9`
- **Expected Output**: `[0, 1]`
- **Hint**: Store each seen number's index in a hash map (`HashMap` / `std::unordered_map`). Before inserting `nums[i]`, check if `target - nums[i]` is already present.
- **Java / C++ Tip**: Beware of C++ `map[key]` default-inserting missing keys; use `map.find(complement)` or `contains()`.

### Exercise 6.2: Generic Pair Swap & Top-K Elements (`Medium`)
- **Prompt**: Write a generic `Pair<A, B>` helper that returns a swapped `Pair<B, A>`, and use a min-heap (`PriorityQueue` / `std::priority_queue`) to find the `k` largest numbers in a list.
- **Sample Input**: `nums = [4, 1, 7, 3, 9, 2], k = 2`
- **Expected Output**: `[7, 9]`
- **Hint**: Keep the heap size capped at `k`. Whenever size exceeds `k`, pop the smallest element.
- **Java / C++ Tip**: Java's `PriorityQueue` is a **min-heap** by default; C++'s `std::priority_queue` is a **max-heap** by default (pass `std::greater<int>` for a min-heap).

---

## Module 07 — Exceptions & File I/O

### Exercise 7.1: CSV Grade Aggregator (`Medium`)
- **Prompt**: Write a CSV file containing student names and scores, read it back line by line, compute the class average, and gracefully skip malformed lines without crashing.
- **Sample Input**: `Maya,92`, `BadRow,abc`, `Liam,84`
- **Expected Output**: `Average: 88.00 (skipped 1 invalid row)`
- **Hint**: Wrap integer parsing inside a `try/catch` block for each row.
- **Java / C++ Tip**: Use `try-with-resources` (Java) and RAII `std::ifstream` (C++) so file handles always close even when exceptions are thrown.

### Exercise 7.2: Custom Domain Exception (`Easy`)
- **Prompt**: Create a `NegativeAmountException` / `NegativeAmountError` and throw it when withdrawing or depositing a negative value in a banking helper.
- **Hint**: Include the offending amount in the exception message for clear debugging.
- **Java / C++ Tip**: Catch exceptions by `const ExceptionType&` in C++ to prevent object slicing and unnecessary copies.

---

## Module 08 — Data Structures & Algorithms

### Exercise 8.1: Balanced Parentheses Validator (`Medium`)
- **Prompt**: Return `true` if a string containing `()[]{}` has properly matched and nested brackets.
- **Sample Input**: `"{[()]}"` -> `true`; `"{[(])}"` -> `false`
- **Hint**: Push opening brackets onto a stack; on each closing bracket, verify the stack is non-empty and the top matches.
- **Java / C++ Tip**: Use `ArrayDeque` (Java) and `std::stack` (C++).

### Exercise 8.2: Number of Islands (Grid BFS/DFS) (`Hard`)
- **Prompt**: Given a 2D grid of `'1'` (land) and `'0'` (water), count the number of connected islands (4-directional adjacency).
- **Sample Input**: `[['1','1','0'],['1','0','0'],['0','0','1']]`
- **Expected Output**: `2`
- **Hint**: Iterate every cell; when you hit unvisited `'1'`, increment the count and run DFS/BFS to mark the entire connected island visited.
- **Java / C++ Tip**: Mutating visited cells to `'0'` (or keeping a `visited` grid) prevents infinite cycles and runs in `O(R * C)` time.
