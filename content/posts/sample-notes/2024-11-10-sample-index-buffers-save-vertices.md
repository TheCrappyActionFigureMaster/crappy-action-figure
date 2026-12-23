---
title: "cg - Index buffers save vertices"
date: 2024-11-10T15:30:00+08:00
categories: [note]
placeholder: true
---

A cube has 8 corners but 12 triangles. With an index buffer each vertex is stored once and the triangles just refer to it by number, instead of repeating the same position over and over.
