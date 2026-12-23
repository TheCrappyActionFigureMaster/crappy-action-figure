---
title: "cg - The painter's algorithm"
date: 2025-05-21T22:20:00+08:00
categories: [note]
placeholder: true
---

Drawing objects from back to front, like a painter covering the background first, hides things without a depth buffer. It breaks when triangles overlap in a cycle, where no single order is correct.
