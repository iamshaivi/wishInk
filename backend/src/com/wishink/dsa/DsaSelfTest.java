package com.wishink.dsa;

/**
 * Verification suite for all 6 custom Java DSA modules in {@code com.wishink.dsa}.
 */
public class DsaSelfTest {
    public static void main(String[] args) {
        VersionStack.VersionHistory<String> hist = new VersionStack.VersionHistory<>("v1");
        hist.commit("v2");
        assertTrue(hist.undo() && "v1".equals(hist.getCurrent()), "VersionStack undo failed");
        assertTrue(hist.redo() && "v2".equals(hist.getCurrent()), "VersionStack redo failed");
        assertTrue(VersionStack.validateJournalMarkup("Ep 1 (note) [spoiler]reveal[/spoiler]").valid, "Tag validation failed");
        assertTrue(!VersionStack.validateJournalMarkup("Broken [spoiler]unclosed").valid, "Unclosed spoiler must fail");

        WatchQueue<String> q = new WatchQueue<>(2);
        q.enqueue("card-1"); q.enqueue("card-2"); q.enqueue("card-3");
        assertTrue("card-1".equals(q.dequeue()) && q.size() == 2, "WatchQueue failed");

        TopKSelector.RatedItem[] top = TopKSelector.getTopK(new TopKSelector.RatedItem[]{
                new TopKSelector.RatedItem("1", "A", "Anime", 4.2),
                new TopKSelector.RatedItem("2", "B", "K-Drama", 4.9),
                new TopKSelector.RatedItem("3", "C", "Manhwa", 5.0)
        }, 2);
        assertTrue(top.length == 2 && "C".equals(top[0].title), "TopKSelector failed");

        MediaHashTable ht = new MediaHashTable(31);
        ht.put("환혼", "Alchemy of Souls", "card-1");
        ht.put("Hwanhon", "Alchemy of Souls", "card-1");
        ht.put("苍兰诀", "Love Between Fairy and Devil", "card-3");
        ht.put("Cang Lan Jue", "Love Between Fairy and Devil", "card-3");
        ht.put("初恋", "First Love", "card-4");
        ht.put("Hatsukoi", "First Love", "card-4");
        ht.put("葬送のフリーレン", "Frieren: Beyond Journey's End", "card-2");
        ht.put("나 혼자만 레벨업", "Solo Leveling", "card-7");
        assertTrue(ht.lookupWithStats("환혼").found, "MediaHashTable lookup failed");
        assertTrue(ht.evaluateHashDistribution(true).collisionCount > ht.evaluateHashDistribution(false).collisionCount, "Hash diagnostic failed");

        String[] order = MediaGraphTools.reconstructItinerary(new String[][]{{"Movie", "Season 2"}, {"Season 1", "Movie"}});
        assertTrue(order.length == 3 && "Season 1".equals(order[0]), "Itinerary failed");
        assertTrue(MediaGraphTools.findWatchTimePair(new int[]{144, 180}, new String[]{"Frieren", "ORV"}, 324).found, "2-Sum runtime failed");
        assertTrue(MediaGraphTools.longestConsecutiveStreak(new int[]{10, 1, 2, 3}).longestStreak == 3, "Streak failed");
        assertTrue(MediaGraphTools.findSymmetricPairs(new String[][]{{"Slow Burn", "Found Family"}, {"Found Family", "Slow Burn"}}).length == 1, "Symmetric pairs failed");

        GenreBinaryTree gt = new GenreBinaryTree();
        assertTrue(gt.preOrder().length == 15 && gt.levelOrder().length == 15 && gt.spiralOrder().length == 15, "GenreBinaryTree failed");
        assertTrue("East Asian Screen".equals(gt.findGenreLCA("K-Drama", "C-Drama")), "Genre LCA failed");

        MediaBST bst = new MediaBST();
        bst.insert(new MediaBST.MediaIndexEntry("1", "A", "K-Drama", 4.5, 2022));
        bst.insert(new MediaBST.MediaIndexEntry("2", "B", "C-Drama", 4.2, 2022));
        bst.insert(new MediaBST.MediaIndexEntry("3", "C", "Anime", 4.9, 2023));
        assertTrue("1".equals(bst.findLowestCommonAncestor("2", "3", gt).lcaNode.id), "MediaBST LCA failed");
        assertTrue(bst.reserveEpisodeSlot(1140, "Ep 23", 30) && !bst.reserveEpisodeSlot(1150, "Conflict", 30), "Runway reservation failed");

        System.out.println("ALL WISHINK DSA SELF-TESTS PASSED (6/6 modules verified).");
    }

    private static void assertTrue(boolean cond, String msg) {
        if (!cond) throw new AssertionError(msg);
    }
}
