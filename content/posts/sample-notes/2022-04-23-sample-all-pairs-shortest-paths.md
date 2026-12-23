---
title: "cs - All-pairs shortest paths"
date: 2022-04-23T13:10:00+08:00
categories: [note]
placeholder: true
---

Floyd-Warshall finds shortest paths between every pair of vertices in O(V³). It tries each vertex k in turn as an intermediate stop: `d[i][j] = min(d[i][j], d[i][k] + d[k][j])`.
