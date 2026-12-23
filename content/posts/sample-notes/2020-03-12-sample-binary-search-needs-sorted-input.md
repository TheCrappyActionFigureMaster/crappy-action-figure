---
title: "cs - Binary search needs sorted input"
date: 2020-03-12T09:30:00+08:00
categories: [note]
placeholder: true
---

Binary search halves the search range each step, so it finds an item in O(log n) comparisons. It only works if the data is sorted; on unsorted data the halving tells you nothing.
