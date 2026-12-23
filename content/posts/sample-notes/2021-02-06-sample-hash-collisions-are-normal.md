---
title: "cs - Hash collisions are normal"
date: 2021-02-06T14:10:00+08:00
categories: [note]
placeholder: true
---

Two keys can hash to the same slot, so every hash table needs a collision strategy. *Chaining* keeps a list per slot; *open addressing* probes for another empty slot in the same array.
