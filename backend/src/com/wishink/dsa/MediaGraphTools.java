package com.wishink.dsa;

/**
 * Custom HashMap &amp; HashSet algorithms (using {@link CustomHashMap} and
 * {@link CustomHashSet} with zero {@code java.util}) for itinerary reconstruction,
 * runtime 2-sum pairing, contiguous watch streaks, lock/key matching, and symmetric pairs.
 */
public class MediaGraphTools {

    public static final class PairSumResult {
        public final boolean found;
        public final String titleA;
        public final String titleB;
        public final int minutesA;
        public final int minutesB;

        public PairSumResult(boolean found, String titleA, String titleB, int minutesA, int minutesB) {
            this.found = found;
            this.titleA = titleA;
            this.titleB = titleB;
            this.minutesA = minutesA;
            this.minutesB = minutesB;
        }
    }

    public static final class StreakResult {
        public final int longestStreak;
        public final int streakStartDay;
        public final int streakEndDay;

        public StreakResult(int longestStreak, int streakStartDay, int streakEndDay) {
            this.longestStreak = longestStreak;
            this.streakStartDay = streakStartDay;
            this.streakEndDay = streakEndDay;
        }
    }

    public static final class MatchedPair {
        public final String parentKey;
        public final String sequelLock;

        public MatchedPair(String parentKey, String sequelLock) {
            this.parentKey = parentKey;
            this.sequelLock = sequelLock;
        }
    }

    public static final class SymmetricPair {
        public final String first;
        public final String second;

        public SymmetricPair(String first, String second) {
            this.first = first;
            this.second = second;
        }
    }

    /** Big-O: O(n^2) worst-case | Omega: Ω(n) | Theta: Θ(n) average */
    public static String[] reconstructItinerary(String[][] pairs) {
        if (pairs == null || pairs.length == 0) return new String[0];
        CustomHashMap<String, String> nextMap = new CustomHashMap<>();
        CustomHashSet<String> destinations = new CustomHashSet<>();
        for (String[] p : pairs) {
            if (p != null && p.length >= 2) {
                nextMap.put(p[0].trim(), p[1].trim());
                destinations.add(p[1].trim());
            }
        }
        Object[] sources = nextMap.keysArray();
        String start = null;
        for (Object s : sources) {
            String cand = (String) s;
            if (!destinations.contains(cand)) { start = cand; break; }
        }
        if (start == null && sources.length > 0) start = (String) sources[0];

        String[] buf = new String[nextMap.size() + 1];
        CustomHashSet<String> visited = new CustomHashSet<>();
        int len = 0;
        for (String curr = start; curr != null && !visited.contains(curr); curr = nextMap.get(curr)) {
            visited.add(curr);
            buf[len++] = curr;
        }
        String[] res = new String[len];
        System.arraycopy(buf, 0, res, 0, len);
        return res;
    }

    /** Big-O: O(n^2) worst-case | Omega: Ω(1) | Theta: Θ(n) average */
    public static PairSumResult findWatchTimePair(int[] runtimes, String[] titles, int targetMinutes) {
        if (runtimes == null || titles == null || runtimes.length < 2) return new PairSumResult(false, "", "", 0, 0);
        CustomHashMap<Integer, Integer> seen = new CustomHashMap<>();
        for (int i = 0; i < runtimes.length; i++) {
            Integer idx = seen.get(targetMinutes - runtimes[i]);
            if (idx != null) return new PairSumResult(true, titles[idx], titles[i], runtimes[idx], runtimes[i]);
            seen.put(runtimes[i], i);
        }
        return new PairSumResult(false, "", "", 0, 0);
    }

    /** Big-O: O(n^2) worst-case | Omega: Ω(n) | Theta: Θ(n) average */
    public static StreakResult longestConsecutiveStreak(int[] days) {
        if (days == null || days.length == 0) return new StreakResult(0, 0, 0);
        CustomHashSet<Integer> set = new CustomHashSet<>();
        for (int d : days) set.add(d);
        int bestLen = 0, bestStart = days[0], bestEnd = days[0];
        for (Object o : set.toArray()) {
            int day = (Integer) o;
            if (!set.contains(day - 1)) {
                int curr = day, len = 1;
                while (set.contains(curr + 1)) { curr++; len++; }
                if (len > bestLen) { bestLen = len; bestStart = day; bestEnd = curr; }
            }
        }
        return new StreakResult(bestLen, bestStart, bestEnd);
    }

    /** Big-O: O(n^2) worst-case | Omega: Ω(n log n) | Theta: Θ(n log n) average */
    public static MatchedPair[] matchSequelsToParents(String[] parentKeys, String[] sequelLocks) {
        if (parentKeys == null || sequelLocks == null || parentKeys.length != sequelLocks.length) return new MatchedPair[0];
        String[] keys = parentKeys.clone();
        String[] locks = sequelLocks.clone();
        matchRec(keys, locks, 0, keys.length - 1);
        MatchedPair[] out = new MatchedPair[keys.length];
        for (int i = 0; i < keys.length; i++) out[i] = new MatchedPair(keys[i], locks[i]);
        return out;
    }

    private static void matchRec(String[] keys, String[] locks, int low, int high) {
        if (low >= high) return;
        int pivot = partition(locks, low, high, keys[high], true);
        partition(keys, low, high, locks[pivot], false);
        matchRec(keys, locks, low, pivot - 1);
        matchRec(keys, locks, pivot + 1, high);
    }

    private static int partition(String[] arr, int low, int high, String pivot, boolean arrIsLocks) {
        int i = low;
        for (int j = low; j < high; j++) {
            int cmp = arrIsLocks
                    ? baseTitle(pivot).compareToIgnoreCase(baseTitle(arr[j]))
                    : baseTitle(arr[j]).compareToIgnoreCase(baseTitle(pivot));
            if ((arrIsLocks && cmp > 0) || (!arrIsLocks && cmp < 0)) {
                swap(arr, i++, j);
            } else if (cmp == 0) {
                swap(arr, j--, high);
            }
        }
        swap(arr, i, high);
        return i;
    }

    private static String baseTitle(String title) {
        String t = title.trim();
        int c = t.indexOf(':');
        if (c > 0) t = t.substring(0, c).trim();
        int s = t.toLowerCase().indexOf(" season");
        if (s > 0) t = t.substring(0, s).trim();
        return t;
    }

    private static void swap(String[] a, int i, int j) { String tmp = a[i]; a[i] = a[j]; a[j] = tmp; }

    /** Big-O: O(n^2) worst-case | Omega: Ω(n) | Theta: Θ(n) average */
    public static SymmetricPair[] findSymmetricPairs(String[][] tropePairs) {
        if (tropePairs == null || tropePairs.length == 0) return new SymmetricPair[0];
        CustomHashMap<String, String> seen = new CustomHashMap<>();
        SymmetricPair[] buf = new SymmetricPair[tropePairs.length];
        int count = 0;
        for (String[] p : tropePairs) {
            if (p == null || p.length < 2) continue;
            String a = p[0].trim(), b = p[1].trim();
            String rev = seen.get(b);
            if (rev != null && rev.equals(a)) buf[count++] = new SymmetricPair(b, a);
            else seen.put(a, b);
        }
        SymmetricPair[] res = new SymmetricPair[count];
        System.arraycopy(buf, 0, res, 0, count);
        return res;
    }
}
