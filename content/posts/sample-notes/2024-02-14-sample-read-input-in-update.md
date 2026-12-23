---
title: "gd - Read input in Update"
date: 2024-02-14T23:30:00+08:00
categories: [note]
placeholder: true
---

`FixedUpdate` may run zero times in a frame, so `GetKeyDown` checked there can miss presses. Read input in `Update`, store it, and apply it in `FixedUpdate`.
