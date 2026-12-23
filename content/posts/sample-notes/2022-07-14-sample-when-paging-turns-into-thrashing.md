---
title: "cs - When paging turns into thrashing"
date: 2022-07-14T08:00:00+08:00
categories: [note]
placeholder: true
---

When processes do not have enough frames for their working sets, they page fault constantly and the system spends more time swapping than running. Adding more processes then makes throughput drop instead of rise.
