---
title: "The master theorem"
date: 2021-10-09T12:40:00+08:00
categories: [note]
placeholder: true
---

The master theorem solves recurrences of the form T(n) = aT(n/b) + f(n) by comparing f(n) with n^(log_b a). For merge sort, a = 2, b = 2 and f(n) = Θ(n) match, which gives Θ(n log n).
