---
title: "linux - Chaining with && and ||"
date: 2023-10-17T23:20:00+08:00
categories: [note]
placeholder: true
---

`make && ./app` runs the second command only if the first succeeds. `cmd || echo failed` runs the second only if the first fails.
