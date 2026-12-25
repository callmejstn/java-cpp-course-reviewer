import java.util.*;

/**
 * Module 06: Generics, Collections Framework, Lambdas, and Streams.
 * Run: javac M06_GenericsAndCollections.java && java M06_GenericsAndCollections
 */
public class M06_GenericsAndCollections {

    // Generic class with a single type parameter
    static class Box<T> {
        private T value;
        public Box(T value) { this.value = value; }
        public T get() { return value; }
        public void set(T value) { this.value = value; }
        @Override
        public String toString() { return "Box(" + value + ")"; }
    }

    // Generic Pair class
    static class Pair<K, V> {
        private final K key;
        private final V value;
        public Pair(K key, V value) { this.key = key; this.value = value; }
        public K getKey() { return key; }
        public V getValue() { return value; }
        @Override
        public String toString() { return "(" + key + ", " + value + ")"; }
    }

    public static void main(String[] args) {
        System.out.println("=== Module 06: Generics & Collections ===\n");

        // 1. Custom generics
        Box<String> label = new Box<>("Algorithms");
        Pair<String, Integer> entry = new Pair<>("Credits", 3);
        System.out.println(label + " | " + entry + "\n");

        // 2. ArrayList + sorting with Comparator lambda
        List<String> courses = new ArrayList<>(List.of("DSA", "OS", "Compilers", "AI", "Databases"));
        courses.sort(Comparator.comparingInt(String::length).thenComparing(Comparator.naturalOrder()));
        System.out.println("Sorted by length then alpha: " + courses);

        // 3. HashMap: word frequency counter
        String sentence = "java is fast and java is portable and cpp is fast";
        Map<String, Integer> freq = new HashMap<>();
        for (String word : sentence.split(" ")) {
            freq.put(word, freq.getOrDefault(word, 0) + 1);
        }
        System.out.println("Word counts (HashMap): " + freq);

        // 4. HashSet: unique elements
        Set<Integer> unique = new HashSet<>(List.of(3, 1, 4, 1, 5, 9, 3));
        System.out.println("Unique numbers (HashSet): " + unique);

        // 5. ArrayDeque as Stack (LIFO) and Queue (FIFO)
        Deque<String> stack = new ArrayDeque<>();
        stack.push("first");
        stack.push("second");
        System.out.println("Stack pop (LIFO): " + stack.pop());

        Queue<String> queue = new ArrayDeque<>();
        queue.offer("task1");
        queue.offer("task2");
        System.out.println("Queue poll (FIFO): " + queue.poll());

        // 6. PriorityQueue (min-heap by default)
        PriorityQueue<Integer> minHeap = new PriorityQueue<>(List.of(42, 7, 19, 3, 25));
        System.out.println("Min-Heap poll order: " + minHeap.poll() + ", " + minHeap.poll() + ", " + minHeap.poll() + "\n");

        // 7. Streams pipeline: filter -> map -> reduce
        List<Integer> numbers = List.of(1, 2, 3, 4, 5, 6, 7, 8);
        int sumOfEvenSquares = numbers.stream()
                .filter(n -> n % 2 == 0)
                .map(n -> n * n)
                .reduce(0, Integer::sum);
        System.out.println("Sum of squares of even numbers (1..8) = " + sumOfEvenSquares);
    }
}
