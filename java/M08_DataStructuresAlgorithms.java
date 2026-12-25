import java.util.*;

/**
 * Module 08: Data Structures & Algorithms (Linked List, BST, Graph BFS/DFS,
 * Binary Search, Merge Sort, Quick Sort, and Dynamic Programming).
 * Run: javac M08_DataStructuresAlgorithms.java && java M08_DataStructuresAlgorithms
 */
public class M08_DataStructuresAlgorithms {

    // --- 1. Singly Linked List ---
    static class LinkedList {
        static class Node {
            int val;
            Node next;
            Node(int val) { this.val = val; }
        }
        Node head;

        void pushBack(int val) {
            if (head == null) { head = new Node(val); return; }
            Node cur = head;
            while (cur.next != null) cur = cur.next;
            cur.next = new Node(val);
        }

        boolean deleteFirst(int target) {
            if (head == null) return false;
            if (head.val == target) { head = head.next; return true; }
            Node cur = head;
            while (cur.next != null && cur.next.val != target) cur = cur.next;
            if (cur.next == null) return false;
            cur.next = cur.next.next;
            return true;
        }

        String format() {
            StringBuilder sb = new StringBuilder();
            for (Node cur = head; cur != null; cur = cur.next) {
                sb.append(cur.val).append(cur.next != null ? " -> " : " -> null");
            }
            return sb.length() == 0 ? "null" : sb.toString();
        }
    }

    // --- 2. Binary Search Tree ---
    static class BST {
        static class Node {
            int val;
            Node left, right;
            Node(int val) { this.val = val; }
        }
        Node root;

        void insert(int val) { root = insertRec(root, val); }
        private Node insertRec(Node node, int val) {
            if (node == null) return new Node(val);
            if (val < node.val) node.left = insertRec(node.left, val);
            else if (val > node.val) node.right = insertRec(node.right, val);
            return node;
        }

        boolean search(int target) {
            Node cur = root;
            while (cur != null) {
                if (target == cur.val) return true;
                cur = target < cur.val ? cur.left : cur.right;
            }
            return false;
        }

        List<Integer> inorder() {
            List<Integer> out = new ArrayList<>();
            inorderRec(root, out);
            return out;
        }
        private void inorderRec(Node node, List<Integer> out) {
            if (node == null) return;
            inorderRec(node.left, out);
            out.add(node.val);
            inorderRec(node.right, out);
        }
    }

    // --- 3. Graph BFS & DFS ---
    static List<Integer> bfs(Map<Integer, List<Integer>> graph, int start) {
        List<Integer> order = new ArrayList<>();
        Set<Integer> visited = new HashSet<>();
        Queue<Integer> q = new ArrayDeque<>();
        visited.add(start);
        q.offer(start);
        while (!q.isEmpty()) {
            int u = q.poll();
            order.add(u);
            for (int v : graph.getOrDefault(u, List.of())) {
                if (visited.add(v)) q.offer(v);
            }
        }
        return order;
    }

    static List<Integer> dfs(Map<Integer, List<Integer>> graph, int start) {
        List<Integer> order = new ArrayList<>();
        Set<Integer> visited = new HashSet<>();
        dfsRec(graph, start, visited, order);
        return order;
    }
    private static void dfsRec(Map<Integer, List<Integer>> g, int u, Set<Integer> vis, List<Integer> out) {
        vis.add(u);
        out.add(u);
        for (int v : g.getOrDefault(u, List.of())) {
            if (!vis.contains(v)) dfsRec(g, v, vis, out);
        }
    }

