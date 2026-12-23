---
title: "The perspective divide"
date: 2025-04-27T13:10:00+08:00
categories: [note]
placeholder: true
---

After projection, the GPU divides `x`, `y` and `z` by `w`. A perspective matrix puts the distance from the camera into `w`, so this single division is what makes far things look small.
