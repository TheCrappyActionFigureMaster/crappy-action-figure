---
title: "cs - What a context switch costs"
date: 2020-07-07T08:00:00+08:00
categories: [note]
placeholder: true
---

On a context switch, the OS saves the running task's registers and program counter and loads another's. No useful work happens during the switch, and caches and the TLB may be colder afterward.
