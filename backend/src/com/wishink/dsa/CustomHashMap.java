package com.wishink.dsa;

/**
 * Custom generic HashMap implemented from scratch using Separate Chaining.
 * Avoids {@code java.util.HashMap} so all graph and hashing algorithms in
 * {@code com.wishink.dsa} remain self-contained.
 *
 * @param <K> key type
 * @param <V> value type
 */
public class CustomHashMap<K, V> {

    private static final int DEFAULT_CAPACITY = 32;
    private static final double LOAD_FACTOR_THRESHOLD = 0.75;

    private static final class EntryNode<K, V> {
        final K key;
        V value;
        final int hash;
        EntryNode<K, V> next;

        EntryNode(K key, V value, int hash, EntryNode<K, V> next) {
            this.key = key;
            this.value = value;
            this.hash = hash;
            this.next = next;
        }
    }

    @SuppressWarnings("unchecked")
    private EntryNode<K, V>[] buckets;
    private int size;

    /**
     * Big-O: O(m) | Omega: Ω(m) | Theta: Θ(m)
     */
    @SuppressWarnings("unchecked")
    public CustomHashMap() {
        this.buckets = (EntryNode<K, V>[]) new EntryNode[DEFAULT_CAPACITY];
        this.size = 0;
    }

    private int spreadHash(K key) {
        if (key == null) return 0;
        int h = key.hashCode();
        h ^= (h >>> 16);
        return h & 0x7FFFFFFF;
    }

    /**
     * Big-O: O(n) worst-case | Omega: Ω(1) | Theta: Θ(1) average
     */
    public void put(K key, V value) {
        if ((double) (size + 1) / buckets.length > LOAD_FACTOR_THRESHOLD) rehash(buckets.length * 2);
        int h = spreadHash(key);
        int idx = h % buckets.length;
        EntryNode<K, V> curr = buckets[idx];
        while (curr != null) {
            if (curr.hash == h && keysEqual(curr.key, key)) {
                curr.value = value;
                return;
            }
            curr = curr.next;
        }
        buckets[idx] = new EntryNode<>(key, value, h, buckets[idx]);
        size++;
    }

    /**
     * Big-O: O(n) worst-case | Omega: Ω(1) | Theta: Θ(1) average
     */
    public V get(K key) {
        int h = spreadHash(key);
        int idx = h % buckets.length;
        EntryNode<K, V> curr = buckets[idx];
        while (curr != null) {
            if (curr.hash == h && keysEqual(curr.key, key)) return curr.value;
            curr = curr.next;
        }
        return null;
    }

    /**
     * Big-O: O(n) worst-case | Omega: Ω(1) | Theta: Θ(1) average
     */
    public boolean containsKey(K key) {
        int h = spreadHash(key);
        int idx = h % buckets.length;
        EntryNode<K, V> curr = buckets[idx];
        while (curr != null) {
            if (curr.hash == h && keysEqual(curr.key, key)) return true;
            curr = curr.next;
        }
        return false;
    }

    /**
     * Big-O: O(n) worst-case | Omega: Ω(1) | Theta: Θ(1) average
     */
    public V remove(K key) {
        int h = spreadHash(key);
        int idx = h % buckets.length;
        EntryNode<K, V> curr = buckets[idx];
        EntryNode<K, V> prev = null;
        while (curr != null) {
            if (curr.hash == h && keysEqual(curr.key, key)) {
                if (prev == null) buckets[idx] = curr.next;
                else prev.next = curr.next;
                size--;
                return curr.value;
            }
            prev = curr;
            curr = curr.next;
        }
        return null;
    }

    /**
     * Big-O: O(m + n) | Omega: Ω(m + n) | Theta: Θ(m + n)
     */
    public Object[] keysArray() {
        Object[] result = new Object[size];
        int k = 0;
        for (int i = 0; i < buckets.length; i++) {
            EntryNode<K, V> curr = buckets[i];
            while (curr != null) {
                result[k++] = curr.key;
                curr = curr.next;
            }
        }
        return result;
    }

    /**
     * Big-O: O(1) | Omega: Ω(1) | Theta: Θ(1)
     */
    public int size() { return size; }

    @SuppressWarnings("unchecked")
    private void rehash(int newCapacity) {
        EntryNode<K, V>[] oldBuckets = buckets;
        buckets = (EntryNode<K, V>[]) new EntryNode[newCapacity];
        for (int i = 0; i < oldBuckets.length; i++) {
            EntryNode<K, V> curr = oldBuckets[i];
            while (curr != null) {
                EntryNode<K, V> next = curr.next;
                int newIdx = curr.hash % newCapacity;
                curr.next = buckets[newIdx];
                buckets[newIdx] = curr;
                curr = next;
            }
        }
    }

    private boolean keysEqual(K a, K b) {
        return a == b || (a != null && a.equals(b));
    }
}
