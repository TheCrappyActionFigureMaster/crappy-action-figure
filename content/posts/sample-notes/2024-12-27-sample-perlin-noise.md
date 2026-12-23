---
title: "gd - Perlin noise"
date: 2024-12-27T13:20:00+08:00
categories: [note]
placeholder: true
---

Perlin noise gives smooth randomness, good for terrain heights or wobbling motion. Unity has `Mathf.PerlinNoise(x, y)`; avoid sampling only at whole numbers, where the value doesn't change.
