(function () {
    "use strict";

    var STORAGE_KEY = "dualtrack_cs_state_v1";
    var DATA = window.CourseReviewerData || {
        modules: [],
        comparisons: [],
        quizzes: [],
        codeDrills: [],
        flashcards: [],
        setupGuide: { platforms: { windows: [], macos: [], linux: [] }, shortcuts: [], checklist: [], troubleshooting: [] }
    };
    if (!DATA.codeDrills) DATA.codeDrills = [];

    var DEFAULT_STATE = {
        view: "courses",
        activeModuleId: DATA.modules[0] ? DATA.modules[0].id : "m1",
        moduleTab: "lesson",
        refTab: "diff",
        completedModules: [],
        codeViewMode: "split",
        diffFilter: "All",
        quizMode: "practice",
        quizFilter: "all",
        quizLangFilter: "all",
        quizDiffFilter: "all",
        quizKindFilter: "all",
        showQuizStats: false,
        showMoreQuizFilters: false,
        quizMissedIds: [],
        quizLastScore: null,
        quizStatsByModule: {},
        quizHistory: [],
        inlineAnswers: {},
        drillFilter: "all",
        drillLangFilter: "all",
        solvedDrills: [],
        cardFilter: "all",
        cardStatus: {},
        setupOs: "windows",
        setupChecklist: []
    };

    var state = loadState();

    // Transient session states
    var quizSession = {
        questions: [],
        index: 0,
        answers: {},
        finished: false,
        label: "All 80 questions"
    };

    var examConfig = {
        preset: "quick",
        scope: "all",
        lang: "all"
    };

    var EXAM_PRESETS = {
        quick: { count: 15, seconds: 12 * 60, label: "Quick Exam", meta: "15 Qs · 12 min" },
        midterm: { count: 25, seconds: 20 * 60, label: "Midterm Sim", meta: "25 Qs · 20 min" },
        final: { count: 40, seconds: 35 * 60, label: "Full Final Sim", meta: "40 Qs · 35 min" }
    };

    var examSession = {
        active: false,
        finished: false,
        questions: [],
        index: 0,
        answers: {},
        flagged: {},
        secondsLeft: 0,
        durationSeconds: 0,
        label: ""
    };
    var examTimerId = null;

    var drillSession = {
        drills: [],
        index: 0,
        inputVal: "",
        checked: false,
        isCorrect: false,
        revealed: false,
        showHint: false
    };

    var deckSession = {
        cards: [],
        index: 0,
        flipped: false
    };

    var toastTimer = null;

    // --- Persistence (with backward compatibility for old view names) ---
    function loadState() {
        try {
            var raw = window.localStorage.getItem(STORAGE_KEY);
            if (!raw) return Object.assign({}, DEFAULT_STATE);
            var parsed = JSON.parse(raw);
            var merged = Object.assign({}, DEFAULT_STATE, parsed);
            if (merged.view === "curriculum") merged.view = "courses";
            else if (merged.view === "diff") { merged.view = "reference"; merged.refTab = "diff"; }
            else if (merged.view === "cheatsheet") { merged.view = "reference"; merged.refTab = "cheatsheet"; }
            var validViews = { courses: 1, module: 1, quiz: 1, flashcards: 1, reference: 1, setup: 1 };
            if (!validViews[merged.view]) merged.view = "courses";
            return merged;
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

    function stopExamTimer() {
        if (examTimerId !== null) {
            window.clearInterval(examTimerId);
            examTimerId = null;
        }
    }

    function formatTime(sec) {
        var s = Math.max(0, Math.floor(sec));
        var m = Math.floor(s / 60);
        var r = s % 60;
        return (m < 10 ? "0" : "") + m + ":" + (r < 10 ? "0" : "") + r;
    }

    function normalizeDrillAnswer(str) {
        return String(str || "").trim().replace(/\s+/g, " ");
    }

    function recordQuizAnswer(q, isCorrect) {
        if (!state.quizStatsByModule) state.quizStatsByModule = {};
        var cur = state.quizStatsByModule[q.moduleId] || { answered: 0, correct: 0 };
        cur.answered += 1;
        if (isCorrect) cur.correct += 1;
        state.quizStatsByModule[q.moduleId] = cur;

        var mIdx = state.quizMissedIds.indexOf(q.id);
        if (isCorrect) {
            if (mIdx !== -1) state.quizMissedIds.splice(mIdx, 1);
        } else {
            if (mIdx === -1) state.quizMissedIds.push(q.id);
        }
    }

    function pushQuizHistory(label, mode, correct, total) {
        var score = total > 0 ? Math.round((correct / total) * 100) : 0;
        state.quizLastScore = score;
        if (!Array.isArray(state.quizHistory)) state.quizHistory = [];
        var now = new Date();
        var stamp = now.getFullYear() + "-" +
            String(now.getMonth() + 1).padStart(2, "0") + "-" +
            String(now.getDate()).padStart(2, "0") + " " +
            String(now.getHours()).padStart(2, "0") + ":" +
            String(now.getMinutes()).padStart(2, "0");
        state.quizHistory.unshift({ date: stamp, label: label, mode: mode, score: score, correct: correct, total: total });
        if (state.quizHistory.length > 10) state.quizHistory.length = 10;
    }

    // --- Safe HTML & Single-Pass Syntax Highlighter ---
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
        "Employee", "HourlyEmployee", "Notifier", "LinkedList", "BST", "Node", "Animal",
        "Dog", "Base", "Sub", "Buffer", "Tracer", "Student",
        "std", "string", "vector", "array", "unordered_map", "unordered_set", "map",
        "deque", "queue", "stack", "priority_queue", "unique_ptr", "shared_ptr",
        "pair", "size_t", "ifstream", "ofstream", "istringstream", "runtime_error",
        "invalid_argument", "exception", "greater"
    ]);

    function highlightCode(rawCode, lang) {
        var escaped = escapeHtml(rawCode);
        var kwSet = lang === "cpp" ? CPP_KEYWORDS : JAVA_KEYWORDS;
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

    function kindLabel(kind) {
        if (kind === "output") return "Trace Output";
        if (kind === "bug") return "Spot the Bug";
        return "Concept";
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

    function matchesLangFilter(qLang, filter) {
        if (filter === "all") return true;
        if (filter === "Both") return qLang === "Both" || qLang === "DSA";
        return qLang === filter;
    }

    function confirmLeaveExam(nextAction) {
        if (state.view === "quiz" && state.quizMode === "exam" && examSession.active) {
            if (!window.confirm("Leave active timed exam? Your timer will stop.")) return false;
            stopExamTimer();
            examSession.active = false;
        }
        if (nextAction) nextAction();
        return true;
    }

    // --- Top Bar & Overlays ---
    function updateTopbar() {
        var doneMod = state.completedModules.length;
        var totalMod = DATA.modules.length || 1;
        var pill = document.getElementById("top-progress-pill");
        if (pill) pill.textContent = doneMod + "/" + totalMod;

        var activeNav = state.view === "module" ? "courses" : state.view;
        document.querySelectorAll(".top-link, .mobile-link[data-view]").forEach(function (btn) {
            btn.classList.toggle("active", btn.dataset.view === activeNav);
        });
    }

    function closeMobileMenu() {
        var menu = document.getElementById("mobile-menu");
        var toggle = document.getElementById("menu-toggle");
        if (menu) menu.hidden = true;
        if (toggle) toggle.setAttribute("aria-expanded", "false");
    }

    function openSearchModal() {
        var modal = document.getElementById("search-modal");
        var input = document.getElementById("global-search");
        if (!modal) return;
        modal.hidden = false;
        if (input) {
            input.value = "";
            handleSearch("");
            window.setTimeout(function () { input.focus(); }, 10);
        }
    }

    function closeSearchModal() {
        var modal = document.getElementById("search-modal");
        if (modal) modal.hidden = true;
    }

    function resetAllProgress() {
        if (!window.confirm("Reset all saved module progress, quiz history, drill progress, flashcard status, and setup checklist?")) return;
        stopExamTimer();
        state = Object.assign({}, DEFAULT_STATE, {
            completedModules: [], quizMissedIds: [], quizStatsByModule: {},
            quizHistory: [], inlineAnswers: {}, solvedDrills: [], cardStatus: {}, setupChecklist: []
        });
        quizSession = { questions: [], index: 0, answers: {}, finished: false, label: "All 80 questions" };
        examSession = { active: false, finished: false, questions: [], index: 0, answers: {}, flagged: {}, secondsLeft: 0, durationSeconds: 0, label: "" };
        drillSession = { drills: [], index: 0, inputVal: "", checked: false, isCorrect: false, revealed: false, showHint: false };
        deckSession = { cards: [], index: 0, flipped: false };
        saveState();
        closeMobileMenu();
        showToast("Progress reset");
        render();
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
            '<button type="button" data-code-mode="split" class="' + (mode === "split" ? "active" : "") + '">Split</button>' +
            '<button type="button" data-code-mode="java" class="' + (mode === "java" ? "active" : "") + '">Java</button>' +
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
            html += '<div class="diff-notes"><strong>Key differences</strong><ul class="clean-list">' +
                differences.map(function (d) { return "<li>" + escapeHtml(d) + "</li>"; }).join("") +
                "</ul></div>";
        }
        html += "</section>";
        return html;
    }

    // --- VIEW 1: COURSES HOME HUB ---
    function renderCoursesHome() {
        var totalMod = DATA.modules.length || 1;
        var doneMod = state.completedModules.length;
        var knownCards = Object.keys(state.cardStatus).filter(function (id) {
            return state.cardStatus[id] === "known";
        }).length;
        var solvedDrills = state.solvedDrills.length;
        var pct = Math.round(((doneMod / totalMod) * 0.6 + (knownCards / (DATA.flashcards.length || 1)) * 0.4) * 100);

        var nextMod = DATA.modules.find(function (m) {
            return state.completedModules.indexOf(m.id) === -1;
        }) || DATA.modules[0];

        var html = '<section class="hero-sheet">' +
            '<h1>Java &amp; C++ Full CS Track</h1>' +
            '<p>Pick a module to read lessons, compare Java and C++ code side by side, and practice with quick checks and exercises.</p>' +
            '<div class="hero-progress">' +
            '<div class="hero-progress-label">' +
            '<span>' + doneMod + '/' + totalMod + ' modules · ' + knownCards + '/' + DATA.flashcards.length + ' cards · ' + solvedDrills + '/' + DATA.codeDrills.length + ' drills</span>' +
            '<strong>' + pct + '%</strong>' +
            '</div>' +
            '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
            '</div>' +
            '<div class="hero-actions">' +
            (nextMod ? '<button type="button" class="btn btn-primary" data-open-mod="' + nextMod.id + '">' +
                (doneMod === 0 ? "Start Module " + nextMod.number : doneMod === totalMod ? "Review Module 1" : "Continue Module " + nextMod.number) +
                '</button>' : '') +
            '<button type="button" class="btn" data-go-view="quiz">Practice Quizzes</button>' +
            '</div></section>';

        html += '<div class="section-label">Course roadmap (8 modules)</div>';
        html += '<div class="course-grid">' +
            DATA.modules.map(function (m) {
                var isDone = state.completedModules.indexOf(m.id) !== -1;
                return '<button type="button" class="course-card" data-open-mod="' + escapeHtml(m.id) + '">' +
                    '<div class="course-card-top">' +
                    '<span class="course-num">Module ' + m.number + ' · ' + escapeHtml(m.estimatedTime) + '</span>' +
                    '<span class="course-status' + (isDone ? " done" : "") + '">' + (isDone ? "Done" : "Open") + '</span>' +
                    '</div>' +
                    '<div class="course-title">' + escapeHtml(m.title) + '</div>' +
                    '<div class="course-sub">' + escapeHtml(m.subtitle) + '</div>' +
                    '</button>';
            }).join("") +
            '</div>';

        html += '<div class="home-footer">' +
            '<span>Progress saves automatically in your browser.</span>' +
            '<button type="button" id="home-reset-btn" class="text-link-btn">Reset saved progress</button>' +
            '</div>';

        return html;
    }

    // --- VIEW 2: FOCUSED TABBED MODULE ---
    function renderModuleView() {
        var mod = getModuleById(state.activeModuleId);
        if (!mod) return "";
        var idx = DATA.modules.findIndex(function (m) { return m.id === mod.id; });
        var prevMod = idx > 0 ? DATA.modules[idx - 1] : null;
        var nextMod = idx < DATA.modules.length - 1 ? DATA.modules[idx + 1] : null;
        var isDone = state.completedModules.indexOf(mod.id) !== -1;
        var tab = state.moduleTab || "lesson";
        var modQuestions = DATA.quizzes.filter(function (q) { return q.moduleId === mod.id; });
        var quickQs = modQuestions.slice(0, 3);

        var html = '<div class="breadcrumb-bar">' +
            '<button type="button" class="btn btn-small" data-go-view="courses">All Modules</button>' +
            '<div class="breadcrumb-right">' +
            '<label for="mod-jump-select" class="sr-only">Jump to module</label>' +
            '<select id="mod-jump-select" class="mod-jump-select">' +
            DATA.modules.map(function (m) {
                return '<option value="' + m.id + '"' + (m.id === mod.id ? " selected" : "") + '>M' + m.number + ': ' + escapeHtml(m.title) + '</option>';
            }).join("") +
            '</select>' +
            '<button type="button" id="toggle-complete-btn" class="btn btn-small ' + (isDone ? "btn-done" : "btn-primary") + '">' +
            (isDone ? "Completed" : "Mark complete") + '</button>' +
            '</div></div>';

        html += '<header class="view-header">' +
            '<h1>Module ' + mod.number + ': ' + escapeHtml(mod.title) + '</h1>' +
            '<p class="view-subtitle">' + escapeHtml(mod.subtitle) + '</p>' +
            '</header>';

        html += '<div class="tabs-bar" role="tablist" aria-label="Module sections">' +
            '<button type="button" role="tab" class="tab-item' + (tab === "lesson" ? " active" : "") + '" data-mod-tab="lesson">Lesson</button>' +
            '<button type="button" role="tab" class="tab-item' + (tab === "code" ? " active" : "") + '" data-mod-tab="code">Java vs C++ Code</button>' +
            '<button type="button" role="tab" class="tab-item' + (tab === "quickquiz" ? " active" : "") + '" data-mod-tab="quickquiz">Quick Quiz (' + quickQs.length + ')</button>' +
            '<button type="button" role="tab" class="tab-item' + (tab === "exercises" ? " active" : "") + '" data-mod-tab="exercises">Exercises (' + mod.exercises.length + ')</button>' +
            '</div>';

        if (tab === "lesson") {
            html += '<section class="sheet">' +
                '<div class="lesson-block">' +
                '<h2>Overview</h2><p>' + escapeHtml(mod.summary) + '</p>' +
                '<ul class="objectives-list">' +
                mod.learningObjectives.map(function (obj) { return "<li>" + escapeHtml(obj) + "</li>"; }).join("") +
                '</ul></div>';

            mod.sections.forEach(function (sec) {
                html += '<div class="lesson-block">' +
                    '<h2>' + escapeHtml(sec.heading) + '</h2>' +
                    '<p>' + escapeHtml(sec.explanation) + '</p>' +
                    '<ul class="clean-list">' +
                    sec.keyPoints.map(function (pt) { return "<li>" + escapeHtml(pt) + "</li>"; }).join("") +
                    '</ul>' +
                    (sec.pitfall ? '<div class="pitfall-box"><strong>Watch out:</strong> ' + escapeHtml(sec.pitfall) + '</div>' : '') +
                    '</div>';
            });
            html += '</section>';
        } else if (tab === "code") {
            html += '<div class="file-row">' +
                '<span class="meta-chip java">' + escapeHtml(mod.javaFile) + '</span>' +
                '<span class="meta-chip cpp">' + escapeHtml(mod.cppFile) + '</span>' +
                '</div>';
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
        } else if (tab === "quickquiz") {
            html += '<section class="sheet">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">' +
                '<h2 style="margin:0;">Quick Check</h2>' +
                '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
                '<button type="button" class="btn btn-small" id="reset-inline-btn" data-mod="' + mod.id + '">Reset</button>' +
                '<button type="button" class="btn btn-small btn-primary" data-quiz-mod="' + mod.id + '">All ' + modQuestions.length + ' Module ' + mod.number + ' Qs</button>' +
                '</div></div>';

            quickQs.forEach(function (q, qi) {
                var chosen = state.inlineAnswers ? state.inlineAnswers[q.id] : undefined;
                var answered = typeof chosen === "number";
                var langCls = q.language === "Java" ? "java" : (q.language === "C++" ? "cpp" : "");
                html += '<div class="quick-check-item">' +
                    '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">' +
                    '<span class="meta-chip">Q' + (qi + 1) + '</span>' +
                    '<span class="meta-chip ' + langCls + '">' + escapeHtml(q.language) + '</span>' +
                    '<span class="kind-badge">' + escapeHtml(kindLabel(q.kind)) + '</span>' +
                    '</div>' +
                    '<div class="quick-check-q">' + escapeHtml(q.question) + '</div>' +
                    (q.code ? '<div class="cmd-box" style="margin-bottom:10px;"><pre><code>' + highlightCode(q.code, q.language === "C++" ? "cpp" : "java") + '</code></pre></div>' : '') +
                    '<div class="quick-check-opts">' +
                    q.options.map(function (opt, oi) {
                        var cls = "quiz-opt";
                        if (answered) {
                            if (oi === q.correctIndex) cls += " correct";
                            else if (oi === chosen) cls += " wrong";
                        }
                        return '<button type="button" class="' + cls + '" data-inline-qid="' + q.id + '" data-inline-opt="' + oi + '"' + (answered ? " disabled" : "") + '>' +
                            '<span class="opt-key">' + String.fromCharCode(65 + oi) + '.</span>' +
                            '<span>' + escapeHtml(opt) + '</span></button>';
                    }).join("") +
                    '</div>' +
                    (answered ? '<div class="quiz-feedback ' + (chosen === q.correctIndex ? "correct" : "wrong") + '" style="margin-top:10px;">' +
                        '<strong>' + (chosen === q.correctIndex ? "Correct." : "Answer: " + String.fromCharCode(65 + q.correctIndex) + ".") + '</strong> ' +
                        escapeHtml(q.explanation) + '</div>' : '') +
                    '</div>';
            });
            html += '</section>';
        } else if (tab === "exercises") {
            html += '<section class="sheet">';
            mod.exercises.forEach(function (ex) {
                var diffCls = ex.difficulty.toLowerCase();
                html += '<div class="exercise-item">' +
                    '<div class="exercise-head"><span class="exercise-title">' + escapeHtml(ex.title) + '</span>' +
                    '<span class="difficulty-badge ' + diffCls + '">' + escapeHtml(ex.difficulty) + '</span></div>' +
                    '<p>' + escapeHtml(ex.prompt) + '</p>' +
                    '<details class="disclosure"><summary>Show hint</summary>' +
                    '<div class="disclosure-body">' + escapeHtml(ex.hint) + '</div></details>' +
                    '<details class="disclosure"><summary>Show Java &amp; C++ solutions</summary>' +
                    '<div class="disclosure-body"><div class="code-grid">' +
                    '<div class="code-pane"><div class="code-pane-bar"><span class="lang-tag"><span class="lang-dot java"></span>Java</span></div>' +
                    '<pre class="code-block"><code>' + highlightCode(ex.javaSolution, "java") + '</code></pre></div>' +
                    '<div class="code-pane"><div class="code-pane-bar"><span class="lang-tag"><span class="lang-dot cpp"></span>C++20</span></div>' +
                    '<pre class="code-block"><code>' + highlightCode(ex.cppSolution, "cpp") + '</code></pre></div>' +
                    '</div></div></details></div>';
            });
            html += '</section>';
        }

        var tabOrder = ["lesson", "code", "quickquiz", "exercises"];
        var tabLabels = { lesson: "Lesson", code: "Java vs C++ Code", quickquiz: "Quick Quiz", exercises: "Exercises" };
        var nextTab = tabOrder[tabOrder.indexOf(tab) + 1];

        html += '<div class="module-pager">' +
            '<div>' + (prevMod ? '<button type="button" class="btn" data-open-mod="' + prevMod.id + '">Previous Module</button>' : '') + '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;">' +
            (nextTab ? '<button type="button" class="btn" data-mod-tab="' + nextTab + '">Next: ' + tabLabels[nextTab] + '</button>' : '') +
            (nextMod ? '<button type="button" class="btn btn-primary" data-open-mod="' + nextMod.id + '">Module ' + nextMod.number + ': ' + escapeHtml(nextMod.title.split(":")[0]) + '</button>' : '') +
            '</div></div>';

        return html;
    }

    // --- VIEW 3: QUIZZES (PRACTICE / TIMED EXAM / SYNTAX DRILLS) ---
    function startPracticeQuiz(doShuffle) {
        var filterKey = state.quizFilter || "all";
        var langFilter = state.quizLangFilter || "all";
        var diffFilter = state.quizDiffFilter || "all";
        var kindFilter = state.quizKindFilter || "all";

        var pool = DATA.quizzes.filter(function (q) {
            if (filterKey === "missed") {
                if (state.quizMissedIds.indexOf(q.id) === -1) return false;
            } else if (filterKey !== "all" && q.moduleId !== filterKey) {
                return false;
            }
            if (!matchesLangFilter(q.language, langFilter)) return false;
            if (diffFilter !== "all" && q.difficulty !== diffFilter) return false;
            if (kindFilter !== "all" && q.kind !== kindFilter) return false;
            return true;
        });

        var label = filterKey === "all" ? "All questions"
            : filterKey === "missed" ? "Missed questions"
            : ("Module " + getModuleById(filterKey).number + ": " + getModuleById(filterKey).title);

        quizSession = {
            questions: doShuffle ? shuffle(pool) : pool,
            index: 0,
            answers: {},
            finished: false,
            label: label
        };
        saveState();
    }

    function startTimedExam() {
        stopExamTimer();
        var preset = EXAM_PRESETS[examConfig.preset] || EXAM_PRESETS.quick;
        var pool = DATA.quizzes.filter(function (q) {
            if (examConfig.scope !== "all" && q.moduleId !== examConfig.scope) return false;
            if (!matchesLangFilter(q.language, examConfig.lang)) return false;
            return true;
        });
        var selected = shuffle(pool).slice(0, Math.min(preset.count, pool.length));
        if (!selected.length) {
            showToast("No questions match that exam scope");
            return;
        }
        var duration = Math.max(60, Math.round((selected.length / preset.count) * preset.seconds));
        examSession = {
            active: true,
            finished: false,
            questions: selected,
            index: 0,
            answers: {},
            flagged: {},
            secondsLeft: duration,
            durationSeconds: duration,
            label: preset.label + " (" + selected.length + " Qs)"
        };
        examTimerId = window.setInterval(function () {
            if (!examSession.active || examSession.finished) {
                stopExamTimer();
                return;
            }
            examSession.secondsLeft -= 1;
            var tEl = document.getElementById("exam-timer-display");
            if (tEl) {
                tEl.textContent = formatTime(examSession.secondsLeft);
                tEl.classList.toggle("urgent", examSession.secondsLeft <= 120);
            }
            if (examSession.secondsLeft <= 0) submitExam(true);
        }, 1000);
        render();
    }

    function submitExam(autoSubmitted) {
        stopExamTimer();
        examSession.finished = true;
        examSession.active = false;
        var correct = 0;
        examSession.questions.forEach(function (q) {
            var ok = examSession.answers[q.id] === q.correctIndex;
            if (ok) correct++;
            recordQuizAnswer(q, ok);
        });
        pushQuizHistory(examSession.label, "Exam", correct, examSession.questions.length);
        saveState();
        showToast(autoSubmitted ? "Time's up — exam submitted!" : "Exam submitted");
        render();
    }

    function buildDrillDeck(doShuffle) {
        var df = state.drillFilter || "all";
        var dl = state.drillLangFilter || "all";
        var pool = DATA.codeDrills.filter(function (d) {
            if (df === "unsolved" && state.solvedDrills.indexOf(d.id) !== -1) return false;
            else if (df !== "all" && df !== "unsolved" && d.moduleId !== df) return false;
            if (dl !== "all" && d.language !== dl && d.language !== "Both") return false;
            return true;
        });
        drillSession = {
            drills: doShuffle ? shuffle(pool) : pool,
            index: 0,
            inputVal: "",
            checked: false,
            isCorrect: false,
            revealed: false,
            showHint: false
        };
        saveState();
    }

    function renderStatsDrawer() {
        var history = state.quizHistory || [];
        var hasStats = state.quizStatsByModule && Object.keys(state.quizStatsByModule).length > 0;
        var html = '<div class="stats-drawer">' +
            '<div class="analytics-strip">' +
            '<div class="stat-card"><div class="stat-label">Questions</div><div class="stat-value">' + DATA.quizzes.length + '</div></div>' +
            '<div class="stat-card"><div class="stat-label">Missed Queue</div><div class="stat-value">' + state.quizMissedIds.length + '</div></div>' +
            '<div class="stat-card"><div class="stat-label">Drills Solved</div><div class="stat-value">' + state.solvedDrills.length + '/' + DATA.codeDrills.length + '</div></div>' +
            '<div class="stat-card"><div class="stat-label">Last Score</div><div class="stat-value">' + (state.quizLastScore !== null ? state.quizLastScore + "%" : "—") + '</div></div>' +
            '</div>';

        if (hasStats) {
            html += '<div class="mastery-grid">' + DATA.modules.map(function (m) {
                var st = state.quizStatsByModule[m.id] || { answered: 0, correct: 0 };
                var pct = st.answered > 0 ? Math.round((st.correct / st.answered) * 100) : 0;
                return '<div class="mastery-item"><div class="mastery-row"><span>M' + m.number + ': ' + escapeHtml(m.title.split(":")[0]) + '</span>' +
                    '<span>' + (st.answered > 0 ? pct + "% (" + st.correct + "/" + st.answered + ")" : "—") + '</span></div>' +
                    '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div></div>';
            }).join("") + '</div>';
        }
        if (history.length) {
            html += '<div class="table-wrap" style="margin-top:14px;margin-bottom:0;"><table><thead><tr>' +
                '<th>When</th><th>Mode</th><th>Set</th><th>Score</th></tr></thead><tbody>' +
                history.slice(0, 6).map(function (h) {
                    return '<tr><td class="mono-cell">' + escapeHtml(h.date) + '</td>' +
                        '<td>' + escapeHtml(h.mode) + '</td>' +
                        '<td>' + escapeHtml(h.label) + '</td>' +
                        '<td class="mono-cell"><strong>' + h.score + '%</strong> (' + h.correct + '/' + h.total + ')</td></tr>';
                }).join("") + '</tbody></table></div>';
        }
        html += '</div>';
        return html;
    }

    function renderQuizLab() {
        var mode = state.quizMode || "practice";

        var html = '<header class="view-header"><div class="view-header-row">' +
            '<div><h1>Quizzes</h1>' +
            '<p class="view-subtitle">80 practice questions, timed exam simulations, and 24 fill-in syntax drills.</p></div>' +
            '<button type="button" id="toggle-quiz-stats-btn" class="btn btn-small">' + (state.showQuizStats ? "Hide stats" : "Progress &amp; History") + '</button>' +
            '</div></header>';

        if (state.showQuizStats) html += renderStatsDrawer();

        html += '<div class="tabs-bar" role="tablist" aria-label="Quiz modes">' +
            '<button type="button" role="tab" class="tab-item' + (mode === "practice" ? " active" : "") + '" data-qmode="practice">Practice</button>' +
            '<button type="button" role="tab" class="tab-item' + (mode === "exam" ? " active" : "") + '" data-qmode="exam">Timed Exam</button>' +
            '<button type="button" role="tab" class="tab-item' + (mode === "drills" ? " active" : "") + '" data-qmode="drills">Syntax Drills</button>' +
            '</div>';

        if (mode === "exam") return html + renderExamSimulator();
        if (mode === "drills") return html + renderSyntaxDrills();
        return html + renderPracticeQuiz();
    }

    function renderPracticeQuiz() {
        if (!quizSession.questions.length && state.quizFilter !== "missed") {
            startPracticeQuiz(false);
        }

        var extraActive = state.quizDiffFilter !== "all" || state.quizKindFilter !== "all";
        var html = '<div class="toolbar">' +
            '<select id="quiz-select" aria-label="Filter by module">' +
            '<option value="all"' + (state.quizFilter === "all" ? " selected" : "") + '>All Modules (80 Qs)</option>' +
            '<option value="missed"' + (state.quizFilter === "missed" ? " selected" : "") + '>Missed Queue (' + state.quizMissedIds.length + ')</option>' +
            DATA.modules.map(function (m) {
                return '<option value="' + m.id + '"' + (state.quizFilter === m.id ? " selected" : "") + '>Module ' + m.number + ': ' + escapeHtml(m.title) + '</option>';
            }).join("") +
            '</select>' +
            '<select id="quiz-lang-select" aria-label="Filter by language">' +
            '<option value="all"' + (state.quizLangFilter === "all" ? " selected" : "") + '>All Languages</option>' +
            '<option value="Java"' + (state.quizLangFilter === "Java" ? " selected" : "") + '>Java</option>' +
            '<option value="C++"' + (state.quizLangFilter === "C++" ? " selected" : "") + '>C++</option>' +
            '<option value="Both"' + (state.quizLangFilter === "Both" ? " selected" : "") + '>Both / DSA</option>' +
            '</select>' +
            '<button type="button" id="toggle-more-filters-btn" class="btn btn-small">' +
            (state.showMoreQuizFilters ? "Hide filters" : "Filters" + (extraActive ? " *" : "")) + '</button>' +
            '<span class="toolbar-spacer"></span>' +
            '<button type="button" id="quiz-shuffle-btn" class="btn btn-small">Shuffle</button>' +
            '</div>';

        if (state.showMoreQuizFilters) {
            html += '<div class="extra-filters">' +
                '<select id="quiz-diff-select" aria-label="Filter by difficulty">' +
                '<option value="all"' + (state.quizDiffFilter === "all" ? " selected" : "") + '>Any difficulty</option>' +
                '<option value="Easy"' + (state.quizDiffFilter === "Easy" ? " selected" : "") + '>Easy</option>' +
                '<option value="Medium"' + (state.quizDiffFilter === "Medium" ? " selected" : "") + '>Medium</option>' +
                '<option value="Hard"' + (state.quizDiffFilter === "Hard" ? " selected" : "") + '>Hard</option>' +
                '</select>' +
                '<select id="quiz-kind-select" aria-label="Filter by question type">' +
                '<option value="all"' + (state.quizKindFilter === "all" ? " selected" : "") + '>Any type</option>' +
                '<option value="concept"' + (state.quizKindFilter === "concept" ? " selected" : "") + '>Concept</option>' +
                '<option value="output"' + (state.quizKindFilter === "output" ? " selected" : "") + '>Trace Output</option>' +
                '<option value="bug"' + (state.quizKindFilter === "bug" ? " selected" : "") + '>Spot the Bug</option>' +
                '</select>' +
                (extraActive ? '<button type="button" id="quiz-clear-filters-btn" class="btn btn-small">Clear</button>' : '') +
                '</div>';
        }

        if (!quizSession.questions.length) {
            return html + '<section class="quiz-panel"><p>No questions match those filters.</p>' +
                '<button type="button" id="quiz-clear-filters-btn" class="btn">Reset filters</button></section>';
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
                '<span class="pass-badge ' + (pct >= 75 ? "pass" : "review") + '">' + (pct >= 75 ? "Passing score" : "Keep reviewing") + '</span>' +
                '<p style="margin-top:8px;">' + correctCount + ' of ' + quizSession.questions.length + ' correct</p>' +
                '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:16px;">' +
                '<button type="button" id="quiz-restart-btn2" class="btn btn-primary">Restart set</button>' +
                (missed.length ? '<button type="button" id="quiz-retry-missed-btn" class="btn">Retry ' + missed.length + ' missed</button>' : '') +
                '</div></div></section>';

            if (missed.length) {
                html += '<section class="sheet" style="margin-top:18px;"><h2>Review missed questions</h2>' +
                    missed.map(function (q) {
                        return '<div class="exercise-item"><strong>' + escapeHtml(q.question) + '</strong>' +
                            '<p style="margin-top:6px;"><strong>Correct:</strong> ' + escapeHtml(q.options[q.correctIndex]) + '</p>' +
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
            '<div style="display:flex;gap:6px;flex-wrap:wrap;">' +
            '<span class="meta-chip ' + langCls + '">' + escapeHtml(q.language) + '</span>' +
            '<span class="kind-badge">' + escapeHtml(kindLabel(q.kind)) + '</span>' +
            '</div></div>' +
            '<div class="progress-track" style="margin-bottom:20px;"><div class="progress-fill" style="width:' +
            Math.round(((quizSession.index + (isAnswered ? 1 : 0)) / quizSession.questions.length) * 100) + '%"></div></div>' +
            '<h2 class="quiz-q">' + escapeHtml(q.question) + '</h2>';

        if (q.code) {
            html += '<div class="cmd-box"><pre><code>' + highlightCode(q.code, q.language === "C++" ? "cpp" : "java") + '</code></pre></div>';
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
                '<strong>' + (right ? "Correct." : "Answer: " + String.fromCharCode(65 + q.correctIndex) + ".") + '</strong> ' +
                escapeHtml(q.explanation) + '</div>';
        }

        html += '<div class="quiz-actions">' +
            '<button type="button" id="quiz-prev-btn" class="btn"' + (quizSession.index === 0 ? " disabled" : "") + '>Previous</button>' +
            '<span style="font-size:12px;color:var(--muted);">Keys: <span class="kbd">A–D</span></span>' +
            '<button type="button" id="quiz-next-btn" class="btn btn-primary"' + (!isAnswered ? " disabled" : "") + '>' +
            (quizSession.index + 1 === quizSession.questions.length ? "Finish quiz" : "Next") + '</button>' +
            '</div></section>';

        return html;
    }

    function renderExamSimulator() {
        if (examSession.finished) {
            var correct = 0;
            var byMod = {};
            var missed = [];
            examSession.questions.forEach(function (q) {
                if (!byMod[q.moduleId]) byMod[q.moduleId] = { total: 0, correct: 0 };
                byMod[q.moduleId].total++;
                if (examSession.answers[q.id] === q.correctIndex) {
                    correct++;
                    byMod[q.moduleId].correct++;
                } else {
                    missed.push(q);
                }
            });
            var pct = Math.round((correct / examSession.questions.length) * 100);
            var elapsed = examSession.durationSeconds - examSession.secondsLeft;
            var weakestMod = null;
            var weakestPct = 101;
            Object.keys(byMod).forEach(function (mid) {
                var mp = Math.round((byMod[mid].correct / byMod[mid].total) * 100);
                if (mp < weakestPct) { weakestPct = mp; weakestMod = mid; }
            });

            var html = '<section class="quiz-panel"><div class="score-summary">' +
                '<div class="meta-chip">' + escapeHtml(examSession.label) + ' · ' + formatTime(elapsed) + ' used</div>' +
                '<div class="score-big">' + pct + '%</div>' +
                '<span class="pass-badge ' + (pct >= 75 ? "pass" : "review") + '">' + (pct >= 75 ? "Pass" : "Review recommended") + '</span>' +
                '<p style="margin-top:8px;">' + correct + ' of ' + examSession.questions.length + ' correct</p>' +
                '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:16px;">' +
                '<button type="button" id="exam-new-btn" class="btn btn-primary">New exam</button>' +
                (missed.length ? '<button type="button" id="exam-retry-missed-btn" class="btn">Practice missed</button>' : '') +
                (weakestMod && weakestPct < 100 ? '<button type="button" class="btn" data-open-mod="' + weakestMod + '">Study Module ' + weakestMod.slice(1) + '</button>' : '') +
                '</div></div></section>';

            html += '<section class="sheet" style="margin-top:16px;"><h2>Accuracy by module</h2><div class="mastery-grid">' +
                Object.keys(byMod).sort().map(function (mid) {
                    var m = getModuleById(mid);
                    var st = byMod[mid];
                    var mp = Math.round((st.correct / st.total) * 100);
                    return '<div class="mastery-item"><div class="mastery-row"><span>M' + m.number + ': ' + escapeHtml(m.title.split(":")[0]) + '</span>' +
                        '<span>' + mp + '% (' + st.correct + '/' + st.total + ')</span></div>' +
                        '<div class="progress-track"><div class="progress-fill" style="width:' + mp + '%"></div></div></div>';
                }).join("") + '</div></section>';

            html += '<section class="sheet"><h2>Answer review (' + missed.length + ' missed)</h2>' +
                (missed.length ? missed.map(function (q) {
                    var userAns = examSession.answers[q.id];
                    return '<div class="exercise-item"><strong>' + escapeHtml(q.question) + '</strong>' +
                        (q.code ? '<div class="cmd-box" style="margin:8px 0;"><pre><code>' + highlightCode(q.code, q.language === "C++" ? "cpp" : "java") + '</code></pre></div>' : '') +
                        '<p style="margin:6px 0 4px;"><strong>Your answer:</strong> ' + (typeof userAns === "number" ? escapeHtml(q.options[userAns]) : "<em>Unanswered</em>") + '</p>' +
                        '<p style="margin:0 0 6px;color:var(--ok);"><strong>Correct:</strong> ' + escapeHtml(q.options[q.correctIndex]) + '</p>' +
                        '<p style="margin:0;color:var(--muted);font-size:13.5px;">' + escapeHtml(q.explanation) + '</p></div>';
                }).join("") : '<p>Perfect score! Every question answered correctly.</p>') +
                '</section>';
            return html;
        }

        if (examSession.active) {
            var q = examSession.questions[examSession.index];
            var chosen = examSession.answers[q.id];
            var isFlagged = !!examSession.flagged[q.id];
            var answeredCount = Object.keys(examSession.answers).length;
            var langCls = q.language === "Java" ? "java" : (q.language === "C++" ? "cpp" : "");

            var html = '<section class="quiz-panel">' +
                '<div class="exam-topbar">' +
                '<span><strong>Question ' + (examSession.index + 1) + ' of ' + examSession.questions.length + '</strong></span>' +
                '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">' +
                '<span id="exam-timer-display" class="exam-timer' + (examSession.secondsLeft <= 120 ? " urgent" : "") + '">' + formatTime(examSession.secondsLeft) + '</span>' +
                '<button type="button" id="exam-submit-btn" class="btn btn-primary btn-small">Submit</button>' +
                '</div></div>';

            html += '<div class="quiz-meta">' +
                '<span class="meta-chip ' + langCls + '">' + escapeHtml(q.language) + '</span>' +
                '<button type="button" id="exam-flag-btn" class="btn btn-small' + (isFlagged ? " btn-flagged" : "") + '">' + (isFlagged ? "Flagged" : "Flag") + '</button>' +
                '</div>' +
                '<h2 class="quiz-q">' + escapeHtml(q.question) + '</h2>' +
                (q.code ? '<div class="cmd-box"><pre><code>' + highlightCode(q.code, q.language === "C++" ? "cpp" : "java") + '</code></pre></div>' : '') +
                '<div class="quiz-options">' +
                q.options.map(function (opt, i) {
                    var selected = chosen === i;
                    return '<button type="button" class="quiz-opt' + (selected ? " selected" : "") + '" data-exam-opt="' + i + '">' +
                        '<span class="opt-key">' + String.fromCharCode(65 + i) + '.</span>' +
                        '<span>' + escapeHtml(opt) + '</span></button>';
                }).join("") +
                '</div>' +
                '<div class="quiz-actions">' +
                '<button type="button" id="exam-prev-btn" class="btn"' + (examSession.index === 0 ? " disabled" : "") + '>Previous</button>' +
                '<button type="button" id="exam-next-btn" class="btn btn-primary">' +
                (examSession.index + 1 === examSession.questions.length ? "Finish" : "Next") + '</button>' +
                '</div>';

            html += '<details class="disclosure" style="margin-top:16px;"><summary>Question map (' + answeredCount + '/' + examSession.questions.length + ' answered)</summary>' +
                '<div class="disclosure-body"><div class="quiz-nav-dots">' +
                examSession.questions.map(function (item, idx) {
                    var cls = "q-dot";
                    if (idx === examSession.index) cls += " current";
                    else if (typeof examSession.answers[item.id] === "number") cls += " answered";
                    if (examSession.flagged[item.id]) cls += " flagged";
                    return '<button type="button" class="' + cls + '" data-exam-jump="' + idx + '">' + (idx + 1) + '</button>';
                }).join("") +
                '</div></div></details></section>';
            return html;
        }

        return '<section class="quiz-panel">' +
            '<h2 style="margin:0 0 6px;">Start a timed exam</h2>' +
            '<p style="color:var(--muted);margin:0;">Countdown timer, flag markers, and answers stay hidden until you submit.</p>' +
            '<div class="exam-preset-grid">' +
            Object.keys(EXAM_PRESETS).map(function (key) {
                var p = EXAM_PRESETS[key];
                return '<button type="button" class="preset-card' + (examConfig.preset === key ? " active" : "") + '" data-exam-preset="' + key + '">' +
                    '<div class="preset-title">' + escapeHtml(p.label) + '</div>' +
                    '<div class="preset-meta">' + escapeHtml(p.meta) + '</div></button>';
            }).join("") +
            '</div>' +
            '<div class="toolbar">' +
            '<select id="exam-scope-select" aria-label="Exam topic scope">' +
            '<option value="all"' + (examConfig.scope === "all" ? " selected" : "") + '>All 8 modules</option>' +
            DATA.modules.map(function (m) {
                return '<option value="' + m.id + '"' + (examConfig.scope === m.id ? " selected" : "") + '>Module ' + m.number + ': ' + escapeHtml(m.title) + '</option>';
            }).join("") +
            '</select>' +
            '<select id="exam-lang-select" aria-label="Exam language scope">' +
            '<option value="all"' + (examConfig.lang === "all" ? " selected" : "") + '>All languages</option>' +
            '<option value="Java"' + (examConfig.lang === "Java" ? " selected" : "") + '>Java focus</option>' +
            '<option value="C++"' + (examConfig.lang === "C++" ? " selected" : "") + '>C++ focus</option>' +
            '<option value="Both"' + (examConfig.lang === "Both" ? " selected" : "") + '>Both / DSA</option>' +
            '</select>' +
            '<span class="toolbar-spacer"></span>' +
            '<button type="button" id="exam-start-btn" class="btn btn-primary">Start exam</button>' +
            '</div></section>';
    }

    function renderSyntaxDrills() {
        if (!drillSession.drills.length && state.drillFilter !== "unsolved") {
            buildDrillDeck(false);
        }

        var html = '<div class="toolbar">' +
            '<select id="drill-mod-select" aria-label="Filter drills by module">' +
            '<option value="all"' + (state.drillFilter === "all" ? " selected" : "") + '>All Modules (24)</option>' +
            '<option value="unsolved"' + (state.drillFilter === "unsolved" ? " selected" : "") + '>Unsolved (' + (DATA.codeDrills.length - state.solvedDrills.length) + ')</option>' +
            DATA.modules.map(function (m) {
                return '<option value="' + m.id + '"' + (state.drillFilter === m.id ? " selected" : "") + '>Module ' + m.number + ': ' + escapeHtml(m.title) + '</option>';
            }).join("") +
            '</select>' +
            '<select id="drill-lang-select" aria-label="Filter drills by language">' +
            '<option value="all"' + (state.drillLangFilter === "all" ? " selected" : "") + '>All Languages</option>' +
            '<option value="Java"' + (state.drillLangFilter === "Java" ? " selected" : "") + '>Java</option>' +
            '<option value="C++"' + (state.drillLangFilter === "C++" ? " selected" : "") + '>C++</option>' +
            '</select>' +
            '<span class="toolbar-spacer"></span>' +
            '<span class="meta-chip">' + state.solvedDrills.length + '/' + DATA.codeDrills.length + ' solved</span>' +
            '<button type="button" id="drill-shuffle-btn" class="btn btn-small">Shuffle</button>' +
            '</div>';

        if (!drillSession.drills.length) {
            return html + '<section class="quiz-panel"><p>All drills in this filter are solved!</p></section>';
        }

        var d = drillSession.drills[drillSession.index];
        var isSolved = state.solvedDrills.indexOf(d.id) !== -1;
        var langCls = d.language === "Java" ? "java" : (d.language === "C++" ? "cpp" : "");
        var inputCls = "drill-input" + (drillSession.checked ? (drillSession.isCorrect ? " correct" : " wrong") : "");

        html += '<section class="quiz-panel">' +
            '<div class="quiz-meta">' +
            '<span>Drill ' + (drillSession.index + 1) + ' of ' + drillSession.drills.length + '</span>' +
            '<div style="display:flex;gap:6px;">' +
            '<span class="meta-chip ' + langCls + '">' + escapeHtml(d.language) + '</span>' +
            (isSolved ? '<span class="difficulty-badge easy">Solved</span>' : '') +
            '</div></div>' +
            '<h2 class="quiz-q">' + escapeHtml(d.title) + '</h2>' +
            '<p style="color:var(--muted);margin:0;">' + escapeHtml(d.prompt) + '</p>' +
            '<div class="drill-code-box">' +
            escapeHtml(d.codeBefore) +
            '<input id="drill-answer-input" type="text" class="' + inputCls + '" value="' + escapeHtml(drillSession.inputVal) + '" placeholder="type syntax" autocomplete="off" spellcheck="false">' +
            escapeHtml(d.codeAfter) +
            '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">' +
            '<button type="button" id="drill-check-btn" class="btn btn-primary">Check answer</button>' +
            '<button type="button" id="drill-hint-btn" class="btn">Hint</button>' +
            '<button type="button" id="drill-reveal-btn" class="btn">Reveal</button>' +
            '</div>';

        if (drillSession.showHint) {
            html += '<div class="pitfall-box"><strong>Hint:</strong> ' + escapeHtml(d.hint) + '</div>';
        }
        if (drillSession.checked) {
            html += '<div class="quiz-feedback ' + (drillSession.isCorrect ? "correct" : "wrong") + '">' +
                '<strong>' + (drillSession.isCorrect ? "Exact match!" : "Expected: ") + '</strong>' +
                (drillSession.isCorrect ? "" : '<code>' + escapeHtml(d.answers[0]) + '</code>. ') +
                escapeHtml(d.explanation) + '</div>';
        } else if (drillSession.revealed) {
            html += '<div class="quiz-feedback"><strong>Answer:</strong> <code>' + escapeHtml(d.answers[0]) + '</code> — ' + escapeHtml(d.explanation) + '</div>';
        }

        html += '<div class="quiz-actions">' +
            '<button type="button" id="drill-prev-btn" class="btn">Previous</button>' +
            '<span style="font-size:12px;color:var(--muted);">Press <span class="kbd">Enter</span> to check</span>' +
            '<button type="button" id="drill-next-btn" class="btn btn-primary">Next</button>' +
            '</div></section>';

        return html;
    }

    // --- VIEW 4: FLASHCARDS ---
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
        var knownCount = Object.keys(state.cardStatus).filter(function (id) {
            return state.cardStatus[id] === "known";
        }).length;

        var html = '<header class="view-header">' +
            '<h1>Flashcards</h1>' +
            '<p class="view-subtitle">Active-recall cards across all 8 modules. Click or press Space to flip.</p>' +
            '</header>';

        html += '<div class="toolbar">' +
            '<select id="card-select" aria-label="Filter flashcard deck">' +
            '<option value="all"' + (state.cardFilter === "all" ? " selected" : "") + '>All 40 cards</option>' +
            '<option value="learning"' + (state.cardFilter === "learning" ? " selected" : "") + '>Still learning</option>' +
            DATA.modules.map(function (m) {
                return '<option value="' + m.id + '"' + (state.cardFilter === m.id ? " selected" : "") + '>Module ' + m.number + ': ' + escapeHtml(m.title) + '</option>';
            }).join("") +
            '</select>' +
            '<span class="toolbar-spacer"></span>' +
            '<span class="meta-chip">' + knownCount + '/' + DATA.flashcards.length + ' mastered</span>' +
            '<button type="button" id="deck-shuffle-btn" class="btn btn-small">Shuffle</button>' +
            '</div>';

        if (!deckSession.cards.length) {
            return html + '<section class="sheet"><p>Every card in this filter is mastered.</p></section>';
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
            '<div class="card-foot"><span>' + (deckSession.index + 1) + ' / ' + deckSession.cards.length + '</span><span>Click or Space to flip</span></div>' +
            '</div>' +
            '<div class="card-face card-back">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;">' +
            '<span class="meta-chip ' + tagCls + '">Answer</span>' +
            '<span class="meta-chip">' + escapeHtml(card.moduleId.toUpperCase()) + '</span></div>' +
            '<div><div class="card-answer">' + escapeHtml(card.back) + '</div>' +
            (card.codeHint ? '<div class="card-hint-code">' + escapeHtml(card.codeHint) + '</div>' : '') + '</div>' +
            '<div class="card-foot"><span>' + (deckSession.index + 1) + ' / ' + deckSession.cards.length + '</span><span>Rate recall below</span></div>' +
            '</div></button></div>';

        html += '<div class="flashcard-controls">' +
            '<div style="display:flex;gap:8px;">' +
            '<button type="button" id="card-prev-btn" class="btn">Previous</button>' +
            '<button type="button" id="card-next-btn" class="btn">Next</button>' +
            '</div>' +
            '<div style="display:flex;gap:8px;">' +
            '<button type="button" id="card-learning-btn" class="btn">Still learning</button>' +
            '<button type="button" id="card-known-btn" class="btn btn-done">Got it</button>' +
            '</div></div>';

        return html;
    }

    // --- VIEW 5: REFERENCE (DIFF MATRIX + CHEAT SHEET) ---
    function renderReference() {
        var tab = state.refTab || "diff";
        var html = '<header class="view-header"><div class="view-header-row">' +
            '<div><h1>Reference</h1>' +
            '<p class="view-subtitle">Quick side-by-side Java vs C++ comparisons and a printable exam cheat sheet.</p></div>' +
            (tab === "cheatsheet" ? '<button type="button" id="print-sheet-btn" class="btn btn-primary no-print">Print / PDF</button>' : '') +
            '</div></header>';

        html += '<div class="tabs-bar" role="tablist" aria-label="Reference sections">' +
            '<button type="button" role="tab" class="tab-item' + (tab === "diff" ? " active" : "") + '" data-ref-tab="diff">Java vs C++ Diff</button>' +
            '<button type="button" role="tab" class="tab-item' + (tab === "cheatsheet" ? " active" : "") + '" data-ref-tab="cheatsheet">Cheat Sheet</button>' +
            '</div>';

        if (tab === "cheatsheet") return html + renderCheatSheetBody();
        return html + renderDiffMatrixBody();
    }

    function renderDiffMatrixBody() {
        var categories = ["All", "Core", "Memory", "OOP", "STL / Collections", "Safety"];
        var rows = DATA.comparisons.filter(function (r) {
            return state.diffFilter === "All" || r.category === state.diffFilter;
        });

        var html = '<div class="toolbar"><div class="segmented" role="group" aria-label="Filter comparison categories">' +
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
                return '<tr><td><strong>' + escapeHtml(r.topic) + '</strong></td>' +
                    '<td>' + escapeHtml(r.java) + '</td>' +
                    '<td>' + escapeHtml(r.cpp) + '</td>' +
                    '<td>' + escapeHtml(r.note) + '</td></tr>';
            }).join("") +
            '</tbody></table></div>';
        return html;
    }

    function renderCheatSheetBody() {
        var html = '<div class="table-wrap"><table><thead><tr>' +
            '<th>Data Structure / Algorithm</th><th>Lookup / Access</th><th>Worst Case</th><th>Space</th><th>Note</th>' +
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
            '<section class="sheet"><h2>Collections vs STL</h2><ul class="clean-list">' +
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
            '<li>Cleanup: <code>AutoCloseable</code> vs <code>virtual ~Base()</code></li>' +
            '<li>String equality: <code>.equals()</code> vs <code>==</code></li>' +
            '<li>Null: <code>null</code> vs <code>nullptr</code></li>' +
            '</ul></section></div>';

        html += '<div class="code-grid" style="border-radius:var(--radius);overflow:hidden;border:1px solid var(--border);">' +
            '<div class="code-pane"><div class="code-pane-bar"><span class="lang-tag"><span class="lang-dot java"></span>Java Safe I/O</span></div>' +
            '<pre class="code-block"><code>' + highlightCode(
`try (var reader = Files.newBufferedReader(Path.of("data.txt"))) {
    String line;
    while ((line = reader.readLine()) != null) {
        System.out.println(line);
    }
} catch (IOException ex) {
    System.err.println(ex.getMessage());
}`, "java") + '</code></pre></div>' +
            '<div class="code-pane"><div class="code-pane-bar"><span class="lang-tag"><span class="lang-dot cpp"></span>C++20 Safe I/O</span></div>' +
            '<pre class="code-block"><code>' + highlightCode(
`std::ifstream in("data.txt");
if (!in) throw std::runtime_error("Open failed");
std::string line;
while (std::getline(in, line)) {
    std::cout << line << "\\n";
} // auto-closed by RAII destructor`, "cpp") + '</code></pre></div></div>';
        return html;
    }

    // --- VIEW 6: VS CODE SETUP ---
    function renderSetupGuide() {
        var guide = DATA.setupGuide;
        var os = state.setupOs || "windows";
        var steps = guide.platforms[os] || [];
        var checkedCount = state.setupChecklist.length;
        var totalChecks = guide.checklist.length;

        var html = '<header class="view-header">' +
            '<h1>VS Code Setup Guide</h1>' +
            '<p class="view-subtitle">Install JDK 21 and a C++20 compiler with GDB to run and debug every file in java/ and cpp/.</p>' +
            '</header>';

        html += '<div class="toolbar"><div class="segmented" role="group" aria-label="Operating system">' +
            '<button type="button" data-setup-os="windows" class="' + (os === "windows" ? "active" : "") + '">Windows</button>' +
            '<button type="button" data-setup-os="macos" class="' + (os === "macos" ? "active" : "") + '">macOS</button>' +
            '<button type="button" data-setup-os="linux" class="' + (os === "linux" ? "active" : "") + '">Linux</button>' +
            '</div></div>';

        html += '<section class="sheet">' +
            steps.map(function (st) {
                return '<div class="setup-step">' +
                    '<div class="setup-step-head"><span class="step-badge">' + st.step + '</span><h3>' + escapeHtml(st.title) + '</h3></div>' +
                    '<p>' + escapeHtml(st.summary) + '</p>' +
                    '<div class="cmd-box"><div class="code-pane-bar"><span>Command / Path</span>' +
                    '<button type="button" class="copy-btn" data-copy-raw="' + escapeHtml(st.code) + '">Copy</button></div>' +
                    '<pre><code>' + escapeHtml(st.code) + '</code></pre></div>' +
                    (st.verify ? '<p style="margin-top:10px;font-size:13.5px;color:var(--muted);">' + escapeHtml(st.verifyLabel) + '</p>' +
                    '<div class="cmd-box"><div class="code-pane-bar"><span>Verify</span>' +
                    '<button type="button" class="copy-btn" data-copy-raw="' + escapeHtml(st.verify) + '">Copy</button></div>' +
                    '<pre><code>' + escapeHtml(st.verify) + '</code></pre></div>' : '') +
                    '</div>';
            }).join("") +
            '</section>';

        html += '<details class="disclosure" style="margin-bottom:14px;"><summary>Readiness checklist (' + checkedCount + '/' + totalChecks + ' complete)</summary>' +
            '<div class="disclosure-body">' +
            guide.checklist.map(function (item) {
                var isChecked = state.setupChecklist.indexOf(item.id) !== -1;
                return '<label class="checklist-item' + (isChecked ? " checked" : "") + '">' +
                    '<input type="checkbox" data-check-id="' + escapeHtml(item.id) + '"' + (isChecked ? " checked" : "") + '>' +
                    '<span>' + escapeHtml(item.label) + '</span></label>';
            }).join("") +
            '</div></details>';

        html += '<details class="disclosure" style="margin-bottom:14px;"><summary>VS Code keyboard shortcuts</summary>' +
            '<div class="disclosure-body"><div class="table-wrap" style="margin:8px 0 0;"><table><thead><tr><th style="width:30%;">Shortcut</th><th>Action</th></tr></thead><tbody>' +
            guide.shortcuts.map(function (sc) {
                return '<tr><td class="mono-cell"><span class="kbd">' + escapeHtml(sc.keys) + '</span></td><td>' + escapeHtml(sc.action) + '</td></tr>';
            }).join("") +
            '</tbody></table></div></div></details>';

        html += '<details class="disclosure"><summary>Troubleshooting common issues (' + guide.troubleshooting.length + ')</summary>' +
            '<div class="disclosure-body">' +
            guide.troubleshooting.map(function (t) {
                return '<div class="exercise-item"><strong>' + escapeHtml(t.issue) + '</strong>' +
                    '<p style="margin:4px 0;"><strong>Cause:</strong> ' + escapeHtml(t.cause) + '</p>' +
                    '<p style="margin:0;color:var(--muted);"><strong>Fix:</strong> ' + escapeHtml(t.fix) + '</p></div>';
            }).join("") +
            '</div></details>';

        return html;
    }

    // --- Main Render & Event Binding ---
    function render() {
        updateTopbar();
        var stage = document.getElementById("app-stage");
        var isNarrow = state.view === "quiz" || state.view === "flashcards";
        stage.classList.toggle("stage-narrow", isNarrow);

        if (state.view === "courses") stage.innerHTML = renderCoursesHome();
        else if (state.view === "module") stage.innerHTML = renderModuleView();
        else if (state.view === "quiz") stage.innerHTML = renderQuizLab();
        else if (state.view === "flashcards") stage.innerHTML = renderFlashcards();
        else if (state.view === "reference") stage.innerHTML = renderReference();
        else if (state.view === "setup") stage.innerHTML = renderSetupGuide();

        bindStageEvents();
    }

    function checkCurrentDrill() {
        var d = drillSession.drills[drillSession.index];
        if (!d) return;
        var inputEl = document.getElementById("drill-answer-input");
        if (inputEl) drillSession.inputVal = inputEl.value;
        var userNorm = normalizeDrillAnswer(drillSession.inputVal);
        var ok = d.answers.some(function (ans) { return normalizeDrillAnswer(ans) === userNorm; });
        drillSession.checked = true;
        drillSession.isCorrect = ok;
        if (ok && state.solvedDrills.indexOf(d.id) === -1) {
            state.solvedDrills.push(d.id);
            saveState();
            showToast("Drill solved!");
        }
        render();
    }

    function bindStageEvents() {
        var mod = getModuleById(state.activeModuleId);

        document.querySelectorAll("[data-go-view]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                confirmLeaveExam(function () {
                    state.view = btn.dataset.goView;
                    saveState();
                    render();
                    window.scrollTo({ top: 0, behavior: "smooth" });
                });
            });
        });

        document.querySelectorAll("[data-open-mod]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                confirmLeaveExam(function () {
                    state.view = "module";
                    state.activeModuleId = btn.dataset.openMod;
                    state.moduleTab = "lesson";
                    saveState();
                    render();
                    window.scrollTo({ top: 0, behavior: "smooth" });
                });
            });
        });

        var modJump = document.getElementById("mod-jump-select");
        if (modJump) {
            modJump.addEventListener("change", function () {
                state.activeModuleId = modJump.value;
                state.moduleTab = "lesson";
                saveState();
                render();
                window.scrollTo({ top: 0, behavior: "smooth" });
            });
        }

        document.querySelectorAll("[data-mod-tab]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                state.moduleTab = btn.dataset.modTab;
                saveState();
                render();
                window.scrollTo({ top: 0, behavior: "smooth" });
            });
        });

        document.querySelectorAll("[data-ref-tab]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                state.refTab = btn.dataset.refTab;
                saveState();
                render();
            });
        });

        var homeReset = document.getElementById("home-reset-btn");
        if (homeReset) homeReset.addEventListener("click", resetAllProgress);

        var toggleDone = document.getElementById("toggle-complete-btn");
        if (toggleDone) {
            toggleDone.addEventListener("click", function () {
                var idx = state.completedModules.indexOf(mod.id);
                if (idx === -1) {
                    state.completedModules.push(mod.id);
                    showToast("Module " + mod.number + " completed");
                } else {
                    state.completedModules.splice(idx, 1);
                    showToast("Module " + mod.number + " unmarked");
                }
                saveState();
                render();
            });
        }

        document.querySelectorAll("[data-inline-qid]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                var qid = btn.dataset.inlineQid;
                var choice = parseInt(btn.dataset.inlineOpt, 10);
                if (!state.inlineAnswers) state.inlineAnswers = {};
                state.inlineAnswers[qid] = choice;
                var q = DATA.quizzes.find(function (item) { return item.id === qid; });
                if (q) recordQuizAnswer(q, choice === q.correctIndex);
                saveState();
                render();
            });
        });

        var resetInline = document.getElementById("reset-inline-btn");
        if (resetInline) {
            resetInline.addEventListener("click", function () {
                var mid = resetInline.dataset.mod;
                DATA.quizzes.filter(function (q) { return q.moduleId === mid; }).forEach(function (q) {
                    if (state.inlineAnswers) delete state.inlineAnswers[q.id];
                });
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

        document.querySelectorAll("[data-quiz-mod]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                stopExamTimer();
                state.view = "quiz";
                state.quizMode = "practice";
                state.quizFilter = btn.dataset.quizMod;
                state.quizLangFilter = "all";
                state.quizDiffFilter = "all";
                state.quizKindFilter = "all";
                startPracticeQuiz(false);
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

        // Quiz Lab toggles
        var toggleStats = document.getElementById("toggle-quiz-stats-btn");
        if (toggleStats) toggleStats.addEventListener("click", function () {
            state.showQuizStats = !state.showQuizStats;
            saveState();
            render();
        });

        var toggleMoreFilters = document.getElementById("toggle-more-filters-btn");
        if (toggleMoreFilters) toggleMoreFilters.addEventListener("click", function () {
            state.showMoreQuizFilters = !state.showMoreQuizFilters;
            saveState();
            render();
        });

        document.querySelectorAll("[data-qmode]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                if (state.quizMode === "exam" && btn.dataset.qmode !== "exam" && examSession.active) {
                    if (!window.confirm("Leave active timed exam? Your timer will stop.")) return;
                    stopExamTimer();
                    examSession.active = false;
                }
                state.quizMode = btn.dataset.qmode;
                saveState();
                render();
            });
        });

        // Practice Quiz events
        var qSelect = document.getElementById("quiz-select");
        if (qSelect) qSelect.addEventListener("change", function () { state.quizFilter = qSelect.value; startPracticeQuiz(false); render(); });
        var qLang = document.getElementById("quiz-lang-select");
        if (qLang) qLang.addEventListener("change", function () { state.quizLangFilter = qLang.value; startPracticeQuiz(false); render(); });
        var qDiff = document.getElementById("quiz-diff-select");
        if (qDiff) qDiff.addEventListener("change", function () { state.quizDiffFilter = qDiff.value; startPracticeQuiz(false); render(); });
        var qKind = document.getElementById("quiz-kind-select");
        if (qKind) qKind.addEventListener("change", function () { state.quizKindFilter = qKind.value; startPracticeQuiz(false); render(); });
        var qShuffle = document.getElementById("quiz-shuffle-btn");
        if (qShuffle) qShuffle.addEventListener("click", function () { startPracticeQuiz(true); showToast("Questions shuffled"); render(); });
        var qClear = document.getElementById("quiz-clear-filters-btn");
        if (qClear) qClear.addEventListener("click", function () {
            state.quizFilter = "all"; state.quizLangFilter = "all"; state.quizDiffFilter = "all"; state.quizKindFilter = "all";
            startPracticeQuiz(false); render();
        });
        var qRestart2 = document.getElementById("quiz-restart-btn2");
        if (qRestart2) qRestart2.addEventListener("click", function () { startPracticeQuiz(false); render(); });
        var qRetryMissed = document.getElementById("quiz-retry-missed-btn");
        if (qRetryMissed) qRetryMissed.addEventListener("click", function () {
            state.quizFilter = "missed"; state.quizLangFilter = "all"; state.quizDiffFilter = "all"; state.quizKindFilter = "all";
            startPracticeQuiz(true); render();
        });

        document.querySelectorAll("[data-quiz-opt]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                var q = quizSession.questions[quizSession.index];
                var choice = parseInt(btn.dataset.quizOpt, 10);
                quizSession.answers[q.id] = choice;
                recordQuizAnswer(q, choice === q.correctIndex);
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
                pushQuizHistory(quizSession.label, "Practice", ok, quizSession.questions.length);
                saveState();
            }
            render();
        });

        // Exam Simulator events
        document.querySelectorAll("[data-exam-preset]").forEach(function (btn) {
            btn.addEventListener("click", function () { examConfig.preset = btn.dataset.examPreset; render(); });
        });
        var eScope = document.getElementById("exam-scope-select");
        if (eScope) eScope.addEventListener("change", function () { examConfig.scope = eScope.value; });
        var eLang = document.getElementById("exam-lang-select");
        if (eLang) eLang.addEventListener("change", function () { examConfig.lang = eLang.value; });
        var eStart = document.getElementById("exam-start-btn");
        if (eStart) eStart.addEventListener("click", startTimedExam);
        var eNew = document.getElementById("exam-new-btn");
        if (eNew) eNew.addEventListener("click", function () { examSession.finished = false; examSession.active = false; render(); });
        var eRetryMissed = document.getElementById("exam-retry-missed-btn");
        if (eRetryMissed) eRetryMissed.addEventListener("click", function () {
            state.quizMode = "practice"; state.quizFilter = "missed";
            state.quizLangFilter = "all"; state.quizDiffFilter = "all"; state.quizKindFilter = "all";
            startPracticeQuiz(true); render();
        });
        var eSubmit = document.getElementById("exam-submit-btn");
        if (eSubmit) eSubmit.addEventListener("click", function () {
            var unanswered = examSession.questions.length - Object.keys(examSession.answers).length;
            var msg = unanswered > 0 ? "Submit exam now? (" + unanswered + " unanswered)" : "Submit exam and view your report?";
            if (window.confirm(msg)) submitExam(false);
        });
        var eFlag = document.getElementById("exam-flag-btn");
        if (eFlag) eFlag.addEventListener("click", function () {
            var q = examSession.questions[examSession.index];
            examSession.flagged[q.id] = !examSession.flagged[q.id];
            render();
        });
        document.querySelectorAll("[data-exam-jump]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                examSession.index = parseInt(btn.dataset.examJump, 10);
                render();
            });
        });
        document.querySelectorAll("[data-exam-opt]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                var q = examSession.questions[examSession.index];
                examSession.answers[q.id] = parseInt(btn.dataset.examOpt, 10);
                render();
            });
        });
        var ePrev = document.getElementById("exam-prev-btn");
        if (ePrev) ePrev.addEventListener("click", function () {
            if (examSession.index > 0) { examSession.index--; render(); }
        });
        var eNext = document.getElementById("exam-next-btn");
        if (eNext) eNext.addEventListener("click", function () {
            if (examSession.index + 1 < examSession.questions.length) {
                examSession.index++;
                render();
            } else if (window.confirm("You reached the last question. Submit exam now?")) {
                submitExam(false);
            }
        });

        // Syntax Drills events
        var dMod = document.getElementById("drill-mod-select");
        if (dMod) dMod.addEventListener("change", function () { state.drillFilter = dMod.value; buildDrillDeck(false); render(); });
        var dLang = document.getElementById("drill-lang-select");
        if (dLang) dLang.addEventListener("change", function () { state.drillLangFilter = dLang.value; buildDrillDeck(false); render(); });
        var dShuf = document.getElementById("drill-shuffle-btn");
        if (dShuf) dShuf.addEventListener("click", function () { buildDrillDeck(true); showToast("Drills shuffled"); render(); });
        var dInput = document.getElementById("drill-answer-input");
        if (dInput) {
            dInput.addEventListener("input", function () { drillSession.inputVal = dInput.value; });
            dInput.addEventListener("keydown", function (e) {
                if (e.key === "Enter") { e.preventDefault(); checkCurrentDrill(); }
            });
        }
        var dCheck = document.getElementById("drill-check-btn");
        if (dCheck) dCheck.addEventListener("click", checkCurrentDrill);
        var dHint = document.getElementById("drill-hint-btn");
        if (dHint) dHint.addEventListener("click", function () { drillSession.showHint = true; render(); });
        var dReveal = document.getElementById("drill-reveal-btn");
        if (dReveal) dReveal.addEventListener("click", function () {
            var d = drillSession.drills[drillSession.index];
            if (d) { drillSession.inputVal = d.answers[0]; drillSession.revealed = true; render(); }
        });
        var dPrev = document.getElementById("drill-prev-btn");
        if (dPrev) dPrev.addEventListener("click", function () {
            if (!drillSession.drills.length) return;
            drillSession.index = (drillSession.index - 1 + drillSession.drills.length) % drillSession.drills.length;
            drillSession.inputVal = ""; drillSession.checked = false; drillSession.revealed = false; drillSession.showHint = false;
            render();
        });
        var dNext = document.getElementById("drill-next-btn");
        if (dNext) dNext.addEventListener("click", function () {
            if (!drillSession.drills.length) return;
            drillSession.index = (drillSession.index + 1) % drillSession.drills.length;
            drillSession.inputVal = ""; drillSession.checked = false; drillSession.revealed = false; drillSession.showHint = false;
            render();
        });

        // Flashcards events
        var cSelect = document.getElementById("card-select");
        if (cSelect) cSelect.addEventListener("change", function () { buildDeck(cSelect.value, false); render(); });
        var cShuffle = document.getElementById("deck-shuffle-btn");
        if (cShuffle) cShuffle.addEventListener("click", function () { buildDeck(state.cardFilter, true); showToast("Deck shuffled"); render(); });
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
            btn.addEventListener("click", function () { state.setupOs = btn.dataset.setupOs; saveState(); render(); });
        });
        document.querySelectorAll("[data-check-id]").forEach(function (cb) {
            cb.addEventListener("change", function () {
                var id = cb.dataset.checkId;
                var idx = state.setupChecklist.indexOf(id);
                if (cb.checked && idx === -1) state.setupChecklist.push(id);
                if (!cb.checked && idx !== -1) state.setupChecklist.splice(idx, 1);
                saveState(); render();
            });
        });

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

    // --- Global Search (Modal) ---
    function handleSearch(query) {
        var box = document.getElementById("search-results");
        if (!box) return;
        var q = query.trim().toLowerCase();
        if (q.length < 2) {
            box.innerHTML = '<div class="search-empty">Type at least 2 characters — try <strong>RAII</strong>, <strong>HashMap</strong>, <strong>virtual</strong>, or <strong>BFS</strong>.</div>';
            return;
        }
        var matches = [];
        DATA.modules.forEach(function (m) {
            var hay = (m.title + " " + m.subtitle + " " + m.summary + " " + m.sections.map(function (s) { return s.heading + " " + s.explanation; }).join(" ")).toLowerCase();
            if (hay.indexOf(q) !== -1) {
                matches.push({ type: "module", id: m.id, title: "Module " + m.number + ": " + m.title, meta: "Lesson" });
            }
        });
        DATA.comparisons.forEach(function (c) {
            var hay = (c.topic + " " + c.java + " " + c.cpp + " " + c.note).toLowerCase();
            if (hay.indexOf(q) !== -1) {
                matches.push({ type: "diff", id: c.category, title: c.topic, meta: "Reference · Java vs C++ Diff" });
            }
        });
        DATA.quizzes.forEach(function (qz) {
            var hay = (qz.question + " " + qz.explanation + " " + (qz.code || "")).toLowerCase();
            if (hay.indexOf(q) !== -1) {
                matches.push({ type: "quiz", id: qz.id, moduleId: qz.moduleId, title: qz.question, meta: "Quiz · " + qz.language });
            }
        });
        DATA.flashcards.forEach(function (f) {
            var hay = (f.front + " " + f.back + " " + (f.codeHint || "")).toLowerCase();
            if (hay.indexOf(q) !== -1) {
                matches.push({ type: "card", id: f.id, moduleId: f.moduleId, title: f.front, meta: "Flashcard · " + f.tag });
            }
        });

        matches = matches.slice(0, 10);
        if (!matches.length) {
            box.innerHTML = '<div class="search-empty">No matches found for "' + escapeHtml(query) + '".</div>';
            return;
        }
        box.innerHTML = matches.map(function (m, idx) {
            return '<button type="button" class="search-item" data-search-idx="' + idx + '">' +
                '<div class="search-item-title">' + escapeHtml(m.title.slice(0, 74)) + '</div>' +
                '<div class="search-item-meta">' + escapeHtml(m.meta) + '</div></button>';
        }).join("");

        box.querySelectorAll("[data-search-idx]").forEach(function (btn) {
            btn.addEventListener("click", function () {
                var item = matches[parseInt(btn.dataset.searchIdx, 10)];
                confirmLeaveExam(function () {
                    if (item.type === "module") {
                        state.view = "module";
                        state.activeModuleId = item.id;
                        state.moduleTab = "lesson";
                    } else if (item.type === "diff") {
                        state.view = "reference";
                        state.refTab = "diff";
                        state.diffFilter = "All";
                    } else if (item.type === "quiz") {
                        state.view = "quiz";
                        state.quizMode = "practice";
                        state.quizFilter = "all";
                        state.quizLangFilter = "all";
                        state.quizDiffFilter = "all";
                        state.quizKindFilter = "all";
                        startPracticeQuiz(false);
                        var qIdx = quizSession.questions.findIndex(function (x) { return x.id === item.id; });
                        quizSession.index = qIdx >= 0 ? qIdx : 0;
                    } else if (item.type === "card") {
                        state.view = "flashcards";
                        buildDeck("all", false);
                        var cIdx = deckSession.cards.findIndex(function (c) { return c.id === item.id; });
                        deckSession.index = cIdx >= 0 ? cIdx : 0;
                        deckSession.flipped = false;
                    }
                    closeSearchModal();
                    closeMobileMenu();
                    saveState();
                    render();
                    window.scrollTo({ top: 0, behavior: "smooth" });
                });
            });
        });
    }

    // --- Wire Global Top Bar & Modal Events ---
    document.getElementById("brand-home-btn").addEventListener("click", function () {
        confirmLeaveExam(function () {
            state.view = "courses";
            saveState();
            closeMobileMenu();
            render();
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    });

    document.querySelectorAll(".top-link, .mobile-link[data-view]").forEach(function (btn) {
        btn.addEventListener("click", function () {
            var target = btn.dataset.view;
            if (target !== "quiz") {
                if (!confirmLeaveExam()) return;
            }
            state.view = target;
            saveState();
            closeMobileMenu();
            render();
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    });

    document.getElementById("open-search-btn").addEventListener("click", openSearchModal);
    document.getElementById("mobile-search-btn").addEventListener("click", function () {
        closeMobileMenu();
        openSearchModal();
    });
    document.getElementById("mobile-reset-btn").addEventListener("click", resetAllProgress);
    document.getElementById("close-search-btn").addEventListener("click", closeSearchModal);
    document.getElementById("search-modal").addEventListener("click", function (e) {
        if (e.target === this) closeSearchModal();
    });
    document.getElementById("global-search").addEventListener("input", function () {
        handleSearch(this.value);
    });

    document.getElementById("menu-toggle").addEventListener("click", function () {
        var menu = document.getElementById("mobile-menu");
        var open = menu.hidden;
        menu.hidden = !open;
        this.setAttribute("aria-expanded", String(open));
    });

    document.addEventListener("keydown", function (e) {
        // Ctrl+K / Cmd+K opens search modal
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
            e.preventDefault();
            var modal = document.getElementById("search-modal");
            if (modal && modal.hidden) openSearchModal();
            else closeSearchModal();
            return;
        }
        // Escape closes search modal
        if (e.key === "Escape") {
            var m = document.getElementById("search-modal");
            if (m && !m.hidden) { closeSearchModal(); return; }
        }

        var modalOpen = document.getElementById("search-modal") && !document.getElementById("search-modal").hidden;
        if (modalOpen) return;

        var tag = e.target && e.target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

        if (state.view === "flashcards") {
            if (e.code === "Space") {
                e.preventDefault();
                var el = document.getElementById("active-flashcard");
                if (el) {
                    deckSession.flipped = !deckSession.flipped;
                    el.classList.toggle("flipped", deckSession.flipped);
                }
            } else if (e.code === "ArrowRight") stepCard(1);
            else if (e.code === "ArrowLeft") stepCard(-1);
            return;
        }

        if (state.view === "quiz" && state.quizMode === "practice" && !quizSession.finished && quizSession.questions.length) {
            var k = e.key.toLowerCase();
            var idxMap = { "1": 0, "2": 1, "3": 2, "4": 3, "a": 0, "b": 1, "c": 2, "d": 3 };
            if (Object.prototype.hasOwnProperty.call(idxMap, k)) {
                var q = quizSession.questions[quizSession.index];
                if (q && typeof quizSession.answers[q.id] !== "number") {
                    var choice = idxMap[k];
                    quizSession.answers[q.id] = choice;
                    recordQuizAnswer(q, choice === q.correctIndex);
                    saveState();
                    render();
                }
            }
        }
    });

    // Boot
    render();
})();
