---
title: "cs - The limit of comparison sorting"
date: 2021-06-26T11:30:00+08:00
categories: [note]
placeholder: true
---

Any sort that works only by comparing pairs of elements needs Ω(n log n) comparisons in the worst case. The proof uses a decision tree: it must have at least n! leaves, so its height is at least log₂(n!).
