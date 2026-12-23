---
title: "Union-find in near-constant time"
date: 2021-08-17T20:50:00+08:00
categories: [note]
placeholder: true
---

A disjoint-set structure supports `find` (which set?) and `union` (merge two sets). With union by rank and path compression, each operation takes nearly constant amortized time. Kruskal's algorithm uses it to detect cycles.
