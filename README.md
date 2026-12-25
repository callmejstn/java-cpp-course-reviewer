# DualTrack CS — Java & C++ Full Course Reviewer (VS Code Workspace)

**Live Online Reviewer:** [https://callmejstn.github.io/java-cpp-course-reviewer/](https://callmejstn.github.io/java-cpp-course-reviewer/)

A complete, self-contained **8-module Full CS Track** reviewer covering **Java** and **C++** side by side — from fundamentals and memory models through OOP, generics/templates, collections/STL, exceptions, file I/O, and core data structures & algorithms.

Designed to work directly inside **Visual Studio Code**, with an **interactive zero-dependency web reviewer** that runs right from disk (`file://`) or via VS Code Live Server.

## Course Track (8 Modules)

| # | Module | Java File | C++ File |
|---|---|---|---|
| 1 | Fundamentals & Types | `java/M01_Fundamentals.java` | `cpp/m01_fundamentals.cpp` |
| 2 | Control Flow, Functions & Recursion | `java/M02_ControlFlowAndFunctions.java` | `cpp/m02_control_flow_functions.cpp` |
| 3 | Arrays, Strings, Pointers & Memory | `java/M03_ArraysStringsAndMemory.java` | `cpp/m03_arrays_memory_pointers.cpp` |
| 4 | OOP: Classes, Encapsulation & RAII | `java/M04_OOP_ClassesEncapsulation.java` | `cpp/m04_oop_classes_raii.cpp` |
| 5 | OOP: Inheritance & Polymorphism | `java/M05_OOP_InheritancePolymorphism.java` | `cpp/m05_oop_inheritance_polymorphism.cpp` |
| 6 | Generics / Templates & Collections / STL | `java/M06_GenericsAndCollections.java` | `cpp/m06_templates_stl.cpp` |
| 7 | Exceptions & File I/O | `java/M07_ExceptionsAndFileIO.java` | `cpp/m07_exceptions_file_io.cpp` |
| 8 | Data Structures & Algorithms | `java/M08_DataStructuresAlgorithms.java` | `cpp/m08_data_structures_algorithms.cpp` |

## Workspace Structure

```text
java-cpp-course-reviewer/
├── .vscode/
│   ├── c_cpp_properties.json   # IntelliSense configured for MSYS2 UCRT64 g++ (C++20)
│   ├── extensions.json         # Recommended Java, C++, and Live Server extensions
│   ├── launch.json             # F5 debugging for both Java and C++ (GDB)
│   ├── settings.json           # Editor defaults, C++20 standard, hides .class clutter
│   └── tasks.json              # Ctrl+Shift+B build/run tasks for active file
├── java/                       # 8 standalone runnable Java programs (default package)
├── cpp/                        # 8 standalone runnable C++20 programs (standard headers only)
├── exercises/
│   └── PRACTICE_WORKBOOK.md    # 16 coding challenges (2 per module) with hints & tips
├── reviewer-app/               # Interactive web reviewer (no install or build step needed)
│   ├── index.html              # Double-click to open directly in any browser
│   ├── styles.css              # Responsive Technical Reference Manual UI + print CSS
│   ├── app.js                  # Routing, syntax highlighter, quiz, flashcards, search
│   └── data/                   # Curriculum, diff matrix, 40 quizzes, 40 flashcards, setup
├── SETUP_VSCODE_GUIDE.md       # Step-by-step Java & C++ setup guide (Win/macOS/Linux)
└── README.md                   # This file
```

## Quick Start

### 1. Open this folder in VS Code
Open a terminal in this directory and run:

```powershell
code .
```

Or in VS Code: **File → Open Folder…** and select `java-cpp-course-reviewer`. When prompted, click **Install** to add the recommended extensions from `.vscode/extensions.json`.

### 2. Launch the Interactive Web Reviewer (works immediately)
You can open the reviewer right now — **no Node server, no npm install, no build step required**:
- Double-click `reviewer-app/index.html` in File Explorer, **or**
- Open `reviewer-app/index.html` in VS Code and click **Go Live** (if Live Server is installed).

Inside the web app you get:
- **Curriculum (8 modules):** Dual-language Split Code Bench (`Java | Split | C++`), pitfalls, inline **3-question Quick Checks**, and expandable exercise solutions.
- **Java vs C++ Diff**: 16-row side-by-side comparison matrix.
- **Quiz Lab**: **80 exam-style questions** (10 per module with Concept, Trace Output & Spot-the-Bug types), **Timed Exam Simulator** (15 / 25 / 40 Qs with countdown timer, flag-for-review, and per-module breakdown), and **24 fill-in-the-blank syntax drills**.
- **Flashcards**: 40 active-recall flip cards (`Space` to flip, `←`/`→` to navigate, mastery tracking).
- **VS Code Setup**: OS-tabbed setup guide with copyable commands and a persisted readiness checklist.
- **Cheat Sheet**: Printable Big-O, Collections/STL, OOP, and I/O quick reference (`Ctrl+P` / Print button).

### 3. Set up Java & C++ compilers to run the code files
Follow **[SETUP_VSCODE_GUIDE.md](SETUP_VSCODE_GUIDE.md)** to install **JDK 21 LTS** and **MSYS2 MinGW-w64 (`g++` + `gdb`)**.

Once installed, open any file in `java/` or `cpp/` in VS Code:
- **Run Java**: Click the **Run** CodeLens button above `main`, press **`F5`**, or press **`Ctrl+Shift+B`** and pick **`Java: Compile & Run Active File`**.
- **Run C++**: Press **`Ctrl+Shift+B`** and pick **`C++: Build & Run Active File`** (uses `g++ -std=c++20 -Wall -Wextra -g`).
- **Debug C++**: Set a breakpoint by clicking the gutter next to a line number and press **`F5`** (`C++: Debug Active File (GDB)`).

> **Tip**: All progress in the web reviewer (completed modules, quiz accuracy, flashcard status, setup checklist) is automatically saved in your browser's `localStorage`.
