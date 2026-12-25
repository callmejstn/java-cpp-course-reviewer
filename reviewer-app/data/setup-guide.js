window.CourseReviewerData = window.CourseReviewerData || {};

window.CourseReviewerData.setupGuide = {
    platforms: {
        windows: [
            {
                step: 1,
                title: "Install Java (Eclipse Temurin JDK 21 LTS)",
                summary: "Install via winget in PowerShell (fastest), or download the Windows x64 .msi from adoptium.net and enable 'Add to PATH' and 'Set JAVA_HOME'.",
                code: "winget install EclipseAdoptium.Temurin.21.JDK",
                verifyLabel: "Verify in a NEW PowerShell or VS Code terminal:",
                verify: "java -version\njavac -version\necho $env:JAVA_HOME"
            },
            {
                step: 2,
                title: "Install MSYS2 (for modern C++20 g++ & gdb)",
                summary: "Install MSYS2 to the default path C:\\msys64 (no spaces in the path).",
                code: "winget install MSYS2.MSYS2",
                verifyLabel: "Then open the 'MSYS2 UCRT64' Start Menu terminal and run:",
                verify: "pacman -S --needed base-devel mingw-w64-ucrt-x86_64-toolchain"
            },
            {
                step: 3,
                title: "Add C:\\msys64\\ucrt64\\bin to Windows PATH",
                summary: "Press Win, search 'Edit the system environment variables' -> Environment Variables -> select Path -> Edit -> New -> paste C:\\msys64\\ucrt64\\bin -> click OK on all dialogs.",
                code: "C:\\msys64\\ucrt64\\bin",
                verifyLabel: "Close and reopen VS Code, then verify in terminal:",
                verify: "g++ --version\ngdb --version"
            },
            {
                step: 4,
                title: "Install VS Code extensions",
                summary: "When opening this workspace folder, VS Code prompts to install recommended extensions automatically — or run these commands:",
                code: "code --install-extension vscjava.vscode-java-pack\ncode --install-extension ms-vscode.cpptools-extension-pack\ncode --install-extension ritwickdey.LiveServer",
                verifyLabel: "Run your first files in this workspace:",
                verify: "javac java/M01_Fundamentals.java && java -cp java M01_Fundamentals\ng++ -std=c++20 -Wall -Wextra -g cpp/m01_fundamentals.cpp -o cpp/m01_fundamentals.exe"
            }
        ],
        macos: [
            {
                step: 1,
                title: "Install Java (Temurin JDK 21 via Homebrew)",
                summary: "Use Homebrew cask to install the LTS JDK 21 cleanly.",
                code: "brew install --cask temurin@21",
                verifyLabel: "Verify Java installation:",
                verify: "java -version\njavac -version"
            },
            {
                step: 2,
                title: "Install C++ compiler (Xcode Command Line Tools)",
                summary: "Installs Apple clang++ and make. Optionally run 'brew install gcc' if you specifically want GNU g++.",
                code: "xcode-select --install",
                verifyLabel: "Verify compiler:",
                verify: "clang++ --version"
            },
            {
                step: 3,
                title: "Install VS Code extensions",
                summary: "Install the Java and C/C++ packs (plus optional Live Server for the reviewer web app).",
                code: "code --install-extension vscjava.vscode-java-pack\ncode --install-extension ms-vscode.cpptools-extension-pack\ncode --install-extension ritwickdey.LiveServer",
                verifyLabel: "Run a test file (macOS uses no .exe suffix):",
                verify: "javac java/M01_Fundamentals.java && java -cp java M01_Fundamentals\nclang++ -std=c++20 -Wall -Wextra -g cpp/m01_fundamentals.cpp -o cpp/m01_fundamentals && ./cpp/m01_fundamentals"
            }
        ],
        linux: [
            {
                step: 1,
                title: "Install Java (OpenJDK 21)",
                summary: "Ubuntu/Debian package command (on Fedora use 'sudo dnf install java-21-openjdk-devel').",
                code: "sudo apt update\nsudo apt install -y openjdk-21-jdk",
                verifyLabel: "Verify Java installation:",
                verify: "java -version\njavac -version"
            },
            {
                step: 2,
                title: "Install C++20 toolchain (g++ & gdb)",
                summary: "build-essential installs g++, gcc, and make; gdb enables VS Code breakpoint debugging.",
                code: "sudo apt install -y build-essential gdb",
                verifyLabel: "Verify C++ toolchain:",
                verify: "g++ --version\ngdb --version"
            },
            {
                step: 3,
                title: "Install VS Code extensions",
                summary: "Remember to change compilerPath in .vscode/c_cpp_properties.json to /usr/bin/g++ and remove .exe suffixes in tasks.json/launch.json.",
                code: "code --install-extension vscjava.vscode-java-pack\ncode --install-extension ms-vscode.cpptools-extension-pack\ncode --install-extension ritwickdey.LiveServer",
                verifyLabel: "Compile & run quick check:",
                verify: "javac java/M01_Fundamentals.java && java -cp java M01_Fundamentals\ng++ -std=c++20 -Wall -Wextra -g cpp/m01_fundamentals.cpp -o cpp/m01_fundamentals && ./cpp/m01_fundamentals"
            }
        ]
    },
    shortcuts: [
        { keys: "Ctrl + Shift + B", action: "Open build tasks (compile & run active Java or C++ file)" },
        { keys: "F5", action: "Start debugging active file (GDB for C++, Java Debugger for Java)" },
        { keys: "F9", action: "Toggle red breakpoint on current line" },
        { keys: "F10 / F11", action: "Step Over / Step Into while debugging" },
        { keys: "Ctrl + `", action: "Toggle VS Code integrated terminal" },
        { keys: "Ctrl + Shift + X", action: "Open Extensions panel" }
    ],
    checklist: [
        { id: "jdk_installed", label: "JDK 21 installed ('java -version' and 'javac -version' both print 21.x)" },
        { id: "java_home", label: "JAVA_HOME environment variable points to your JDK folder" },
        { id: "cpp_installed", label: "C++20 compiler installed ('g++ --version' or 'clang++ --version' works)" },
        { id: "gdb_installed", label: "Debugger installed ('gdb --version' works for F5 C++ debugging)" },
        { id: "ext_java", label: "VS Code Extension Pack for Java (vscjava.vscode-java-pack) installed" },
        { id: "ext_cpp", label: "VS Code C/C++ Extension Pack (ms-vscode.cpptools-extension-pack) installed" },
        { id: "run_java", label: "Successfully ran java/M01_Fundamentals.java in VS Code" },
        { id: "run_cpp", label: "Successfully compiled and ran cpp/m01_fundamentals.cpp with C++20" }
    ],
    troubleshooting: [
        {
            issue: "'javac' or 'g++' is not recognized as an internal or external command",
            cause: "The compiler's bin directory is not on PATH, or VS Code was already open when you updated PATH.",
            fix: "Verify C:\\msys64\\ucrt64\\bin (for C++) and %JAVA_HOME%\\bin (for Java) are inside Path in Windows Environment Variables. Close ALL VS Code windows and reopen."
        },
        {
            issue: "Error: Could not find or load main class M01_Fundamentals",
            cause: "Filename does not match the public class name, or java was run without -cp pointing to the folder containing the .class file.",
            fix: "Ensure 'public class Foo' is saved in Foo.java. When launching from the workspace root, run: java -cp java M01_Fundamentals"
        },
        {
            issue: "std::getline() gets skipped immediately after std::cin >> x;",
            cause: "Formatted extraction (>>) leaves the trailing newline '\\n' in the input stream, which std::getline immediately consumes.",
            fix: "Add std::cin.ignore(std::numeric_limits<std::streamsize>::max(), '\\n'); (with #include <limits>) right after std::cin >> x;."
        },
        {
            issue: "Red squiggles on #include <iostream> or C++20 headers (<numbers>)",
            cause: "IntelliSense compilerPath points to an old compiler or missing path, or cppStandard is older than c++20.",
            fix: "Press Ctrl+Shift+P -> 'C/C++: Edit Configurations (UI)' and confirm compilerPath is C:/msys64/ucrt64/bin/g++.exe and C++ standard is c++20."
        },
        {
            issue: "Windows Defender blocks or slows newly compiled .exe files",
            cause: "Real-time antivirus scanning inspects freshly compiled unsigned executables.",
            fix: "Add the java-cpp-course-reviewer folder to Windows Security -> Virus & threat protection -> Manage settings -> Exclusions."
        },
        {
            issue: "F5 C++ debug fails with 'Unable to start debugging'",
            cause: "gdb.exe is missing from MSYS2 UCRT64 or miDebuggerPath in launch.json does not match your install folder.",
            fix: "Run 'pacman -S mingw-w64-ucrt-x86_64-gdb' inside MSYS2 UCRT64 and verify C:\\msys64\\ucrt64\\bin\\gdb.exe exists."
        }
    ]
};
