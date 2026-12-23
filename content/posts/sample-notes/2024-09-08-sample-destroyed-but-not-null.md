---
title: "gd - Destroyed but not null"
date: 2024-09-08T23:00:00+08:00
categories: [note]
placeholder: true
---

Unity overrides `==` so a destroyed object compares equal to `null`. The `?.` and `??` operators skip that override, so they can treat a destroyed object as alive.
