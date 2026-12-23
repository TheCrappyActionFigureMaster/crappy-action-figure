---
title: "cs - Linked list trade-offs"
date: 2020-02-15T12:30:00+08:00
categories: [note]
placeholder: true
---

A linked list can insert or delete a node in O(1) once you hold a pointer to the right spot. The cost is access: reaching the *k*-th element means walking k nodes, so random access is O(n).
