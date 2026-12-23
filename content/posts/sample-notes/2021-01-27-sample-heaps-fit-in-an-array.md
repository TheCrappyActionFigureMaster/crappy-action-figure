---
title: "cs - Heaps fit in an array"
date: 2021-01-27T15:40:00+08:00
categories: [note]
placeholder: true
---

A binary heap is a complete tree, so it packs into an array with no gaps. With 0-based indexing, the children of node `i` are at `2i+1` and `2i+2`, and its parent is at `(i-1)/2`.
