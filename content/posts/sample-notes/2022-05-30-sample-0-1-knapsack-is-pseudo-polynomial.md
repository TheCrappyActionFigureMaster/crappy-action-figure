---
title: "cs - 0/1 knapsack is pseudo-polynomial"
date: 2022-05-30T23:00:00+08:00
categories: [note]
placeholder: true
---

The DP for 0/1 knapsack runs in O(nW), where W is the capacity. That looks polynomial, but W is a number, not an input length; doubling the digits of W can square the work.
