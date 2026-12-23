---
title: "Pausing with timeScale"
date: 2023-06-20T13:00:00+08:00
categories: [note]
placeholder: true
---

`Time.timeScale = 0` freezes anything driven by scaled time, and `FixedUpdate` stops running. Pause menu animations can use `Time.unscaledDeltaTime` to keep moving.
