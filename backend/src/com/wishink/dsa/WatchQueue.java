package com.wishink.dsa;

/**
 * Custom circular Queue implemented using a dynamically-resizable circular array
 * (no {@code java.util}) for the "Up Next" watchlist queue.
 *
 * @param <T> element type
 */
public class WatchQueue<T> {
    private Object[] buffer;
    private int front;
    private int rear;
    private int size;

    /** Big-O: O(c) | Omega: Ω(c) | Theta: Θ(c) */
    public WatchQueue(int initialCapacity) {
        if (initialCapacity < 2) initialCapacity = 8;
        this.buffer = new Object[initialCapacity];
    }

    /** Big-O: O(n) resize, O(1) amortized | Omega: Ω(1) | Theta: Θ(1) amortized */
    public void enqueue(T item) {
        if (size == buffer.length) resize(buffer.length * 2);
        buffer[rear] = item;
        rear = (rear + 1) % buffer.length;
        size++;
    }

    /** Big-O: O(1) | Omega: Ω(1) | Theta: Θ(1) */
    @SuppressWarnings("unchecked")
    public T dequeue() {
        if (isEmpty()) throw new IllegalStateException("WatchQueue underflow");
        T item = (T) buffer[front];
        buffer[front] = null;
        front = (front + 1) % buffer.length;
        size--;
        return item;
    }

    /** Big-O: O(n) | Omega: Ω(1) | Theta: Θ(n) */
    public boolean remove(T target) {
        if (isEmpty() || target == null) return false;
        int matchOffset = -1;
        for (int i = 0; i < size; i++) {
            if (target.equals(buffer[(front + i) % buffer.length])) {
                matchOffset = i;
                break;
            }
        }
        if (matchOffset == -1) return false;
        for (int i = matchOffset; i < size - 1; i++) {
            buffer[(front + i) % buffer.length] = buffer[(front + i + 1) % buffer.length];
        }
        rear = (front + size - 1) % buffer.length;
        buffer[rear] = null;
        size--;
        return true;
    }

    /** Big-O: O(1) | Omega: Ω(1) | Theta: Θ(1) */
    public int size() { return size; }
    /** Big-O: O(1) | Omega: Ω(1) | Theta: Θ(1) */
    public boolean isEmpty() { return size == 0; }

    private void resize(int newCapacity) {
        Object[] nextBuffer = new Object[newCapacity];
        for (int i = 0; i < size; i++) nextBuffer[i] = buffer[(front + i) % buffer.length];
        buffer = nextBuffer;
        front = 0;
        rear = size;
    }
}
