---
title: "Multiply by delta time"
date: 2022-09-17T16:10:00+08:00
categories: [note]
placeholder: true
---

Frames don't all take the same time. Multiplying movement by the time since the last frame (`Time.deltaTime` in Unity) keeps speed the same at 30 or 144 fps.
