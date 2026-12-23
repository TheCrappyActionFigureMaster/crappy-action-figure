---
title: "gd - Semi-implicit Euler"
date: 2026-06-24T10:50:00+08:00
categories: [note]
placeholder: true
---

Updating position with the old velocity makes springs and orbits gain energy and blow up. Update velocity first, then position with the new velocity; most game physics does this.
