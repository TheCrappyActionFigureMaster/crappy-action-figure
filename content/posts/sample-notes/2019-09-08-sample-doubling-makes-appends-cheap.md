---
title: "Doubling makes appends cheap"
date: 2019-09-08T17:10:00+08:00
categories: [note]
placeholder: true
---

A dynamic array that doubles its capacity when full copies elements only occasionally. Averaged over many appends, each one costs O(1) amortized, even though a single resize costs O(n).
