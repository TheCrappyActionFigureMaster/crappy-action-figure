---
title: "cs - Two ways to build an MST"
date: 2021-12-01T12:30:00+08:00
categories: [note]
placeholder: true
---

Kruskal's algorithm adds the cheapest edges in order, skipping any that would form a cycle. Prim's algorithm grows one tree outward, always adding the cheapest edge leaving it. Both give a minimum spanning tree.
