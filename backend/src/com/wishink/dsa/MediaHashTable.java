package com.wishink.dsa;

/**
 * Custom Separate-Chaining Hash Table mapping Alternate Titles (Korean, Japanese,
 * Chinese, Thai, or romanized titles) to English canonical titles and media IDs.
 */
public class MediaHashTable {

    public static final class AltTitleMapping {
        public final String alternateTitle;
        public final String canonicalTitle;
        public final String mediaId;

        public AltTitleMapping(String alternateTitle, String canonicalTitle, String mediaId) {
            this.alternateTitle = alternateTitle;
            this.canonicalTitle = canonicalTitle;
            this.mediaId = mediaId;
        }
    }

    private static final class ChainNode {
        final String normalizedKey;
        AltTitleMapping mapping;
        ChainNode next;

        ChainNode(String normalizedKey, AltTitleMapping mapping, ChainNode next) {
            this.normalizedKey = normalizedKey;
            this.mapping = mapping;
            this.next = next;
        }
    }

    public static final class LookupResult {
        public final boolean found;
        public final int bucketIndex;
        public final int chainSteps;
        public final AltTitleMapping mapping;

        public LookupResult(boolean found, int bucketIndex, int chainSteps, AltTitleMapping mapping) {
            this.found = found;
            this.bucketIndex = bucketIndex;
            this.chainSteps = chainSteps;
            this.mapping = mapping;
        }
    }

    public static final class HashDiagnostic {
        public final String modeName;
        public final int bucketCount;
        public final int entryCount;
        public final double loadFactor;
        public final int collisionCount;
        public final int maxChainLength;

        public HashDiagnostic(String modeName, int bucketCount, int entryCount, double loadFactor,
                              int collisionCount, int maxChainLength) {
            this.modeName = modeName;
            this.bucketCount = bucketCount;
            this.entryCount = entryCount;
            this.loadFactor = loadFactor;
            this.collisionCount = collisionCount;
            this.maxChainLength = maxChainLength;
        }
    }

    private ChainNode[] buckets;
    private int size;

    /** Big-O: O(m) | Omega: Ω(m) | Theta: Θ(m) */
    public MediaHashTable(int initialBuckets) {
        this.buckets = new ChainNode[Math.max(initialBuckets, 31)];
    }

    private String normalize(String key) { return key == null ? "" : key.trim().toLowerCase(); }

    /** Big-O: O(L) | Omega: Ω(1) | Theta: Θ(L) */
    public int goodHash(String normalizedKey, int mod) {
        long hash = 7L;
        for (int i = 0; i < normalizedKey.length(); i++) hash = hash * 131L + normalizedKey.charAt(i);
        int mixed = (int) (hash ^ (hash >>> 16));
        return (mixed & 0x7FFFFFFF) % mod;
    }

    /** Big-O: O(1) | Omega: Ω(1) | Theta: Θ(1) */
    public int badHash(String normalizedKey, int mod) {
        if (normalizedKey.isEmpty()) return 0;
        return (normalizedKey.charAt(0) & 0x7FFFFFFF) % Math.min(mod, 4);
    }

    /** Big-O: O(L + n) worst-case | Omega: Ω(L) | Theta: Θ(L + α) average */
    public void put(String alternateTitle, String canonicalTitle, String mediaId) {
        if (alternateTitle == null || alternateTitle.trim().isEmpty()) return;
        String norm = normalize(alternateTitle);
        int idx = goodHash(norm, buckets.length);
        ChainNode curr = buckets[idx];
        while (curr != null) {
            if (curr.normalizedKey.equals(norm)) {
                curr.mapping = new AltTitleMapping(alternateTitle.trim(), canonicalTitle, mediaId);
                return;
            }
            curr = curr.next;
        }
        buckets[idx] = new ChainNode(norm, new AltTitleMapping(alternateTitle.trim(), canonicalTitle, mediaId), buckets[idx]);
        size++;
    }

    /** Big-O: O(L + n) | Omega: Ω(L) | Theta: Θ(L + α) average */
    public LookupResult lookupWithStats(String queryTitle) {
        String norm = normalize(queryTitle);
        int idx = goodHash(norm, buckets.length);
        ChainNode curr = buckets[idx];
        int steps = 0;
        while (curr != null) {
            steps++;
            if (curr.normalizedKey.equals(norm)) return new LookupResult(true, idx, steps, curr.mapping);
            curr = curr.next;
        }
        return new LookupResult(false, idx, steps, null);
    }

    /** Big-O: O(m + n * L) | Omega: Ω(m + n) | Theta: Θ(m + n * L) */
    public HashDiagnostic evaluateHashDistribution(boolean useBadHash) {
        int m = buckets.length;
        int[] lengths = new int[m];
        if (!useBadHash) {
            for (int i = 0; i < m; i++) {
                for (ChainNode c = buckets[i]; c != null; c = c.next) lengths[i]++;
            }
        } else {
            for (int i = 0; i < m; i++) {
                for (ChainNode c = buckets[i]; c != null; c = c.next) {
                    lengths[badHash(c.normalizedKey, m)]++;
                }
            }
        }
        int collisions = 0, maxChain = 0;
        for (int len : lengths) {
            if (len > 1) collisions += (len - 1);
            if (len > maxChain) maxChain = len;
        }
        return new HashDiagnostic(
                useBadHash ? "Bad Hash (First-Char Mod 4)" : "Good Hash (Rolling Base-131 + Avalanche)",
                m, size, m == 0 ? 0.0 : (double) size / m, collisions, maxChain
        );
    }
}
