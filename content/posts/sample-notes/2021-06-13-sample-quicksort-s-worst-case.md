---
title: "cs - Quicksort's worst case"
date: 2021-06-13T10:50:00+08:00
categories: [note]
placeholder: true
---

Quicksort averages O(n log n), but a bad pivot every time, like always picking the first element of already sorted data, gives O(n²). Picking a random pivot or the median of three makes that case very unlikely.
