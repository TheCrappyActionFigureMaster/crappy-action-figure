---
title: "cs - Dijkstra and negative edges"
date: 2021-10-09T12:40:00+08:00
categories: [note]
placeholder: true
---

Dijkstra's algorithm finalizes the closest unvisited vertex at each step, assuming no later path can be shorter. A negative edge breaks that assumption, so Dijkstra requires non-negative weights.
