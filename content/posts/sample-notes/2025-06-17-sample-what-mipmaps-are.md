---
title: "cg - What mipmaps are"
date: 2025-06-17T14:00:00+08:00
categories: [note]
placeholder: true
---

A mipmap chain stores the texture at half, quarter and smaller sizes. Distant surfaces sample a smaller level, avoiding shimmer. The whole chain costs only about a third more memory.
