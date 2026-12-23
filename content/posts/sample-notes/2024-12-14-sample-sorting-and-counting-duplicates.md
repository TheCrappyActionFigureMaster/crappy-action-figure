---
title: "Sorting and counting duplicates"
date: 2024-12-14T12:30:00+08:00
categories: [note]
placeholder: true
---

`sort | uniq -c | sort -rn` counts how often each line appears and lists the most common first. `uniq` only merges adjacent lines, which is why the input is sorted first.
