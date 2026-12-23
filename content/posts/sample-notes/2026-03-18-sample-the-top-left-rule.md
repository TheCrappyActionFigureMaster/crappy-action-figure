---
title: "cg - The top-left rule"
date: 2026-03-18T13:00:00+08:00
categories: [note]
placeholder: true
---

When a pixel centre lies exactly on an edge shared by two triangles, it should be drawn once, not twice or not at all. The top-left rule settles this by only counting top and left edges.
