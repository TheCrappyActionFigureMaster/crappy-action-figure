---
title: "cg - The depth buffer"
date: 2025-04-29T15:10:00+08:00
categories: [note]
placeholder: true
---

The depth buffer stores how far away the surface at each pixel is. A new fragment is only kept if it is closer, so triangles can be drawn in any order. Edwin Catmull described the idea in his 1974 thesis.
