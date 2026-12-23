---
title: "cs - Bellman-Ford handles negatives"
date: 2021-10-15T23:50:00+08:00
categories: [note]
placeholder: true
---

Bellman-Ford relaxes every edge V−1 times, which works even with negative weights, in O(VE) time. If one more round still improves a distance, the graph has a negative cycle reachable from the source.
