---
title: "cs - Four conditions for deadlock"
date: 2020-09-07T23:30:00+08:00
categories: [note]
placeholder: true
---

Deadlock needs all four at once: mutual exclusion, hold and wait, no preemption, and circular wait. Break any one, for example by always taking locks in a fixed global order, and deadlock cannot happen.
