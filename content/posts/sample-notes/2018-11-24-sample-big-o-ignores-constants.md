---
title: "Big-O ignores constants"
date: 2018-11-24T22:20:00+08:00
categories: [note]
placeholder: true
---

Big-O describes how running time grows as input grows, not exact speed. `3n + 10` and `n` are both O(n), and an O(n log n) algorithm beats an O(n²) one once inputs get large enough.
