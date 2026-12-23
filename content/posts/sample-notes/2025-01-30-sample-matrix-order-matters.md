---
title: "Matrix order matters"
date: 2025-01-30T23:00:00+08:00
categories: [note]
placeholder: true
---

Rotating then translating is not the same as translating then rotating. With column vectors, `M = T * R` applies `R` first, because matrices act on the vector from right to left.
