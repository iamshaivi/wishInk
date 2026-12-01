package com.wishink.dsa;

/**
 * Custom Binary Search Tree indexing media cards by composite key
 * {@code (rating, year, id)} with Insert, Search, Delete, LCA, and Runway Reservation.
 */
public class MediaBST {

    public static final class MediaIndexEntry {
        public final String id, title, category;
        public final double rating;
        public final int year;

        public MediaIndexEntry(String id, String title, String category, double rating, int year) {
            this.id = id; this.title = title; this.category = category; this.rating = rating; this.year = year;
        }
    }

    private static final class BSTNode {
        MediaIndexEntry entry;
        BSTNode left, right;
        BSTNode(MediaIndexEntry entry) { this.entry = entry; }
    }

    public static final class LCAResult {
        public final MediaIndexEntry lcaNode;
        public final String sharedGenreAncestor;
        public LCAResult(MediaIndexEntry lcaNode, String sharedGenreAncestor) {
            this.lcaNode = lcaNode; this.sharedGenreAncestor = sharedGenreAncestor;
        }
    }

    public static final class EpisodeSlot {
        public final long timeMinutes;
        public final String title;
        public EpisodeSlot(long timeMinutes, String title) { this.timeMinutes = timeMinutes; this.title = title; }
    }

    private static final class RunwayNode {
        EpisodeSlot slot;
        RunwayNode left, right;
        RunwayNode(EpisodeSlot slot) { this.slot = slot; }
    }

    private BSTNode root;
    private int size;
    private RunwayNode runwayRoot;

    /** Big-O: O(n) | Omega: Ω(1) | Theta: Θ(log n) average */
    public void insert(MediaIndexEntry entry) {
        deleteById(entry.id);
        root = insertRec(root, entry);
        size++;
    }

    private BSTNode insertRec(BSTNode node, MediaIndexEntry entry) {
        if (node == null) return new BSTNode(entry);
        int cmp = compareEntries(entry, node.entry);
        if (cmp < 0) node.left = insertRec(node.left, entry);
        else if (cmp > 0) node.right = insertRec(node.right, entry);
        return node;
    }

    /** Big-O: O(n) | Omega: Ω(1) | Theta: Θ(log n) average */
    public MediaIndexEntry search(double rating, int year, String id) {
        MediaIndexEntry target = new MediaIndexEntry(id, "", "", rating, year);
        for (BSTNode curr = root; curr != null;) {
            int cmp = compareEntries(target, curr.entry);
            if (cmp == 0) return curr.entry;
            curr = cmp < 0 ? curr.left : curr.right;
        }
        return null;
    }

    /** Big-O: O(n) | Omega: Ω(1) | Theta: Θ(log n) average */
    public boolean delete(double rating, int year, String id) {
        int before = size;
        root = deleteRec(root, new MediaIndexEntry(id, "", "", rating, year));
        return size < before;
    }

    /** Big-O: O(n) | Omega: Ω(1) | Theta: Θ(n) */
    public boolean deleteById(String id) {
        MediaIndexEntry found = findByIdRec(root, id);
        return found != null && delete(found.rating, found.year, found.id);
    }

    private MediaIndexEntry findByIdRec(BSTNode node, String id) {
        if (node == null) return null;
        if (id.equals(node.entry.id)) return node.entry;
        MediaIndexEntry l = findByIdRec(node.left, id);
        return l != null ? l : findByIdRec(node.right, id);
    }

    private BSTNode deleteRec(BSTNode node, MediaIndexEntry target) {
        if (node == null) return null;
        int cmp = compareEntries(target, node.entry);
        if (cmp < 0) node.left = deleteRec(node.left, target);
        else if (cmp > 0) node.right = deleteRec(node.right, target);
        else {
            size--;
            if (node.left == null) return node.right;
            if (node.right == null) return node.left;
            BSTNode succ = node.right;
            while (succ.left != null) succ = succ.left;
            node.entry = succ.entry;
            size++;
            node.right = deleteRec(node.right, succ.entry);
        }
        return node;
    }

    /** Big-O: O(n) | Omega: Ω(1) | Theta: Θ(log n) average BST LCA */
    public LCAResult findLowestCommonAncestor(String idA, String idB, GenreBinaryTree genreTree) {
        MediaIndexEntry a = findByIdRec(root, idA), b = findByIdRec(root, idB);
        if (a == null || b == null) return new LCAResult(null, "All Media");
        BSTNode curr = root;
        while (curr != null) {
            int ca = compareEntries(a, curr.entry), cb = compareEntries(b, curr.entry);
            if (ca < 0 && cb < 0) curr = curr.left;
            else if (ca > 0 && cb > 0) curr = curr.right;
            else break;
        }
        return new LCAResult(curr != null ? curr.entry : null, genreTree.findGenreLCA(a.category, b.category));
    }

    /** Big-O: O(r) | Omega: Ω(1) | Theta: Θ(log r) average */
    public boolean reserveEpisodeSlot(long timeMinutes, String title, int bufferMinutes) {
        int k = Math.max(1, bufferMinutes);
        for (RunwayNode curr = runwayRoot; curr != null;) {
            if (Math.abs(timeMinutes - curr.slot.timeMinutes) < k) return false;
            curr = timeMinutes < curr.slot.timeMinutes ? curr.left : curr.right;
        }
        runwayRoot = insertRunway(runwayRoot, new EpisodeSlot(timeMinutes, title));
        return true;
    }

    private RunwayNode insertRunway(RunwayNode n, EpisodeSlot s) {
        if (n == null) return new RunwayNode(s);
        if (s.timeMinutes < n.slot.timeMinutes) n.left = insertRunway(n.left, s);
        else n.right = insertRunway(n.right, s);
        return n;
    }

    /** Big-O: O(1) | Omega: Ω(1) | Theta: Θ(1) */
    public int size() { return size; }

    private int compareEntries(MediaIndexEntry a, MediaIndexEntry b) {
        if (a.rating != b.rating) return a.rating < b.rating ? -1 : 1;
        if (a.year != b.year) return a.year < b.year ? -1 : 1;
        return a.id.compareTo(b.id);
    }
}
