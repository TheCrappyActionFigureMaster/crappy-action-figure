---
title: "cs - When dynamic programming fits"
date: 2022-01-27T21:10:00+08:00
categories: [note]
placeholder: true
---

Dynamic programming works when a problem has *optimal substructure* and *overlapping subproblems*. Store each subproblem's answer once, in a table or memo, instead of recomputing it; naive recursive Fibonacci is the classic example of the waste it avoids.
