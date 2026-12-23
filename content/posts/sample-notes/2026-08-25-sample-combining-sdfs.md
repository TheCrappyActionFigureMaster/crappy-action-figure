---
title: "math - Combining SDFs"
date: 2026-08-25T13:20:00+08:00
categories: [note]
placeholder: true
---

With signed distance functions, union is min(d1, d2), intersection is max(d1, d2), and cutting B out of A is max(d1, −d2). The results may not be exact distances everywhere, but the inside/outside sign stays correct.
