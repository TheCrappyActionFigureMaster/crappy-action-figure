---
title: "Semi-implicit Euler"
date: 2026-11-29T17:30:00+08:00
categories: [note]
placeholder: true
---

Updating position with the old velocity makes springs and orbits gain energy and blow up. Update velocity first, then position with the new velocity; most game physics does this.
