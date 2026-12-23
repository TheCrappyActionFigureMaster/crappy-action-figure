---
title: "Draw calls have overhead"
date: 2026-02-19T15:50:00+08:00
categories: [note]
placeholder: true
---

Each draw call costs CPU time in the driver, regardless of how many triangles it contains. Thousands of tiny draws can be slower than a few large ones.
