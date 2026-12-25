(function () {
    "use strict";

    var STORAGE_KEY = "dualtrack_cs_state_v1";
    var DATA = window.CourseReviewerData || {
        modules: [],
        comparisons: [],
        quizzes: [],
        flashcards: [],
        setupGuide: { platforms: { windows: [], macos: [], linux: [] }, shortcuts: [], checklist: [], troubleshooting: [] }
    };

    var DEFAULT_STATE = {
        view: "curriculum",
        activeModuleId: DATA.modules[0] ? DATA.modules[0].id : "m1",
        completedModules: [],
        codeViewMode: "split",
        diffFilter: "All",
        quizFilter: "all",
        quizMissedIds: [],
        quizLastScore: null,
        cardFilter: "all",
        cardStatus: {},
        setupOs: "windows",
        setupChecklist: []
    };

    var state = loadState();

    // Transient session state (not persisted)
    var quizSession = {
        questions: [],
        index: 0,
        answers: {},
        finished: false,
        label: "Full bank"
    };

    var deckSession = {
        cards: [],
        index: 0,
        flipped: false
    };

    var toastTimer = null;

    // --- Persistence ---
    function loadState() {
        try {
            var raw = window.localStorage.getItem(STORAGE_KEY);
            if (!raw) return Object.assign({}, DEFAULT_STATE);
            var parsed = JSON.parse(raw);
            return Object.assign({}, DEFAULT_STATE, parsed);
        } catch (err) {
            return Object.assign({}, DEFAULT_STATE);
        }
    }

    function saveState() {
        try {
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (err) {
            // Ignore quota / privacy mode errors
        }
    }

    // --- Safe HTML & Deterministic Single-Pass Syntax Highlighter ---
    function escapeHtml(text) {
        return String(text == null ? "" : text)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    var JAVA_KEYWORDS = new Set([
        "abstract", "boolean", "break", "byte", "case", "catch", "char", "class",
        "continue", "default", "do", "double", "else", "enum", "extends", "false",
        "final", "finally", "float", "for", "if", "implements", "import", "instanceof",
        "int", "interface", "long", "new", "null", "package", "private", "protected",
        "public", "return", "short", "static", "super", "switch", "this", "throw",
        "throws", "true", "try", "var", "void", "while"
    ]);

    var CPP_KEYWORDS = new Set([
        "auto", "bool", "break", "case", "catch", "char", "class", "const", "constexpr",
        "continue", "default", "delete", "do", "double", "else", "explicit", "false",
        "float", "for", "if", "inline", "int", "long", "namespace", "new", "noexcept",
        "nullptr", "operator", "override", "private", "protected", "public", "return",
        "short", "sizeof", "static", "static_cast", "struct", "switch", "template",
        "this", "throw", "true", "try", "typename", "unsigned", "using", "virtual",
        "void", "while"
    ]);

    var COMMON_TYPES = new Set([
        "String", "StringBuilder", "System", "Object", "Integer", "Double", "Boolean",
        "Character", "Math", "Arrays", "List", "ArrayList", "Map", "HashMap", "TreeMap",
        "Set", "HashSet", "Queue", "Deque", "ArrayDeque", "PriorityQueue", "Path", "Files",
        "IOException", "Exception", "RuntimeException", "IllegalArgumentException",
        "AutoCloseable", "Shape", "Circle", "Rectangle", "BankAccount", "StudentTag",
        "Employee", "HourlyEmployee", "Notifier", "LinkedList", "BST", "Node",
        "std", "string", "vector", "array", "unordered_map", "unordered_set", "map",
        "deque", "queue", "stack", "priority_queue", "unique_ptr", "shared_ptr",
        "pair", "size_t", "ifstream", "ofstream", "istringstream", "runtime_error",
        "invalid_argument", "exception", "greater"
    ]);

    function highlightCode(rawCode, lang) {
        var escaped = escapeHtml(rawCode);
        var kwSet = lang === "cpp" ? CPP_KEYWORDS : JAVA_KEYWORDS;
        // Single-pass tokenizer over already HTML-escaped text so attributes never corrupt
        var tokenRe = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|&quot;(?:\\.|[^&]|&(?!quot;))*&quot;|&#39;(?:\\.|[^&]|&(?!#39;))*&#39;|^\s*#\w+|@\w+|\b\d+(?:\.\d+)?[fFlL]?\b|\b[A-Za-z_]\w*\b)/gm;

        return escaped.replace(tokenRe, function (match) {
            if (match.indexOf("//") === 0 || match.indexOf("/*") === 0) {
                return '<span class="tok-com">' + match + "</span>";
            }
            if (match.indexOf("&quot;") === 0 || match.indexOf("&#39;") === 0) {
                return '<span class="tok-str">' + match + "</span>";
            }
            if (match.charAt(0) === "@") {
                return '<span class="tok-ann">' + match + "</span>";
            }
            if (/^\s*#/.test(match)) {
                return '<span class="tok-pre">' + match + "</span>";
            }
            if (/^\d/.test(match)) {
                return '<span class="tok-num">' + match + "</span>";
            }
            if (kwSet.has(match)) {
                return '<span class="tok-kw">' + match + "</span>";
            }
            if (COMMON_TYPES.has(match)) {
                return '<span class="tok-typ">' + match + "</span>";
            }
            return match;
        });
    }

    // --- Utilities ---
    function showToast(msg) {
        var el = document.getElementById("toast");
        if (!el) return;
        el.textContent = msg;
        el.hidden = false;
        if (toastTimer) window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(function () {
            el.hidden = true;
        }, 2000);
    }

    function copyText(text, btnEl) {
        var done = function () {
            showToast("Copied to clipboard");
            if (btnEl) {
                var prev = btnEl.textContent;
                btnEl.textContent = "Copied";
                window.setTimeout(function () { btnEl.textContent = prev; }, 1400);
            }
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(done).catch(fallbackCopy);
        } else {
            fallbackCopy();
        }
        function fallbackCopy() {
            var ta = document.createElement("textarea");
            ta.value = text;
            ta.style.position = "fixed";
            ta.style.opacity = "0";
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand("copy"); } catch (e) {}
            document.body.removeChild(ta);
            done();
        }
    }

    function getModuleById(id) {
        return DATA.modules.find(function (m) { return m.id === id; }) || DATA.modules[0];
    }

    function shuffle(arr) {
        var copy = arr.slice();
        for (var i = copy.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var t = copy[i]; copy[i] = copy[j]; copy[j] = t;
        }
        return copy;
    }

    // --- Sidebar & Progress ---
    function updateSidebar() {
        var totalMod = DATA.modules.length || 1;
        var doneMod = state.completedModules.length;
        var totalCards = DATA.flashcards.length || 1;
        var knownCards = Object.keys(state.cardStatus).filter(function (id) {
            return state.cardStatus[id] === "known";
        }).length;

        var pct = Math.round(((doneMod / totalMod) * 0.6 + (knownCards / totalCards) * 0.4) * 100);
        document.getElementById("overall-pct").textContent = pct + "%";
        document.getElementById("overall-bar-fill").style.width = pct + "%";
        document.getElementById("overall-bar-track").setAttribute("aria-valuenow", String(pct));
        document.getElementById("metric-modules").textContent = doneMod + "/" + totalMod + " modules";
        document.getElementById("metric-cards").textContent = knownCards + "/" + totalCards + " cards";
        document.getElementById("metric-quiz").textContent = state.quizLastScore !== null
            ? "Quiz: " + state.quizLastScore + "%"
            : "Quiz: —";
        document.getElementById("mobile-progress-pill").textContent = doneMod + "/" + totalMod;

        document.querySelectorAll(".nav-btn").forEach(function (btn) {
            btn.classList.toggle("active", btn.dataset.view === state.view);
        });

        var list = document.getElementById("module-nav-list");
        list.innerHTML = DATA.modules.map(function (m) {
            var isDone = state.completedModules.indexOf(m.id) !== -1;
            var isActive = state.view === "curriculum" && state.activeModuleId === m.id;
            return '<li><button type="button" class="mod-link' + (isActive ? " active" : "") +
                '" data-module-id="' + escapeHtml(m.id) + '">' +
                '<span class="mod-num">' + m.number + '</span>' +
                '<span class="mod-title-trunc">' + escapeHtml(m.title) + '</span>' +
                '<span class="mod-dot' + (isDone ? " done" : "") + '" title="' + (isDone ? "Completed" : "Not completed") + '"></span>' +
                "</button></li>";
        }).join("");
    }

    function closeMobileDrawer() {
        var sidebar = document.getElementById("sidebar");
        var backdrop = document.getElementById("sidebar-backdrop");
        var toggle = document.getElementById("menu-toggle");
        sidebar.classList.remove("open");
        backdrop.hidden = true;
        toggle.setAttribute("aria-expanded", "false");
    }

    // --- Code Bench Helper ---
    function renderCodeBench(title, javaCode, cppCode, differences, mode) {
        var showJava = mode === "split" || mode === "java";
        var showCpp = mode === "split" || mode === "cpp";
        var gridCls = mode === "split" ? "code-grid" : "code-grid single";

        var html = '<section class="code-bench">';
        html += '<div class="code-bench-head">' +
            '<div class="code-bench-title">' + escapeHtml(title) + '</div>' +
            '<div class="segmented" role="group" aria-label="Code view mode">' +
            '<button type="button" data-code-mode="java" class="' + (mode === "java" ? "active" : "") + '">Java</button>' +
            '<button type="button" data-code-mode="split" class="' + (mode === "split" ? "active" : "") + '">Split</button>' +
            '<button type="button" data-code-mode="cpp" class="' + (mode === "cpp" ? "active" : "") + '">C++</button>' +
            '</div></div>';

        html += '<div class="' + gridCls + '">';
        if (showJava) {
            html += '<div class="code-pane">' +
                '<div class="code-pane-bar"><span class="lang-tag"><span class="lang-dot java"></span>Java 21</span>' +
                '<button type="button" class="copy-btn" data-copy-id="bench-java">Copy</button></div>' +
                '<pre class="code-block"><code>' + highlightCode(javaCode, "java") + '</code></pre></div>';
        }
        if (showCpp) {
            html += '<div class="code-pane">' +
                '<div class="code-pane-bar"><span class="lang-tag"><span class="lang-dot cpp"></span>C++20</span>' +
                '<button type="button" class="copy-btn" data-copy-id="bench-cpp">Copy</button></div>' +
                '<pre class="code-block"><code>' + highlightCode(cppCode, "cpp") + '</code></pre></div>';
        }
        html += "</div>";

        if (differences && differences.length) {
            html += '<div class="diff-notes"><strong>Key differences to remember</strong><ul class="clean-list">' +
                differences.map(function (d) { return "<li>" + escapeHtml(d) + "</li>"; }).join("") +
                "</ul></div>";
        }
        html += "</section>";
        return html;
    }

    // --- View Renderers ---
    function renderCurriculum() {
        var mod = getModuleById(state.activeModuleId);
        if (!mod) return "";
        var idx = DATA.modules.findIndex(function (m) { return m.id === mod.id; });
        var prevMod = idx > 0 ? DATA.modules[idx - 1] : null;
        var nextMod = idx < DATA.modules.length - 1 ? DATA.modules[idx + 1] : null;
        var isDone = state.completedModules.indexOf(mod.id) !== -1;

        var html = '<header class="view-header">' +
            '<h1>Module ' + mod.number + ': ' + escapeHtml(mod.title) + '</h1>' +
            '<p class="view-subtitle">' + escapeHtml(mod.subtitle) + '</p>' +
            '<div class="header-meta-row">' +
            '<span class="meta-chip">' + escapeHtml(mod.estimatedTime) + '</span>' +
            '<span class="meta-chip java">' + escapeHtml(mod.javaFile) + '</span>' +
            '<span class="meta-chip cpp">' + escapeHtml(mod.cppFile) + '</span>' +
            '<button type="button" id="toggle-complete-btn" class="btn ' + (isDone ? "btn-done" : "btn-primary") + '">' +
            (isDone ? "Completed" : "Mark module complete") + '</button>' +
            '</div></header>';

        html += '<section class="sheet"><h2>Overview &amp; learning objectives</h2>' +
            '<p>' + escapeHtml(mod.summary) + '</p>' +
            '<ul class="objectives-list">' +
            mod.learningObjectives.map(function (obj) { return "<li>" + escapeHtml(obj) + "</li>"; }).join("") +
            '</ul></section>';

        mod.sections.forEach(function (sec) {
            html += '<section class="sheet"><h2>' + escapeHtml(sec.heading) + '</h2>' +
                '<p>' + escapeHtml(sec.explanation) + '</p>' +
                '<ul class="clean-list">' +
                sec.keyPoints.map(function (pt) { return "<li>" + escapeHtml(pt) + "</li>"; }).join("") +
                '</ul>' +
                (sec.pitfall ? '<div class="pitfall-box"><strong>Exam pitfall:</strong> ' + escapeHtml(sec.pitfall) + '</div>' : '') +
                '</section>';
        });

        html += renderCodeBench(mod.codeCompare.title, mod.codeCompare.javaCode, mod.codeCompare.cppCode, mod.codeCompare.differences, state.codeViewMode);

        if (mod.complexityTable && mod.complexityTable.length) {
            html += '<div class="table-wrap"><table><thead><tr>' +
                '<th>Structure / Algorithm</th><th>Best / Access</th><th>Search / Worst</th><th>Space / Insert</th><th>Note</th>' +
                '</tr></thead><tbody>' +
                mod.complexityTable.map(function (row) {
                    return '<tr><td><strong>' + escapeHtml(row.ds) + '</strong></td>' +
                        '<td class="mono-cell">' + escapeHtml(row.access) + '</td>' +
                        '<td class="mono-cell">' + escapeHtml(row.search) + '</td>' +
                        '<td class="mono-cell">' + escapeHtml(row.insert) + '</td>' +
                        '<td>' + escapeHtml(row.note) + '</td></tr>';
                }).join("") +
                '</tbody></table></div>';
        }

        html += '<section class="sheet"><h2>Practice exercises</h2>' +
            '<p>Try implementing these inside VS Code in both Java and C++, then reveal the hint and reference solutions below.</p>';
        mod.exercises.forEach(function (ex) {
            var diffCls = ex.difficulty.toLowerCase();
            html += '<div class="exercise-card">' +
                '<div class="exercise-head"><span class="exercise-title">' + escapeHtml(ex.title) + '</span>' +
                '<span class="difficulty-badge ' + diffCls + '">' + escapeHtml(ex.difficulty) + '</span></div>' +
                '<p>' + escapeHtml(ex.prompt) + '</p>' +
                '<details class="disclosure"><summary>Show hint</summary>' +
                '<div class="disclosure-body">' + escapeHtml(ex.hint) + '</div></details>' +
                '<details class="disclosure"><summary>Show Java &amp; C++ reference solutions</summary>' +
                '<div class="disclosure-body"><div class="code-grid">' +
                '<div class="code-pane"><div class="code-pane-bar"><span class="lang-tag"><span class="lang-dot java"></span>Java</span></div>' +
                '<pre class="code-block"><code>' + highlightCode(ex.javaSolution, "java") + '</code></pre></div>' +
                '<div class="code-pane"><div class="code-pane-bar"><span class="lang-tag"><span class="lang-dot cpp"></span>C++20</span></div>' +
                '<pre class="code-block"><code>' + highlightCode(ex.cppSolution, "cpp") + '</code></pre></div>' +
                '</div></div></details></div>';
        });
        html += '</section>';

        html += '<div class="module-pager">' +
            '<div>' + (prevMod ? '<button type="button" class="btn" data-jump-mod="' + prevMod.id + '">Previous: Module ' + prevMod.number + '</button>' : '') + '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            '<button type="button" class="btn" data-quiz-mod="' + mod.id + '">Take module quiz</button>' +
            (nextMod ? '<button type="button" class="btn btn-primary" data-jump-mod="' + nextMod.id + '">Next: Module ' + nextMod.number + '</button>' : '') +
            '</div></div>';

        return html;
    }

    function renderDiffMatrix() {
        var categories = ["All", "Core", "Memory", "OOP", "STL / Collections", "Safety"];
        var rows = DATA.comparisons.filter(function (r) {
            return state.diffFilter === "All" || r.category === state.diffFilter;
        });

        var html = '<header class="view-header">' +
            '<h1>Java vs C++ Comparison Matrix</h1>' +
            '<p class="view-subtitle">Side-by-side reference of the 16 architectural, memory, OOP, and standard library differences most frequently tested in CS exams.</p>' +
            '</header>';

        html += '<div class="toolbar"><div class="segmented" role="group" aria-label="Filter comparison categories">' +
            categories.map(function (cat) {
                return '<button type="button" data-diff-cat="' + escapeHtml(cat) + '" class="' +
                    (state.diffFilter === cat ? "active" : "") + '">' + escapeHtml(cat) + '</button>';
            }).join("") +
            '</div></div>';

        html += '<div class="table-wrap"><table><thead><tr>' +
            '<th style="width:19%;">Concept</th>' +
            '<th class="th-java" style="width:31%;">Java 21</th>' +
            '<th class="th-cpp" style="width:31%;">C++20</th>' +
            '<th style="width:19%;">Takeaway</th>' +
            '</tr></thead><tbody>' +
            rows.map(function (r) {
                return '<tr><td><strong>' + escapeHtml(r.topic) + '</strong><br><span class="meta-chip" style="margin-top:4px;display:inline-block;">' + escapeHtml(r.category) + '</span></td>' +
                    '<td>' + escapeHtml(r.java) + '</td>' +
                    '<td>' + escapeHtml(r.cpp) + '</td>' +
                    '<td>' + escapeHtml(r.note) + '</td></tr>';
            }).join("") +
            '</tbody></table></div>';

        return html;
    }

    function startQuiz(filterKey) {
        state.quizFilter = filterKey;
        var pool = [];
        var label = "";

        if (filterKey === "all") {
            pool = DATA.quizzes.slice();
            label = "All 40 questions";
        } else if (filterKey === "mock20") {
            pool = shuffle(DATA.quizzes).slice(0, 20);
            label = "Mock exam (20 random)";
        } else if (filterKey === "missed") {
            pool = DATA.quizzes.filter(function (q) { return state.quizMissedIds.indexOf(q.id) !== -1; });
            label = "Retry missed questions";
        } else {
            var m = getModuleById(filterKey);
            pool = DATA.quizzes.filter(function (q) { return q.moduleId === filterKey; });
            label = "Module " + m.number + ": " + m.title;
        }

        quizSession = {
            questions: pool,
            index: 0,
            answers: {},
            finished: false,
            label: label
        };
        saveState();
    }

    function renderQuizLab() {
        if (!quizSession.questions.length && state.quizFilter !== "missed") {
            startQuiz(state.quizFilter || "all");
        }

        var html = '<header class="view-header">' +
            '<h1>Quiz Lab</h1>' +
            '<p class="view-subtitle">Test yourself on Java, C++, comparisons, and DSA with instant explanations. Missed questions are saved so you can retry them.</p>' +
            '</header>';

        html += '<div class="toolbar">' +
            '<label for="quiz-select" class="sr-only">Choose quiz set</label>' +
            '<select id="quiz-select">' +
            '<option value="all"' + (state.quizFilter === "all" ? " selected" : "") + '>All 40 questions</option>' +
            '<option value="mock20"' + (state.quizFilter === "mock20" ? " selected" : "") + '>Mock exam (20 random)</option>' +
            '<option value="missed"' + (state.quizFilter === "missed" ? " selected" : "") + '>Missed questions (' + state.quizMissedIds.length + ')</option>' +
            DATA.modules.map(function (m) {
                return '<option value="' + m.id + '"' + (state.quizFilter === m.id ? " selected" : "") + '>Module ' + m.number + ': ' + escapeHtml(m.title) + '</option>';
            }).join("") +
            '</select>' +
            '<button type="button" id="quiz-restart-btn" class="btn">Restart quiz</button>' +
            '</div>';

        if (!quizSession.questions.length) {
            html += '<section class="quiz-panel"><p>No missed questions right now. Choose another quiz set above to keep practicing.</p></section>';
            return html;
        }

        if (quizSession.finished) {
            var correctCount = 0;
            var missed = [];
            quizSession.questions.forEach(function (q) {
                if (quizSession.answers[q.id] === q.correctIndex) correctCount++;
                else missed.push(q);
            });
            var pct = Math.round((correctCount / quizSession.questions.length) * 100);
            html += '<section class="quiz-panel"><div class="score-summary">' +
                '<div class="meta-chip">' + escapeHtml(quizSession.label) + '</div>' +
                '<div class="score-big">' + pct + '%</div>' +
                '<p>' + correctCount + ' of ' + quizSession.questions.length + ' correct</p>' +
                '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:16px;">' +
                '<button type="button" id="quiz-restart-btn2" class="btn btn-primary">Try again</button>' +
                (missed.length ? '<button type="button" id="quiz-retry-missed-btn" class="btn">Retry ' + missed.length + ' missed</button>' : '') +
                '</div></div></section>';

            if (missed.length) {
                html += '<section class="sheet" style="margin-top:18px;"><h2>Review missed questions</h2>' +
                    missed.map(function (q) {
                        return '<div class="exercise-card"><strong>' + escapeHtml(q.question) + '</strong>' +
                            '<p style="margin-top:6px;"><strong>Correct answer:</strong> ' + escapeHtml(q.options[q.correctIndex]) + '</p>' +
                            '<p style="color:var(--muted);">' + escapeHtml(q.explanation) + '</p></div>';
                    }).join("") +
                    '</section>';
            }
            return html;
        }

        var q = quizSession.questions[quizSession.index];
        var chosen = quizSession.answers[q.id];
        var isAnswered = typeof chosen === "number";
        var langCls = q.language === "Java" ? "java" : (q.language === "C++" ? "cpp" : "");

        html += '<section class="quiz-panel">' +
            '<div class="quiz-meta">' +
            '<span>Question ' + (quizSession.index + 1) + ' of ' + quizSession.questions.length + '</span>' +
            '<span class="meta-chip ' + langCls + '">' + escapeHtml(q.language) + '</span>' +
            '</div>' +
            '<div class="progress-track" style="margin-bottom:18px;"><div class="progress-fill" style="width:' +
            Math.round(((quizSession.index + (isAnswered ? 1 : 0)) / quizSession.questions.length) * 100) + '%"></div></div>' +
            '<h2 class="quiz-q">' + escapeHtml(q.question) + '</h2>';

        if (q.code) {
            var codeLang = q.language === "C++" ? "cpp" : "java";
            html += '<div class="cmd-box"><pre><code>' + highlightCode(q.code, codeLang) + '</code></pre></div>';
        }

        html += '<div class="quiz-options">' +
            q.options.map(function (opt, i) {
                var cls = "quiz-opt";
                if (isAnswered) {
                    if (i === q.correctIndex) cls += " correct";
                    else if (i === chosen) cls += " wrong";
                }
                return '<button type="button" class="' + cls + '" data-quiz-opt="' + i + '"' + (isAnswered ? " disabled" : "") + '>' +
                    '<span class="opt-key">' + String.fromCharCode(65 + i) + '.</span>' +
                    '<span>' + escapeHtml(opt) + '</span></button>';
            }).join("") +
            '</div>';

        if (isAnswered) {
            var right = chosen === q.correctIndex;
            html += '<div class="quiz-feedback ' + (right ? "correct" : "wrong") + '">' +
                '<strong>' + (right ? "Correct." : "Not quite — correct answer is " + String.fromCharCode(65 + q.correctIndex) + ".") + '</strong> ' +
                escapeHtml(q.explanation) + '</div>';
        }

        html += '<div class="quiz-actions">' +
            '<button type="button" id="quiz-prev-btn" class="btn"' + (quizSession.index === 0 ? " disabled" : "") + '>Previous</button>' +
            '<button type="button" id="quiz-next-btn" class="btn btn-primary"' + (!isAnswered ? " disabled" : "") + '>' +
            (quizSession.index + 1 === quizSession.questions.length ? "Finish quiz" : "Next question") + '</button>' +
            '</div></section>';

        return html;
    }

    function buildDeck(filterKey, doShuffle) {
        state.cardFilter = filterKey;
        var cards = [];
        if (filterKey === "all") cards = DATA.flashcards.slice();
        else if (filterKey === "learning") {
            cards = DATA.flashcards.filter(function (c) { return state.cardStatus[c.id] !== "known"; });
        } else {
            cards = DATA.flashcards.filter(function (c) { return c.moduleId === filterKey; });
        }
        deckSession = {
            cards: doShuffle ? shuffle(cards) : cards,
            index: 0,
            flipped: false
        };
        saveState();
    }

    function renderFlashcards() {
        if (!deckSession.cards.length && state.cardFilter !== "learning") {
            buildDeck(state.cardFilter || "all", false);
        }

        var html = '<header class="view-header">' +
            '<h1>Flashcards</h1>' +
            '<p class="view-subtitle">Active-recall deck across all 8 modules. Click a card or press Space to flip, and use arrow keys to move through the deck.</p>' +
            '</header>';

        html += '<div class="toolbar">' +
            '<label for="card-select" class="sr-only">Filter flashcard deck</label>' +
            '<select id="card-select">' +
            '<option value="all"' + (state.cardFilter === "all" ? " selected" : "") + '>All 40 cards</option>' +
            '<option value="learning"' + (state.cardFilter === "learning" ? " selected" : "") + '>Still learning</option>' +
            DATA.modules.map(function (m) {
                return '<option value="' + m.id + '"' + (state.cardFilter === m.id ? " selected" : "") + '>Module ' + m.number + ': ' + escapeHtml(m.title) + '</option>';
            }).join("") +
            '</select>' +
            '<button type="button" id="deck-shuffle-btn" class="btn">Shuffle deck</button>' +
            '</div>';

        if (!deckSession.cards.length) {
            html += '<section class="sheet"><p>Every card in this filter is marked mastered. Switch to "All 40 cards" to review them again.</p></section>';
            return html;
        }

        var card = deckSession.cards[deckSession.index];
        var status = state.cardStatus[card.id] || "new";
        var tagCls = card.tag === "Java" ? "java" : (card.tag === "C++" ? "cpp" : "");

        html += '<div class="flashcard-stage">' +
            '<button type="button" id="active-flashcard" class="flashcard' + (deckSession.flipped ? " flipped" : "") + '" aria-label="Flip flashcard">' +
            '<div class="card-face card-front">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;">' +
            '<span class="meta-chip ' + tagCls + '">' + escapeHtml(card.tag) + '</span>' +
            '<span class="meta-chip">' + (status === "known" ? "Mastered" : "Review") + '</span></div>' +
            '<div class="card-prompt">' + escapeHtml(card.front) + '</div>' +
            '<div class="card-foot"><span>Card ' + (deckSession.index + 1) + ' of ' + deckSession.cards.length + '</span><span>Click or press Space to reveal</span></div>' +
            '</div>' +
            '<div class="card-face card-back">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;">' +
            '<span class="meta-chip ' + tagCls + '">Answer</span>' +
            '<span class="meta-chip">' + escapeHtml(card.moduleId.toUpperCase()) + '</span></div>' +
            '<div><div class="card-answer">' + escapeHtml(card.back) + '</div>' +
            (card.codeHint ? '<div class="card-hint-code">' + escapeHtml(card.codeHint) + '</div>' : '') + '</div>' +
            '<div class="card-foot"><span>Card ' + (deckSession.index + 1) + ' of ' + deckSession.cards.length + '</span><span>Mark your confidence below</span></div>' +
            '</div></button></div>';

        html += '<div class="flashcard-controls">' +
            '<div style="display:flex;gap:8px;">' +
            '<button type="button" id="card-prev-btn" class="btn">Previous</button>' +
            '<button type="button" id="card-next-btn" class="btn">Next</button>' +
            '</div>' +
            '<div style="display:flex;gap:8px;">' +
            '<button type="button" id="card-learning-btn" class="btn">Still learning</button>' +
            '<button type="button" id="card-known-btn" class="btn btn-done">Got it</button>' +
            '</div></div>' +
            '<p style="text-align:center;font-size:12.5px;color:var(--muted);margin-top:14px;">' +
            'Shortcuts: <span class="kbd">Space</span> flip · <span class="kbd">&larr;</span> / <span class="kbd">&rarr;</span> navigate</p>';

        return html;
    }

    function renderSetupGuide() {
        var guide = DATA.setupGuide;
        var os = state.setupOs || "windows";
        var steps = guide.platforms[os] || [];
        var checkedCount = state.setupChecklist.length;
        var totalChecks = guide.checklist.length;

        var html = '<header class="view-header">' +
            '<h1>VS Code Setup Guide (Java &amp; C++)</h1>' +
            '<p class="view-subtitle">Install JDK 21 and a C++20 compiler with GDB so you can compile, run, and step-debug every file in java/ and cpp/ inside VS Code.</p>' +
            '</header>';

        html += '<div class="toolbar"><div class="segmented" role="group" aria-label="Operating system">' +
            '<button type="button" data-setup-os="windows" class="' + (os === "windows" ? "active" : "") + '">Windows</button>' +
            '<button type="button" data-setup-os="macos" class="' + (os === "macos" ? "active" : "") + '">macOS</button>' +
            '<button type="button" data-setup-os="linux" class="' + (os === "linux" ? "active" : "") + '">Linux</button>' +
            '</div></div>';

        steps.forEach(function (st, idx) {
            html += '<section class="setup-step">' +
                '<div class="setup-step-head"><span class="step-badge">' + st.step + '</span><h3>' + escapeHtml(st.title) + '</h3></div>' +
                '<p>' + escapeHtml(st.summary) + '</p>' +
                '<div class="cmd-box"><div class="code-pane-bar"><span>Command / Path</span>' +
                '<button type="button" class="copy-btn" data-copy-raw="' + escapeHtml(st.code) + '">Copy</button></div>' +
                '<pre><code>' + escapeHtml(st.code) + '</code></pre></div>' +
                (st.verify ? '<p style="margin-top:10px;font-size:13.5px;color:var(--muted);">' + escapeHtml(st.verifyLabel) + '</p>' +
                '<div class="cmd-box"><div class="code-pane-bar"><span>Verify</span>' +
                '<button type="button" class="copy-btn" data-copy-raw="' + escapeHtml(st.verify) + '">Copy</button></div>' +
                '<pre><code>' + escapeHtml(st.verify) + '</code></pre></div>' : '') +
                '</section>';
        });

        html += '<section class="sheet"><h2>Readiness checklist (' + checkedCount + '/' + totalChecks + ')</h2>' +
            '<div class="progress-track" style="margin-bottom:10px;"><div class="progress-fill" style="width:' +
            Math.round((checkedCount / (totalChecks || 1)) * 100) + '%"></div></div>' +
            guide.checklist.map(function (item) {
                var isChecked = state.setupChecklist.indexOf(item.id) !== -1;
                return '<label class="checklist-item' + (isChecked ? " checked" : "") + '">' +
                    '<input type="checkbox" data-check-id="' + escapeHtml(item.id) + '"' + (isChecked ? " checked" : "") + '>' +
                    '<span>' + escapeHtml(item.label) + '</span></label>';
            }).join("") +
            '</section>';

        html += '<div class="table-wrap"><table><thead><tr><th style="width:28%;">VS Code Shortcut</th><th>Action in this workspace</th></tr></thead><tbody>' +
            guide.shortcuts.map(function (sc) {
                return '<tr><td class="mono-cell"><span class="kbd">' + escapeHtml(sc.keys) + '</span></td><td>' + escapeHtml(sc.action) + '</td></tr>';
            }).join("") +
            '</tbody></table></div>';

        html += '<section class="sheet"><h2>Troubleshooting</h2>' +
            guide.troubleshooting.map(function (t) {
                return '<details class="disclosure"><summary>' + escapeHtml(t.issue) + '</summary>' +
                    '<div class="disclosure-body"><p><strong>Cause:</strong> ' + escapeHtml(t.cause) + '</p>' +
                    '<p><strong>Fix:</strong> ' + escapeHtml(t.fix) + '</p></div></details>';
            }).join("") +
            '</section>';

        return html;
    }

    function renderCheatSheet() {
        var html = '<header class="view-header">' +
            '<h1>Quick Reference Cheat Sheet</h1>' +
            '<p class="view-subtitle">Condensed one-page review of Big-O complexities, Collections vs STL mappings, OOP keywords, and safe I/O patterns.</p>' +
            '<div class="header-meta-row no-print">' +
            '<button type="button" id="print-sheet-btn" class="btn btn-primary">Print / Save as PDF</button>' +
            '</div></header>';

        html += '<div class="table-wrap"><table><thead><tr>' +
            '<th>Data Structure / Algorithm</th><th>Lookup / Access</th><th>Worst Case</th><th>Space</th><th>Key Exam Note</th>' +
            '</tr></thead><tbody>' +
            '<tr><td>Array / std::vector</td><td class="mono-cell">O(1)</td><td class="mono-cell">O(n) insert mid</td><td class="mono-cell">O(n)</td><td>Contiguous, cache-friendly</td></tr>' +
            '<tr><td>HashMap / unordered_map</td><td class="mono-cell">O(1) avg</td><td class="mono-cell">O(n) collision</td><td class="mono-cell">O(n)</td><td>C++ [] inserts missing keys</td></tr>' +
            '<tr><td>TreeMap / std::map</td><td class="mono-cell">O(log n)</td><td class="mono-cell">O(log n)</td><td class="mono-cell">O(n)</td><td>Keys kept sorted</td></tr>' +
            '<tr><td>PriorityQueue / priority_queue</td><td class="mono-cell">O(1) peek</td><td class="mono-cell">O(log n) push/pop</td><td class="mono-cell">O(n)</td><td>Java = min-heap, C++ = max-heap</td></tr>' +
            '<tr><td>Binary Search</td><td class="mono-cell">O(log n)</td><td class="mono-cell">O(log n)</td><td class="mono-cell">O(1)</td><td>mid = lo + (hi - lo) / 2</td></tr>' +
            '<tr><td>Merge Sort</td><td class="mono-cell">O(n log n)</td><td class="mono-cell">O(n log n)</td><td class="mono-cell">O(n)</td><td>Stable divide-and-conquer</td></tr>' +
            '<tr><td>Quick Sort</td><td class="mono-cell">O(n log n) avg</td><td class="mono-cell">O(n^2)</td><td class="mono-cell">O(log n)</td><td>In-place, unstable</td></tr>' +
            '<tr><td>BFS / DFS</td><td class="mono-cell">O(V + E)</td><td class="mono-cell">O(V + E)</td><td class="mono-cell">O(V)</td><td>BFS = shortest unweighted path</td></tr>' +
            '</tbody></table></div>';

        html += '<div class="cheat-grid">' +
            '<section class="sheet"><h2>Collections vs STL lookup</h2><ul class="clean-list">' +
            '<li><code>ArrayList&lt;T&gt;</code> &harr; <code>std::vector&lt;T&gt;</code></li>' +
            '<li><code>HashMap&lt;K,V&gt;</code> &harr; <code>std::unordered_map&lt;K,V&gt;</code></li>' +
            '<li><code>HashSet&lt;T&gt;</code> &harr; <code>std::unordered_set&lt;T&gt;</code></li>' +
            '<li><code>TreeMap&lt;K,V&gt;</code> &harr; <code>std::map&lt;K,V&gt;</code></li>' +
            '<li><code>ArrayDeque&lt;T&gt;</code> &harr; <code>std::deque&lt;T&gt;</code></li>' +
            '<li><code>PriorityQueue&lt;T&gt;</code> &harr; <code>std::priority_queue&lt;T&gt;</code></li>' +
            '<li><code>Collections.sort</code> &harr; <code>std::sort</code></li>' +
            '</ul></section>' +
            '<section class="sheet"><h2>OOP keyword map</h2><ul class="clean-list">' +
            '<li>Constant: <code>final</code> vs <code>const</code> / <code>constexpr</code></li>' +
            '<li>Override check: <code>@Override</code> vs <code>override</code></li>' +
            '<li>Dynamic dispatch: default vs <code>virtual</code></li>' +
            '<li>Abstract method: <code>abstract</code> vs <code>= 0</code></li>' +
            '<li>Base cleanup: GC / <code>AutoCloseable</code> vs <code>virtual ~Base()</code></li>' +
            '<li>String equality: <code>.equals()</code> vs <code>==</code></li>' +
            '<li>Null pointer: <code>null</code> vs <code>nullptr</code></li>' +
            '</ul></section></div>';

        html += '<div class="code-grid">' +
            '<div class="code-pane"><div class="code-pane-bar"><span class="lang-tag"><span class="lang-dot java"></span>Java Safe I/O Template</span></div>' +
            '<pre class="code-block"><code>' + highlightCode(
`try (var reader = Files.newBufferedReader(Path.of("data.txt"))) {
    String line;
    while ((line = reader.readLine()) != null) {
        System.out.println(line);
    }
} catch (IOException ex) {
    System.err.println(ex.getMessage());
}`, "java") + '</code></pre></div>' +
            '<div class="code-pane"><div class="code-pane-bar"><span class="lang-tag"><span class="lang-dot cpp"></span>C++20 Safe I/O Template</span></div>' +
            '<pre class="code-block"><code>' + highlightCode(
`std::ifstream in("data.txt");
if (!in) throw std::runtime_error("Open failed");
std::string line;
while (std::getline(in, line)) {
    std::cout << line << "\\n";
} // auto-closed by RAII destructor`, "cpp") + '</code></pre></div></div>';

        return html;
    }

    // --- Main Render & Event Binding ---
    function render() {
        updateSidebar();
        var stage = document.getElementById("app-stage");
        if (state.view === "curriculum") stage.innerHTML = renderCurriculum();
        else if (state.view === "diff") stage.innerHTML = renderDiffMatrix();
        else if (state.view === "quiz") stage.innerHTML = renderQuizLab();
        else if (state.view === "flashcards") stage.innerHTML = renderFlashcards();
        else if (state.view === "setup") stage.innerHTML = renderSetupGuide();
        else if (state.view === "cheatsheet") stage.innerHTML = renderCheatSheet();
        bindStageEvents();
    }

    function bindStageEvents() {
        var mod = getModuleById(state.activeModuleId);

        var toggleDone = document.getElementById("toggle-complete-btn");
        if (toggleDone) {
            toggleDone.addEventListener("click", function () {
                var idx = state.completedModules.indexOf(mod.id);
                if (idx === -1) {
                    state.completedModules.push(mod.id);
                    showToast("Module " + mod.number + " marked complete");
                } else {
                    state.completedModules.splice(idx, 1);
                    showToast("Module " + mod.number + " unmarked");
                }
                saveState();
                render();
            });
        }

        document.querySelectorAll("[data-code-mode]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                state.codeViewMode = btn.dataset.codeMode;
                saveState();
                render();
            });
        });

        document.querySelectorAll("[data-copy-id]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                var id = btn.dataset.copyId;
                if (id === "bench-java") copyText(mod.codeCompare.javaCode, btn);
                else if (id === "bench-cpp") copyText(mod.codeCompare.cppCode, btn);
            });
        });

        document.querySelectorAll("[data-copy-raw]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                copyText(btn.dataset.copyRaw, btn);
            });
        });

        document.querySelectorAll("[data-jump-mod]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                state.view = "curriculum";
                state.activeModuleId = btn.dataset.jumpMod;
                saveState();
                render();
                window.scrollTo({ top: 0, behavior: "smooth" });
            });
        });

        document.querySelectorAll("[data-quiz-mod]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                state.view = "quiz";
                startQuiz(btn.dataset.quizMod);
                render();
                window.scrollTo({ top: 0, behavior: "smooth" });
            });
        });

        document.querySelectorAll("[data-diff-cat]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                state.diffFilter = btn.dataset.diffCat;
                saveState();
                render();
            });
        });

        // Quiz events
        var qSelect = document.getElementById("quiz-select");
        if (qSelect) {
            qSelect.addEventListener("change", function () {
                startQuiz(qSelect.value);
                render();
            });
        }
        var qRestart = document.getElementById("quiz-restart-btn");
        if (qRestart) qRestart.addEventListener("click", function () { startQuiz(state.quizFilter); render(); });
        var qRestart2 = document.getElementById("quiz-restart-btn2");
        if (qRestart2) qRestart2.addEventListener("click", function () { startQuiz(state.quizFilter); render(); });
        var qRetryMissed = document.getElementById("quiz-retry-missed-btn");
        if (qRetryMissed) qRetryMissed.addEventListener("click", function () { startQuiz("missed"); render(); });

        document.querySelectorAll("[data-quiz-opt]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                var q = quizSession.questions[quizSession.index];
                var choice = parseInt(btn.dataset.quizOpt, 10);
                quizSession.answers[q.id] = choice;
                var mIdx = state.quizMissedIds.indexOf(q.id);
                if (choice === q.correctIndex) {
                    if (mIdx !== -1) state.quizMissedIds.splice(mIdx, 1);
                } else {
                    if (mIdx === -1) state.quizMissedIds.push(q.id);
                }
                saveState();
                render();
            });
        });

        var qPrev = document.getElementById("quiz-prev-btn");
        if (qPrev) qPrev.addEventListener("click", function () {
            if (quizSession.index > 0) { quizSession.index--; render(); }
        });
        var qNext = document.getElementById("quiz-next-btn");
        if (qNext) qNext.addEventListener("click", function () {
            if (quizSession.index + 1 < quizSession.questions.length) {
                quizSession.index++;
            } else {
                quizSession.finished = true;
                var ok = 0;
                quizSession.questions.forEach(function (q) {
                    if (quizSession.answers[q.id] === q.correctIndex) ok++;
                });
                state.quizLastScore = Math.round((ok / quizSession.questions.length) * 100);
                saveState();
            }
            render();
        });

        // Flashcard events
        var cSelect = document.getElementById("card-select");
        if (cSelect) cSelect.addEventListener("change", function () {
            buildDeck(cSelect.value, false);
            render();
        });
        var cShuffle = document.getElementById("deck-shuffle-btn");
        if (cShuffle) cShuffle.addEventListener("click", function () {
            buildDeck(state.cardFilter, true);
            showToast("Deck shuffled");
            render();
        });
        var activeCard = document.getElementById("active-flashcard");
        if (activeCard) activeCard.addEventListener("click", function () {
            deckSession.flipped = !deckSession.flipped;
            activeCard.classList.toggle("flipped", deckSession.flipped);
        });
        var cPrev = document.getElementById("card-prev-btn");
        if (cPrev) cPrev.addEventListener("click", function () { stepCard(-1); });
        var cNext = document.getElementById("card-next-btn");
        if (cNext) cNext.addEventListener("click", function () { stepCard(1); });
        var cLearn = document.getElementById("card-learning-btn");
        if (cLearn) cLearn.addEventListener("click", function () { markCard("learning"); });
        var cKnown = document.getElementById("card-known-btn");
        if (cKnown) cKnown.addEventListener("click", function () { markCard("known"); });

        // Setup events
        document.querySelectorAll("[data-setup-os]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                state.setupOs = btn.dataset.setupOs;
                saveState();
                render();
            });
        });
        document.querySelectorAll("[data-check-id]").forEach(function (cb) {
            cb.addEventListener("change", function () {
                var id = cb.dataset.checkId;
                var idx = state.setupChecklist.indexOf(id);
                if (cb.checked && idx === -1) state.setupChecklist.push(id);
                if (!cb.checked && idx !== -1) state.setupChecklist.splice(idx, 1);
                saveState();
                render();
            });
        });

        // Print
        var printBtn = document.getElementById("print-sheet-btn");
        if (printBtn) printBtn.addEventListener("click", function () { window.print(); });
    }

    function stepCard(delta) {
        if (!deckSession.cards.length) return;
        deckSession.index = (deckSession.index + delta + deckSession.cards.length) % deckSession.cards.length;
        deckSession.flipped = false;
        render();
    }

    function markCard(status) {
        var card = deckSession.cards[deckSession.index];
        if (!card) return;
        state.cardStatus[card.id] = status;
        saveState();
        showToast(status === "known" ? "Marked mastered" : "Added to review queue");
        if (state.cardFilter === "learning" && status === "known") {
            deckSession.cards.splice(deckSession.index, 1);
            if (deckSession.index >= deckSession.cards.length) deckSession.index = 0;
            deckSession.flipped = false;
            render();
        } else {
            stepCard(1);
        }
    }

    // --- Global Search ---
    function handleSearch(query) {
        var box = document.getElementById("search-results");
        var q = query.trim().toLowerCase();
        if (q.length < 2) {
            box.hidden = true;
            box.innerHTML = "";
            return;
        }
        var matches = [];
        DATA.modules.forEach(function (m) {
            var hay = (m.title + " " + m.subtitle + " " + m.summary + " " + m.sections.map(function (s) { return s.heading + " " + s.explanation; }).join(" ")).toLowerCase();
            if (hay.indexOf(q) !== -1) {
                matches.push({ type: "module", id: m.id, title: "Module " + m.number + ": " + m.title, meta: "Curriculum lesson" });
            }
        });
        DATA.comparisons.forEach(function (c) {
            var hay = (c.topic + " " + c.java + " " + c.cpp + " " + c.note).toLowerCase();
            if (hay.indexOf(q) !== -1) {
                matches.push({ type: "diff", id: c.category, title: c.topic, meta: "Java vs C++ Diff" });
            }
        });
        DATA.flashcards.forEach(function (f) {
            var hay = (f.front + " " + f.back + " " + (f.codeHint || "")).toLowerCase();
            if (hay.indexOf(q) !== -1) {
                matches.push({ type: "card", id: f.id, moduleId: f.moduleId, title: f.front, meta: "Flashcard · " + f.tag });
            }
        });

        matches = matches.slice(0, 8);
        if (!matches.length) {
            box.innerHTML = '<div class="search-item"><div class="search-item-meta">No matches found.</div></div>';
        } else {
            box.innerHTML = matches.map(function (m, idx) {
                return '<button type="button" class="search-item" data-search-idx="' + idx + '">' +
                    '<div class="search-item-title">' + escapeHtml(m.title.slice(0, 68)) + '</div>' +
                    '<div class="search-item-meta">' + escapeHtml(m.meta) + '</div></button>';
            }).join("");
            box.querySelectorAll("[data-search-idx]").forEach(function (btn) {
                btn.addEventListener("click", function () {
                    var item = matches[parseInt(btn.dataset.searchIdx, 10)];
                    if (item.type === "module") {
                        state.view = "curriculum";
                        state.activeModuleId = item.id;
                    } else if (item.type === "diff") {
                        state.view = "diff";
                        state.diffFilter = "All";
                    } else if (item.type === "card") {
                        state.view = "flashcards";
                        buildDeck("all", false);
                        var cIdx = deckSession.cards.findIndex(function (c) { return c.id === item.id; });
                        deckSession.index = cIdx >= 0 ? cIdx : 0;
                        deckSession.flipped = false;
                    }
                    box.hidden = true;
                    document.getElementById("global-search").value = "";
                    closeMobileDrawer();
                    saveState();
                    render();
                    window.scrollTo({ top: 0, behavior: "smooth" });
                });
            });
        }
        box.hidden = false;
    }

    // --- Wire Global Shell Events ---
    document.querySelectorAll(".nav-btn").forEach(function (btn) {
        btn.addEventListener("click", function () {
            state.view = btn.dataset.view;
            saveState();
            closeMobileDrawer();
            render();
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    });

    document.getElementById("module-nav-list").addEventListener("click", function (e) {
        var btn = e.target.closest("[data-module-id]");
        if (!btn) return;
        state.view = "curriculum";
        state.activeModuleId = btn.dataset.moduleId;
        saveState();
        closeMobileDrawer();
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    var searchInput = document.getElementById("global-search");
    searchInput.addEventListener("input", function () { handleSearch(searchInput.value); });
    document.addEventListener("click", function (e) {
        if (!e.target.closest(".search-wrap")) {
            document.getElementById("search-results").hidden = true;
        }
    });

    document.getElementById("menu-toggle").addEventListener("click", function () {
        var sidebar = document.getElementById("sidebar");
        var backdrop = document.getElementById("sidebar-backdrop");
        var open = sidebar.classList.toggle("open");
        backdrop.hidden = !open;
        this.setAttribute("aria-expanded", String(open));
    });
    document.getElementById("sidebar-backdrop").addEventListener("click", closeMobileDrawer);

    document.getElementById("reset-progress-btn").addEventListener("click", function () {
        if (window.confirm("Reset all saved module progress, quiz history, flashcard status, and setup checklist?")) {
            state = Object.assign({}, DEFAULT_STATE, { completedModules: [], quizMissedIds: [], cardStatus: {}, setupChecklist: [] });
            quizSession = { questions: [], index: 0, answers: {}, finished: false, label: "All 40 questions" };
            deckSession = { cards: [], index: 0, flipped: false };
            saveState();
            showToast("Progress reset");
            render();
        }
    });

    document.addEventListener("keydown", function (e) {
        if (state.view !== "flashcards") return;
        if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA" || e.target.tagName === "SELECT")) return;
        if (e.code === "Space") {
            e.preventDefault();
            var el = document.getElementById("active-flashcard");
            if (el) {
                deckSession.flipped = !deckSession.flipped;
                el.classList.toggle("flipped", deckSession.flipped);
            }
        } else if (e.code === "ArrowRight") {
            stepCard(1);
        } else if (e.code === "ArrowLeft") {
            stepCard(-1);
        }
    });

    // Boot
    render();
})();