    // --- 4. Binary Search ---
    static int binarySearch(int[] arr, int target) {
        int lo = 0, hi = arr.length - 1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2; // Avoids overflow vs (lo + hi) / 2
            if (arr[mid] == target) return mid;
            if (arr[mid] < target) lo = mid + 1;
            else hi = mid - 1;
        }
        return -1;
    }

    // --- 5. Merge Sort ---
    static void mergeSort(int[] arr, int lo, int hi) {
        if (lo >= hi) return;
        int mid = lo + (hi - lo) / 2;
        mergeSort(arr, lo, mid);
        mergeSort(arr, mid + 1, hi);
        int[] temp = new int[hi - lo + 1];
        int i = lo, j = mid + 1, k = 0;
        while (i <= mid && j <= hi) temp[k++] = arr[i] <= arr[j] ? arr[i++] : arr[j++];
        while (i <= mid) temp[k++] = arr[i++];
        while (j <= hi) temp[k++] = arr[j++];
        System.arraycopy(temp, 0, arr, lo, temp.length);
    }

    // --- 6. Quick Sort ---
    static void quickSort(int[] arr, int lo, int hi) {
        if (lo >= hi) return;
        int p = partition(arr, lo, hi);
        quickSort(arr, lo, p - 1);
        quickSort(arr, p + 1, hi);
    }
    private static int partition(int[] arr, int lo, int hi) {
        int pivot = arr[hi];
        int i = lo;
        for (int j = lo; j < hi; j++) {
            if (arr[j] <= pivot) {
                int tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
                i++;
            }
        }
        int tmp = arr[i]; arr[i] = arr[hi]; arr[hi] = tmp;
        return i;
    }

    // --- 7. Dynamic Programming: Fibonacci (memo & tab) + Coin Change ---
    static long fibMemo(int n, long[] memo) {
        if (n <= 1) return n;
        if (memo[n] != -1) return memo[n];
        return memo[n] = fibMemo(n - 1, memo) + fibMemo(n - 2, memo);
    }

    static long fibTab(int n) {
        if (n <= 1) return n;
        long[] dp = new long[n + 1];
        dp[1] = 1;
        for (int i = 2; i <= n; i++) dp[i] = dp[i - 1] + dp[i - 2];
        return dp[n];
    }

    static int coinChangeMin(int[] coins, int amount) {
        int inf = amount + 1;
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, inf);
        dp[0] = 0;
        for (int a = 1; a <= amount; a++) {
            for (int c : coins) {
                if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);
            }
        }
        return dp[amount] > amount ? -1 : dp[amount];
    }

    public static void main(String[] args) {
        System.out.println("=== Module 08: Data Structures & Algorithms ===\n");

        LinkedList list = new LinkedList();
        list.pushBack(10); list.pushBack(20); list.pushBack(30);
        list.deleteFirst(20);
        System.out.println("LinkedList after delete(20): " + list.format());

        BST bst = new BST();
        for (int v : new int[] { 50, 30, 70, 20, 40, 60, 80 }) bst.insert(v);
        System.out.println("BST inorder (sorted)       : " + bst.inorder());
        System.out.println("BST search(60)             : " + bst.search(60));

        Map<Integer, List<Integer>> graph = Map.of(
            0, List.of(1, 2),
            1, List.of(3, 4),
            2, List.of(5),
            3, List.of(),
            4, List.of(5),
            5, List.of()
        );
        System.out.println("Graph BFS from 0           : " + bfs(graph, 0));
        System.out.println("Graph DFS from 0           : " + dfs(graph, 0));

        int[] a1 = { 38, 27, 43, 3, 9, 82, 10 };
        mergeSort(a1, 0, a1.length - 1);
        System.out.println("Merge Sort result          : " + Arrays.toString(a1));

        int[] a2 = { 12, 4, 56, 17, 8, 23 };
        quickSort(a2, 0, a2.length - 1);
        System.out.println("Quick Sort result          : " + Arrays.toString(a2));
        System.out.println("Binary Search 27 in a1     : index " + binarySearch(a1, 27));

        long[] memo = new long[41];
        Arrays.fill(memo, -1);
        System.out.println("DP Fib(40) memo / tab      : " + fibMemo(40, memo) + " / " + fibTab(40));
        System.out.println("DP CoinChange({1,3,4}, 6)  : " + coinChangeMin(new int[] { 1, 3, 4 }, 6) + " coins");
    }
}
