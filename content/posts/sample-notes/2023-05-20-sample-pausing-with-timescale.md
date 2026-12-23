---
title: "gd - Pausing with timeScale"
date: 2023-05-20T22:10:00+08:00
categories: [note]
placeholder: true
---

`Time.timeScale = 0` freezes anything driven by scaled time, and `FixedUpdate` stops running. Pause menu animations can use `Time.unscaledDeltaTime` to keep moving.
