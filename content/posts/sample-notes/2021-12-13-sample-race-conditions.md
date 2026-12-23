---
title: "Race conditions"
date: 2021-12-13T14:10:00+08:00
categories: [note]
placeholder: true
---

A race condition happens when the result depends on how threads interleave. Even `count++` is a read, an add and a write, so two threads can both read the old value and one update is lost. Locking the critical section prevents it.
