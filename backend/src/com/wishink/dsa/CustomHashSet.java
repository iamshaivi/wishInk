package com.wishink.dsa;

/**
 * Custom generic HashSet backed by {@link CustomHashMap} without {@code java.util}.
 *
 * @param <T> element type
 */
public class CustomHashSet<T> {
    private static final Object PRESENT = new Object();
    private final CustomHashMap<T, Object> map = new CustomHashMap<>();

    /** Big-O: O(n) worst-case | Omega: Ω(1) | Theta: Θ(1) average */
    public boolean add(T item) {
        boolean existed = map.containsKey(item);
        map.put(item, PRESENT);
        return !existed;
    }

    /** Big-O: O(n) worst-case | Omega: Ω(1) | Theta: Θ(1) average */
    public boolean contains(T item) { return map.containsKey(item); }

    /** Big-O: O(n) worst-case | Omega: Ω(1) | Theta: Θ(1) average */
    public boolean remove(T item) { return map.remove(item) != null; }

    /** Big-O: O(1) | Omega: Ω(1) | Theta: Θ(1) */
    public int size() { return map.size(); }

    /** Big-O: O(m + n) | Omega: Ω(m + n) | Theta: Θ(m + n) */
    public Object[] toArray() { return map.keysArray(); }
}
