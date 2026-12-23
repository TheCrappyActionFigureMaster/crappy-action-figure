---
title: "cs - Longest common subsequence"
date: 2022-05-23T09:20:00+08:00
categories: [note]
placeholder: true
---

LCS fills a table where `L[i][j]` is the answer for the first i characters of one string and the first j of the other. If the characters match, take `L[i-1][j-1] + 1`; otherwise take the larger of the two neighbors. O(mn) time.
