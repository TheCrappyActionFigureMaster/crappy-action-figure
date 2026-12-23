---
title: "cg - Backface culling"
date: 2024-11-17T20:10:00+08:00
categories: [note]
placeholder: true
---

On a closed mesh, triangles facing away from the camera are always hidden behind the front ones. Skipping them with backface culling removes roughly half the triangles before they are drawn.
