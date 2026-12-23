---
title: "Queues and circular buffers"
date: 2019-04-13T18:20:00+08:00
categories: [note]
placeholder: true
---

A queue is first in, first out: add at the back, remove from the front. Built on an array, it is usually a circular buffer, where the head and tail indices wrap around with `% capacity` so no shifting is needed.
