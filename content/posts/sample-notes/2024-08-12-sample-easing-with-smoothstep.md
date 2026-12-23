---
title: "math - Easing with smoothstep"
date: 2024-08-12T21:30:00+08:00
categories: [note]
placeholder: true
---

smoothstep applies 3t² − 2t³ to t in [0, 1]. Its slope is zero at both ends, so transitions ease in and out instead of starting and stopping abruptly. GLSL and HLSL have it built in.
