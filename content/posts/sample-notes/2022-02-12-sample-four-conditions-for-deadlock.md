---
title: "Four conditions for deadlock"
date: 2022-02-12T19:30:00+08:00
categories: [note]
placeholder: true
---

Deadlock needs all four at once: mutual exclusion, hold and wait, no preemption, and circular wait. Break any one, for example by always taking locks in a fixed global order, and deadlock cannot happen.
