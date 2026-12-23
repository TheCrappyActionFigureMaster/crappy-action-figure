---
title: "cs - DFS and topological order"
date: 2021-10-02T22:50:00+08:00
categories: [note]
placeholder: true
---

In a directed acyclic graph, listing vertices in reverse order of when DFS finishes them gives a topological order: every edge points from earlier to later. A cycle means no such order exists.
