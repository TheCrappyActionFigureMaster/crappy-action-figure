---
title: "gd - Update vs FixedUpdate"
date: 2022-09-13T12:50:00+08:00
categories: [note]
placeholder: true
---

`Update` runs once per rendered frame. `FixedUpdate` runs on a fixed timestep, 0.02 s by default, and is where forces on a Rigidbody belong.
