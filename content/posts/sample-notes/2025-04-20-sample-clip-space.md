---
title: "Clip space"
date: 2025-04-20T16:50:00+08:00
categories: [note]
placeholder: true
---

The projection matrix outputs 4D clip-space coordinates. Triangles are clipped against the frustum here, before the divide by `w`, so geometry behind the camera never gets projected.
