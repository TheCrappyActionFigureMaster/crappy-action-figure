---
title: "cg - Z-fighting flicker"
date: 2025-05-04T14:20:00+08:00
categories: [note]
placeholder: true
---

When two surfaces sit at almost the same depth, rounding decides which one wins at each pixel, and the result flickers as the camera moves. Separating the surfaces slightly or using a polygon offset usually fixes it.
