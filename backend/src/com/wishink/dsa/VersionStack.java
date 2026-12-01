package com.wishink.dsa;

/**
 * Custom generic Stack built on a linked node structure (no {@code java.util}).
 * Implements File/Wishlist Versioning (Undo/Redo) and Parenthesis/Tag Matching
 * for {@code [spoiler]...[/spoiler]} and {@code (note)} tags.
 *
 * @param <T> element type
 */
public class VersionStack<T> {

    private static final class StackNode<T> {
        final T value;
        final StackNode<T> next;
        StackNode(T value, StackNode<T> next) { this.value = value; this.next = next; }
    }

    public static final class ValidationResult {
        public final boolean valid;
        public final String message;
        public final int errorIndex;
        public final int spoilerBlockCount;
        public final int noteTagCount;

        public ValidationResult(boolean valid, String message, int errorIndex, int spoilerBlockCount, int noteTagCount) {
            this.valid = valid;
            this.message = message;
            this.errorIndex = errorIndex;
            this.spoilerBlockCount = spoilerBlockCount;
            this.noteTagCount = noteTagCount;
        }
    }

    public static final class VersionHistory<S> {
        private final VersionStack<S> undoStack = new VersionStack<>();
        private final VersionStack<S> redoStack = new VersionStack<>();
        private S current;

        /** Big-O: O(1) | Omega: Ω(1) | Theta: Θ(1) */
        public VersionHistory(S initialState) { this.current = initialState; }

        /** Big-O: O(1) | Omega: Ω(1) | Theta: Θ(1) */
        public void commit(S newState) {
            if (current != null) undoStack.push(current);
            current = newState;
            redoStack.clear();
        }

        /** Big-O: O(1) | Omega: Ω(1) | Theta: Θ(1) */
        public boolean undo() {
            if (undoStack.isEmpty()) return false;
            redoStack.push(current);
            current = undoStack.pop();
            return true;
        }

        /** Big-O: O(1) | Omega: Ω(1) | Theta: Θ(1) */
        public boolean redo() {
            if (redoStack.isEmpty()) return false;
            undoStack.push(current);
            current = redoStack.pop();
            return true;
        }

        /** Big-O: O(1) | Omega: Ω(1) | Theta: Θ(1) */
        public S getCurrent() { return current; }
        /** Big-O: O(1) | Omega: Ω(1) | Theta: Θ(1) */
        public int undoCount() { return undoStack.size(); }
        /** Big-O: O(1) | Omega: Ω(1) | Theta: Θ(1) */
        public int redoCount() { return redoStack.size(); }
    }

    private StackNode<T> top;
    private int size;

    /** Big-O: O(1) | Omega: Ω(1) | Theta: Θ(1) */
    public void push(T item) { top = new StackNode<>(item, top); size++; }

    /** Big-O: O(1) | Omega: Ω(1) | Theta: Θ(1) */
    public T pop() {
        if (isEmpty()) throw new IllegalStateException("VersionStack underflow");
        T val = top.value;
        top = top.next;
        size--;
        return val;
    }

    /** Big-O: O(1) | Omega: Ω(1) | Theta: Θ(1) */
    public T peek() {
        if (isEmpty()) throw new IllegalStateException("VersionStack is empty");
        return top.value;
    }

    /** Big-O: O(1) | Omega: Ω(1) | Theta: Θ(1) */
    public boolean isEmpty() { return size == 0; }
    /** Big-O: O(1) | Omega: Ω(1) | Theta: Θ(1) */
    public int size() { return size; }
    /** Big-O: O(1) | Omega: Ω(1) | Theta: Θ(1) */
    public void clear() { top = null; size = 0; }

    /**
     * Big-O: O(n) | Omega: Ω(1) on early mismatch | Theta: Θ(n)
     */
    public static ValidationResult validateJournalMarkup(String text) {
        if (text == null || text.isEmpty()) {
            return new ValidationResult(true, "Empty note — all brackets and tags balanced.", -1, 0, 0);
        }
        VersionStack<Character> bracketStack = new VersionStack<>();
        VersionStack<Integer> indexStack = new VersionStack<>();
        VersionStack<Integer> spoilerStack = new VersionStack<>();
        int spoilers = 0, notes = 0;

        for (int i = 0; i < text.length(); i++) {
            if (text.startsWith("[spoiler]", i)) spoilerStack.push(i);
            else if (text.startsWith("[/spoiler]", i)) {
                if (spoilerStack.isEmpty()) return new ValidationResult(false, "Unexpected [/spoiler]", i, spoilers, notes);
                spoilerStack.pop();
                spoilers++;
            } else if (text.startsWith("(note)", i) || text.startsWith("(note:", i)) {
                notes++;
            }

            char ch = text.charAt(i);
            if (ch == '(' || ch == '[' || ch == '{') {
                bracketStack.push(ch);
                indexStack.push(i);
            } else if (ch == ')' || ch == ']' || ch == '}') {
                if (bracketStack.isEmpty()) return new ValidationResult(false, "Unmatched closing " + ch, i, spoilers, notes);
                char open = bracketStack.pop();
                indexStack.pop();
                if (!matches(open, ch)) return new ValidationResult(false, "Mismatched " + open + " and " + ch, i, spoilers, notes);
            }
        }
        if (!bracketStack.isEmpty()) return new ValidationResult(false, "Unclosed " + bracketStack.peek(), indexStack.peek(), spoilers, notes);
        if (!spoilerStack.isEmpty()) return new ValidationResult(false, "Unclosed [spoiler]", spoilerStack.peek(), spoilers, notes);
        return new ValidationResult(true, "Balanced: " + notes + " (note) tag(s) & " + spoilers + " [spoiler] block(s).", -1, spoilers, notes);
    }

    private static boolean matches(char open, char close) {
        return (open == '(' && close == ')') || (open == '[' && close == ']') || (open == '{' && close == '}');
    }
}
