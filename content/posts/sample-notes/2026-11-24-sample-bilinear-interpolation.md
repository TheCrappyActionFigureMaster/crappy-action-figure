---
title: "Bilinear interpolation"
date: 2026-11-24T21:50:00+08:00
categories: [note]
placeholder: true
---

To blend four values at the corners of a grid cell, lerp along x on the top and bottom edges, then lerp those two results along y. GPU bilinear texture filtering does exactly this.
