# Setting Up Java & C++ in Visual Studio Code

This guide walks you through installing the **Java JDK 21 (LTS)**, a **modern C++20 compiler (`g++`) with debugger (`gdb`)**, and configuring **VS Code** to compile, run, and debug every file in this workspace.

> **Current host note**: On Windows, if `java`, `javac`, or `g++` are not yet on your `PATH`, start with the **Windows** section below, then **restart VS Code** after updating `PATH`.

---

## Windows Setup (Recommended)

### Part 1 — Install Java (Eclipse Temurin JDK 21 LTS)

**Option A — Using `winget` (fastest, PowerShell)**
```powershell
winget install EclipseAdoptium.Temurin.21.JDK
```

**Option B — Using the graphical installer**
1. Visit [https://adoptium.net/](https://adoptium.net/) and download **Temurin 21 (LTS)** for **Windows x64 (.msi)**.
2. Run the installer.
3. On the **Custom Setup** screen, make sure these are set to **"Will be installed on local hard drive"**:
   - **Add to PATH**
   - **Set JAVA_HOME variable**
4. Finish the installer.

**Verify Java** (open a **new** PowerShell or VS Code terminal):
```powershell
java -version
javac -version
echo $env:JAVA_HOME
```
You should see version `21.x.x` for both `java` and `javac`, and a path like `C:\Program Files\Eclipse Adoptium\jdk-21...` for `JAVA_HOME`.

---

### Part 2 — Install C++ (MSYS2 + MinGW-w64 `g++` & `gdb`)

**Option A — Using `winget` (PowerShell)**
```powershell
winget install MSYS2.MSYS2
```

**Option B — Using the graphical installer**
1. Visit [https://www.msys2.org/](https://www.msys2.org/) and download the installer.
2. Install to the default folder: **`C:\msys64`** (do not choose a path with spaces).

**Install the C++20 toolchain inside MSYS2**
1. Open **MSYS2 UCRT64** from the Windows Start Menu *(specifically **UCRT64**, not MSYS)*.
2. Run:
   ```bash
   pacman -S --needed base-devel mingw-w64-ucrt-x86_64-toolchain
   ```
3. Press **Enter** to accept the default selection (`all`), then type **`Y`** to confirm.

**Add `g++` and `gdb` to your Windows `PATH`**
1. Press the **Windows key**, search **"Edit the system environment variables"**, and press **Enter**.
2. Click **Environment Variables…**
3. Under **User variables** (or **System variables**), select **`Path`** and click **Edit…**
4. Click **New** and add:
   ```text
   C:\msys64\ucrt64\bin
   ```
5. Click **OK** on all three dialogs.

**Verify C++** (open a **new** PowerShell or VS Code terminal):
```powershell
g++ --version
gdb --version
```
You should see GCC version information (e.g., `g++.exe (Rev...) 14.x.x` or newer) and GNU gdb version information.

---

## macOS Setup

### Part 1 — Install Java (JDK 21 LTS)
Using [Homebrew](https://brew.sh/):
```bash
brew install --cask temurin@21
java -version
javac -version
```

### Part 2 — Install C++ (`clang++` / Xcode Command Line Tools)
```bash
xcode-select --install
clang++ --version
```
*(Optional)* To use GNU `g++` instead of Apple Clang:
```bash
brew install gcc
```
Note: On macOS, update `.vscode/c_cpp_properties.json` and `.vscode/tasks.json` to use `clang++` (or `/opt/homebrew/bin/g++-14`) and remove the `.exe` suffix.

---

## Linux Setup (Ubuntu / Debian)

### Part 1 — Install Java (OpenJDK 21)
```bash
sudo apt update
sudo apt install -y openjdk-21-jdk
java -version
javac -version
```

### Part 2 — Install C++ (`g++` & `gdb`)
```bash
sudo apt install -y build-essential gdb
g++ --version
gdb --version
```
Note: On Linux, update `.vscode/c_cpp_properties.json` `compilerPath` to `/usr/bin/g++` and remove the `.exe` suffix in `.vscode/tasks.json` and `.vscode/launch.json`.

---

## Part 3 — Configure VS Code Extensions

When you open `java-cpp-course-reviewer` in VS Code, a notification in the bottom-right asks if you want to install the recommended extensions. Click **Install All**.

Or install them manually via the Extensions view (`Ctrl+Shift+X`) or terminal:
```powershell
code --install-extension vscjava.vscode-java-pack
code --install-extension ms-vscode.cpptools-extension-pack
code --install-extension ritwickdey.LiveServer
```

| Extension ID | Purpose |
|---|---|
| `vscjava.vscode-java-pack` | Java language support, IntelliSense, debugger, test runner |
| `ms-vscode.cpptools-extension-pack` | C/C++ IntelliSense, GDB debugging, CMake tools |
| `ritwickdey.LiveServer` | Optional one-click local server for `reviewer-app/index.html` |

---

## Part 4 — Running & Debugging Java and C++ in This Workspace

This workspace includes preconfigured `.vscode/tasks.json` and `.vscode/launch.json`.

### Running Java
1. Open any file in `java/` (for example `java/M01_Fundamentals.java`).
2. Use **any** of these three methods:
   - Click the **Run** CodeLens button that appears right above `public static void main`.
   - Press **`F5`** to run/debug using `Java: Launch Current File`.
   - Press **`Ctrl+Shift+B`** and choose **`Java: Compile & Run Active File`**.
3. Manual terminal equivalent:
   ```powershell
   javac java/M01_Fundamentals.java
   java -cp java M01_Fundamentals
   ```

### Running & Debugging C++
1. Open any file in `cpp/` (for example `cpp/m01_fundamentals.cpp`).
2. **Build & Run**: Press **`Ctrl+Shift+B`** and choose **`C++: Build & Run Active File`**.
   - Compiles with `g++ -std=c++20 -Wall -Wextra -g` and runs immediately in the integrated terminal.
3. **Debug with breakpoints**:
   - Click to the left of a line number to place a red breakpoint dot.
   - Press **`F5`** (`C++: Debug Active File (GDB)`).
   - Use **`F10`** (Step Over), **`F11`** (Step Into), **`F5`** (Continue), and inspect variables in the left Debug panel.
4. Manual terminal equivalent:
   ```powershell
   g++ -std=c++20 -Wall -Wextra -g cpp/m01_fundamentals.cpp -o cpp/m01_fundamentals.exe
   ./cpp/m01_fundamentals.exe
   ```

> **Tip**: This workspace uses `.vscode/settings.json` to automatically hide generated `*.class` files from the Explorer sidebar so your project tree stays clean.

---

## Part 5 — Troubleshooting Table

| Problem / Error | Cause | Fix |
|---|---|---|
| `'javac' is not recognized as an internal or external command` | JDK `bin` folder is not in `PATH`, or VS Code was open before installing JDK | Confirm `JAVA_HOME` is set and `%JAVA_HOME%\bin` is in `PATH`. Close **all** VS Code windows and reopen. |
| `'g++' is not recognized` | `C:\msys64\ucrt64\bin` was not added to Windows `PATH` | Add `C:\msys64\ucrt64\bin` to `Path` in Environment Variables, then restart VS Code completely. |
| `Error: Could not find or load main class` | Filename does not match the `public class` name, or classpath (`-cp`) is wrong | Ensure `public class Foo` is saved in `Foo.java`. When running from root, pass `-cp java Foo`. |
| `std::getline()` gets skipped after `std::cin >> x;` | Pressing Enter leaves a newline `\n` in the input buffer | Call `std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\n');` right after `std::cin >> x;`. |
| Windows Defender / antivirus blocks or slows newly built `.exe` | Real-time scanning flags freshly compiled unsigned binaries | Add your course folder (`java-cpp-course-reviewer`) as an exclusion in **Windows Security → Virus & threat protection → Exclusions**. |
| Red squiggles on `#include <iostream>` or C++20 features | IntelliSense cannot find `g++.exe` or uses an older standard | Confirm `C:/msys64/ucrt64/bin/g++.exe` exists, or press `Ctrl+Shift+P` → **C/C++: Edit Configurations (UI)** and set your exact compiler path and `c++20`. |
| `launch.json` debugger fails to start on Windows | `gdb.exe` missing from MSYS2 toolchain | In MSYS2 UCRT64 terminal run `pacman -S mingw-w64-ucrt-x86_64-gdb`. |
| Java files show package/project warnings | Standalone single-file folder without `pom.xml`/`build.gradle` | Normal for a study workspace — all files intentionally use the default package so each runs standalone. |
