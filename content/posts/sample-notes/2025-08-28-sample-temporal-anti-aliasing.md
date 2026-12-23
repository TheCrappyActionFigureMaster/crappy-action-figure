---
title: "cg - Temporal anti-aliasing"
date: 2025-08-28T17:10:00+08:00
categories: [note]
placeholder: true
---

TAA shifts the camera by a tiny sub-pixel offset each frame and blends with previous frames, reprojected using motion vectors. Over time this gathers many samples per pixel, at the risk of ghosting.
