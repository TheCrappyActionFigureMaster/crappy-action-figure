---
title: "Binary search needs sorted input"
date: 2019-06-07T23:50:00+08:00
categories: [note]
placeholder: true
---

Binary search halves the search range each step, so it finds an item in O(log n) comparisons. It only works if the data is sorted; on unsorted data the halving tells you nothing.
