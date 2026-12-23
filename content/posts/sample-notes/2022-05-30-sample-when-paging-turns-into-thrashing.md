---
title: "When paging turns into thrashing"
date: 2022-05-30T23:00:00+08:00
categories: [note]
placeholder: true
---

When processes do not have enough frames for their working sets, they page fault constantly and the system spends more time swapping than running. Adding more processes then makes throughput drop instead of rise.
