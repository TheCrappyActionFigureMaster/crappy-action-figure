---
title: "De Casteljau's algorithm"
date: 2025-10-15T08:00:00+08:00
categories: [note]
placeholder: true
---

To find a point on a Bézier curve, lerp between each pair of neighbouring control points, then lerp between those results, and repeat until one point is left. It is simple and numerically stable.
