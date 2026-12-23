---
title: "cs - Amdahl's law"
date: 2020-06-12T08:40:00+08:00
categories: [note]
placeholder: true
---

If a fraction p of a program can be sped up by a factor s, the overall speedup is 1 / ((1 − p) + p/s). If only half the program can be parallelized, the total speedup can never exceed 2, however many cores you add.
