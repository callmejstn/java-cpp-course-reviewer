// Module 08: Data Structures & Algorithms (Linked List, BST with unique_ptr,
// Graph BFS/DFS, Binary Search, Merge Sort, Quick Sort, and Dynamic Programming).
// Build & Run: g++ -std=c++20 -Wall -Wextra -g m08_data_structures_algorithms.cpp -o m08_data_structures_algorithms && ./m08_data_structures_algorithms

#include <algorithm>
#include <iostream>
#include <memory>
#include <queue>
#include <unordered_map>
#include <unordered_set>
#include <utility>
#include <vector>

// --- 1. Singly Linked List (using unique_ptr for leak-free ownership) ---
class LinkedList {
    struct Node {
        int val;
        std::unique_ptr<Node> next;
        explicit Node(int v) : val(v) {}
    };
    std::unique_ptr<Node> head;

public:
    void pushBack(int val) {
        if (!head) { head = std::make_unique<Node>(val); return; }
        Node* cur = head.get();
        while (cur->next) cur = cur->next.get();
        cur->next = std::make_unique<Node>(val);
    }

    bool deleteFirst(int target) {
        if (!head) return false;
        if (head->val == target) { head = std::move(head->next); return true; }
        Node* cur = head.get();
        while (cur->next && cur->next->val != target) cur = cur->next.get();
        if (!cur->next) return false;
        cur->next = std::move(cur->next->next);
        return true;
    }

    void print() const {
        for (const Node* cur = head.get(); cur != nullptr; cur = cur->next.get()) {
            std::cout << cur->val << " -> ";
        }
        std::cout << "null\n";
    }
};

// --- 2. Binary Search Tree (using unique_ptr nodes -> zero leaks!) ---
class BST {
    struct Node {
        int val;
        std::unique_ptr<Node> left;
        std::unique_ptr<Node> right;
        explicit Node(int v) : val(v) {}
    };
    std::unique_ptr<Node> root;

    void insertRec(std::unique_ptr<Node>& node, int val) {
        if (!node) { node = std::make_unique<Node>(val); return; }
        if (val < node->val) insertRec(node->left, val);
        else if (val > node->val) insertRec(node->right, val);
    }

    void inorderRec(const Node* node, std::vector<int>& out) const {
        if (!node) return;
        inorderRec(node->left.get(), out);
        out.push_back(node->val);
        inorderRec(node->right.get(), out);
    }

public:
    void insert(int val) { insertRec(root, val); }

    bool search(int target) const {
        const Node* cur = root.get();
        while (cur != nullptr) {
            if (target == cur->val) return true;
            cur = (target < cur->val) ? cur->left.get() : cur->right.get();
        }
        return false;
    }

    std::vector<int> inorder() const {
        std::vector<int> out;
        inorderRec(root.get(), out);
        return out;
    }
};

// --- 3. Graph BFS & DFS ---
using Graph = std::unordered_map<int, std::vector<int>>;

std::vector<int> bfs(const Graph& g, int start) {
    std::vector<int> order;
    std::unordered_set<int> visited;
    std::queue<int> q;
    visited.insert(start);
    q.push(start);
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        order.push_back(u);
        if (auto found = g.find(u); found != g.end()) {
            for (int v : found->second) {
                if (visited.insert(v).second) q.push(v);
            }
        }
    }
    return order;
}

void dfsRec(const Graph& g, int u, std::unordered_set<int>& vis, std::vector<int>& out) {
    vis.insert(u);
    out.push_back(u);
    if (auto found = g.find(u); found != g.end()) {
        for (int v : found->second) {
            if (!vis.contains(v)) dfsRec(g, v, vis, out);
        }
    }
}

std::vector<int> dfs(const Graph& g, int start) {
    std::vector<int> order;
    std::unordered_set<int> visited;
    dfsRec(g, start, visited, order);
    return order;
}

// --- 4. Binary Search ---
int binarySearch(const std::vector<int>& arr, int target) {
    int lo = 0, hi = static_cast<int>(arr.size()) - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}

