---
title: "cs - Why databases use B-trees"
date: 2022-06-13T14:20:00+08:00
categories: [note]
placeholder: true
---

A B-tree node holds many keys and has many children, so the tree is very short. Since each node is read from disk as one block, a short tree means few slow disk reads per lookup.
