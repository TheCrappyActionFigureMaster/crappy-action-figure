---
title: "cg - Smooth or hard edges"
date: 2024-11-22T10:10:00+08:00
categories: [note]
placeholder: true
---

Averaging the normals of the faces around a vertex makes a mesh look smooth. For a sharp edge, the vertex is split into copies with different normals, which is why a cube usually has 24 vertices, not 8.
