package com.wishink.dsa;

/**
 * Binary Tree representing wishInk media categories &amp; sub-genres supporting
 * DFS (Pre/In/Post-order), BFS (Level-order), Spiral Order, Tree Mirroring, and Genre LCA.
 */
public class GenreBinaryTree {

    public static final class TreeNode {
        public final String genreName;
        public TreeNode left, right;
        public TreeNode(String genreName) { this.genreName = genreName; }
    }

    private TreeNode root;
    private int nodeCount;

    /** Big-O: O(1) | Omega: Ω(1) | Theta: Θ(1) */
    public GenreBinaryTree() {
        root = new TreeNode("All Media");
        root.left = new TreeNode("East Asian Screen");
        root.right = new TreeNode("Global & Illustrated");
        root.left.left = new TreeNode("K-Drama & J-Drama");
        root.left.right = new TreeNode("C-Drama & Thai");
        root.right.left = new TreeNode("Anime");
        root.right.right = new TreeNode("Western & Manhwa");
        root.left.left.left = new TreeNode("K-Drama");
        root.left.left.right = new TreeNode("J-Drama");
        root.left.right.left = new TreeNode("C-Drama");
        root.left.right.right = new TreeNode("Thai Drama");
        root.right.left.left = new TreeNode("Shonen & Seinen");
        root.right.left.right = new TreeNode("Slice of Life");
        root.right.right.left = new TreeNode("American");
        root.right.right.right = new TreeNode("Manhwa");
        nodeCount = 15;
    }

    private GenreBinaryTree(TreeNode root, int nodeCount) { this.root = root; this.nodeCount = nodeCount; }

    /** Big-O: O(n) | Omega: Ω(n) | Theta: Θ(n) */
    public String[] preOrder() {
        String[] out = new String[nodeCount]; int[] idx = {0};
        preRec(root, out, idx);
        return out;
    }
    private void preRec(TreeNode n, String[] out, int[] i) {
        if (n == null) return;
        out[i[0]++] = n.genreName; preRec(n.left, out, i); preRec(n.right, out, i);
    }

    /** Big-O: O(n) | Omega: Ω(n) | Theta: Θ(n) */
    public String[] inOrder() {
        String[] out = new String[nodeCount]; int[] idx = {0};
        inRec(root, out, idx);
        return out;
    }
    private void inRec(TreeNode n, String[] out, int[] i) {
        if (n == null) return;
        inRec(n.left, out, i); out[i[0]++] = n.genreName; inRec(n.right, out, i);
    }

    /** Big-O: O(n) | Omega: Ω(n) | Theta: Θ(n) */
    public String[] postOrder() {
        String[] out = new String[nodeCount]; int[] idx = {0};
        postRec(root, out, idx);
        return out;
    }
    private void postRec(TreeNode n, String[] out, int[] i) {
        if (n == null) return;
        postRec(n.left, out, i); postRec(n.right, out, i); out[i[0]++] = n.genreName;
    }

    /** Big-O: O(n) | Omega: Ω(n) | Theta: Θ(n) */
    public String[] levelOrder() {
        String[] out = new String[nodeCount]; int idx = 0;
        WatchQueue<TreeNode> q = new WatchQueue<>(nodeCount + 2);
        q.enqueue(root);
        while (!q.isEmpty()) {
            TreeNode c = q.dequeue();
            out[idx++] = c.genreName;
            if (c.left != null) q.enqueue(c.left);
            if (c.right != null) q.enqueue(c.right);
        }
        return out;
    }

    /** Big-O: O(n) | Omega: Ω(n) | Theta: Θ(n) */
    public String[] spiralOrder() {
        String[] out = new String[nodeCount]; int idx = 0;
        VersionStack<TreeNode> s1 = new VersionStack<>(), s2 = new VersionStack<>();
        s1.push(root);
        while (!s1.isEmpty() || !s2.isEmpty()) {
            while (!s1.isEmpty()) {
                TreeNode c = s1.pop(); out[idx++] = c.genreName;
                if (c.left != null) s2.push(c.left);
                if (c.right != null) s2.push(c.right);
            }
            while (!s2.isEmpty()) {
                TreeNode c = s2.pop(); out[idx++] = c.genreName;
                if (c.right != null) s1.push(c.right);
                if (c.left != null) s1.push(c.left);
            }
        }
        return out;
    }

    /** Big-O: O(n) | Omega: Ω(n) | Theta: Θ(n) */
    public GenreBinaryTree createMirroredTree() { return new GenreBinaryTree(mirrorClone(root), nodeCount); }

    private TreeNode mirrorClone(TreeNode n) {
        if (n == null) return null;
        TreeNode c = new TreeNode(n.genreName);
        c.left = mirrorClone(n.right); c.right = mirrorClone(n.left);
        return c;
    }

    /** Big-O: O(n) | Omega: Ω(1) | Theta: Θ(n) */
    public String findGenreLCA(String genreA, String genreB) {
        TreeNode lca = lcaRec(root, genreA.trim(), genreB.trim());
        return lca != null ? lca.genreName : "All Media";
    }

    private TreeNode lcaRec(TreeNode n, String a, String b) {
        if (n == null) return null;
        if (n.genreName.equalsIgnoreCase(a) || n.genreName.equalsIgnoreCase(b)) return n;
        TreeNode l = lcaRec(n.left, a, b), r = lcaRec(n.right, a, b);
        if (l != null && r != null) return n;
        return l != null ? l : r;
    }
}
