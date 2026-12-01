package com.wishink.dsa;

/**
 * Custom Min-Heap based Kth Largest &amp; Top-K Selector (no {@code java.util}).
 */
public class TopKSelector {

    public static final class RatedItem {
        public final String id;
        public final String title;
        public final String category;
        public final double rating;

        public RatedItem(String id, String title, String category, double rating) {
            this.id = id;
            this.title = title;
            this.category = category;
            this.rating = rating;
        }
    }

    /** Big-O: O(n log k) | Omega: Ω(n) | Theta: Θ(n log k) */
    public static RatedItem[] getTopK(RatedItem[] items, int k) {
        if (items == null || items.length == 0 || k <= 0) return new RatedItem[0];
        int limit = Math.min(k, items.length);
        RatedItem[] minHeap = new RatedItem[limit];
        int heapSize = 0;

        for (RatedItem current : items) {
            if (current == null) continue;
            if (heapSize < limit) {
                minHeap[heapSize] = current;
                siftUp(minHeap, heapSize);
                heapSize++;
            } else if (compareItems(current, minHeap[0]) > 0) {
                minHeap[0] = current;
                siftDown(minHeap, heapSize, 0);
            }
        }

        RatedItem[] result = new RatedItem[heapSize];
        for (int i = heapSize - 1; i >= 0; i--) {
            result[i] = minHeap[0];
            minHeap[0] = minHeap[heapSize - 1];
            heapSize--;
            siftDown(minHeap, heapSize, 0);
        }
        return result;
    }

    /** Big-O: O(n log k) | Omega: Ω(n) | Theta: Θ(n log k) */
    public static RatedItem findKthLargest(RatedItem[] items, int k) {
        RatedItem[] topK = getTopK(items, k);
        return (k <= 0 || topK.length < k) ? null : topK[k - 1];
    }

    private static void siftUp(RatedItem[] heap, int idx) {
        while (idx > 0) {
            int parent = (idx - 1) / 2;
            if (compareItems(heap[idx], heap[parent]) < 0) {
                swap(heap, idx, parent);
                idx = parent;
            } else break;
        }
    }

    private static void siftDown(RatedItem[] heap, int heapSize, int idx) {
        while (true) {
            int left = 2 * idx + 1, right = 2 * idx + 2, smallest = idx;
            if (left < heapSize && compareItems(heap[left], heap[smallest]) < 0) smallest = left;
            if (right < heapSize && compareItems(heap[right], heap[smallest]) < 0) smallest = right;
            if (smallest == idx) break;
            swap(heap, idx, smallest);
            idx = smallest;
        }
    }

    private static int compareItems(RatedItem a, RatedItem b) {
        if (a.rating != b.rating) return a.rating > b.rating ? 1 : -1;
        return a.title.compareToIgnoreCase(b.title);
    }

    private static void swap(RatedItem[] arr, int i, int j) {
        RatedItem tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp;
    }
}
