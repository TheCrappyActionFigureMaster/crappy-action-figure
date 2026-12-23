---
title: "cs - Why 0.1 is not exact"
date: 2019-02-19T21:10:00+08:00
categories: [note]
placeholder: true
---

IEEE 754 floating point stores numbers in binary, and 0.1 has no exact binary representation, just as 1/3 has no exact decimal one. Small rounding errors appear, so compare floats with a tolerance instead of `==`.
