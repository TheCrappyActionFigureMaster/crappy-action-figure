---
title: "cs - Arrays index in constant time"
date: 2018-09-28T11:40:00+08:00
categories: [note]
placeholder: true
---

An array stores elements next to each other in memory, so element `i` sits at a fixed offset from the start. That is why `a[i]` takes O(1) time, while inserting in the middle takes O(n) because everything after it has to shift.