// --- 5. Merge Sort ---
void mergeSort(std::vector<int>& arr, int lo, int hi) {
    if (lo >= hi) return;
    int mid = lo + (hi - lo) / 2;
    mergeSort(arr, lo, mid);
    mergeSort(arr, mid + 1, hi);
    std::vector<int> temp;
    temp.reserve(hi - lo + 1);
    int i = lo, j = mid + 1;
    while (i <= mid && j <= hi) {
        temp.push_back(arr[i] <= arr[j] ? arr[i++] : arr[j++]);
    }
    while (i <= mid) temp.push_back(arr[i++]);
    while (j <= hi) temp.push_back(arr[j++]);
    std::copy(temp.begin(), temp.end(), arr.begin() + lo);
}

// --- 6. Quick Sort ---
int partition(std::vector<int>& arr, int lo, int hi) {
    int pivot = arr[hi];
    int i = lo;
    for (int j = lo; j < hi; ++j) {
        if (arr[j] <= pivot) {
            std::swap(arr[i], arr[j]);
            ++i;
        }
    }
    std::swap(arr[i], arr[hi]);
    return i;
}

void quickSort(std::vector<int>& arr, int lo, int hi) {
    if (lo >= hi) return;
    int p = partition(arr, lo, hi);
    quickSort(arr, lo, p - 1);
    quickSort(arr, p + 1, hi);
}

// --- 7. Dynamic Programming ---
long long fibMemo(int n, std::vector<long long>& memo) {
    if (n <= 1) return n;
    if (memo[n] != -1) return memo[n];
    return memo[n] = fibMemo(n - 1, memo) + fibMemo(n - 2, memo);
}

long long fibTab(int n) {
    if (n <= 1) return n;
    std::vector<long long> dp(n + 1, 0);
    dp[1] = 1;
    for (int i = 2; i <= n; ++i) dp[i] = dp[i - 1] + dp[i - 2];
    return dp[n];
}

int coinChangeMin(const std::vector<int>& coins, int amount) {
    const int inf = amount + 1;
    std::vector<int> dp(amount + 1, inf);
    dp[0] = 0;
    for (int a = 1; a <= amount; ++a) {
        for (int c : coins) {
            if (c <= a) dp[a] = std::min(dp[a], dp[a - c] + 1);
        }
    }
    return dp[amount] > amount ? -1 : dp[amount];
}

void printVec(const std::vector<int>& v) {
    std::cout << "[";
    for (std::size_t i = 0; i < v.size(); ++i) {
        std::cout << v[i] << (i + 1 < v.size() ? ", " : "");
    }
    std::cout << "]";
}

int main() {
    std::cout << "=== Module 08: Data Structures & Algorithms (C++20) ===\n\n";

    LinkedList list;
    list.pushBack(10); list.pushBack(20); list.pushBack(30);
    list.deleteFirst(20);
    std::cout << "LinkedList after delete(20): ";
    list.print();

    BST bst;
    for (int v : { 50, 30, 70, 20, 40, 60, 80 }) bst.insert(v);
    std::cout << "BST inorder (sorted)       : "; printVec(bst.inorder()); std::cout << "\n";
    std::cout << "BST search(60)             : " << std::boolalpha << bst.search(60) << "\n";

    Graph graph = {
        { 0, { 1, 2 } },
        { 1, { 3, 4 } },
        { 2, { 5 } },
        { 3, {} },
        { 4, { 5 } },
        { 5, {} }
    };
    std::cout << "Graph BFS from 0           : "; printVec(bfs(graph, 0)); std::cout << "\n";
    std::cout << "Graph DFS from 0           : "; printVec(dfs(graph, 0)); std::cout << "\n";

    std::vector<int> a1 = { 38, 27, 43, 3, 9, 82, 10 };
    mergeSort(a1, 0, static_cast<int>(a1.size()) - 1);
    std::cout << "Merge Sort result          : "; printVec(a1); std::cout << "\n";

    std::vector<int> a2 = { 12, 4, 56, 17, 8, 23 };
    quickSort(a2, 0, static_cast<int>(a2.size()) - 1);
    std::cout << "Quick Sort result          : "; printVec(a2); std::cout << "\n";
    std::cout << "Binary Search 27 in a1     : index " << binarySearch(a1, 27) << "\n";

    std::vector<long long> memo(41, -1);
    std::cout << "DP Fib(40) memo / tab      : " << fibMemo(40, memo) << " / " << fibTab(40) << "\n";
    std::cout << "DP CoinChange({1,3,4}, 6)  : " << coinChangeMin({ 1, 3, 4 }, 6) << " coins\n";
    return 0;
}
