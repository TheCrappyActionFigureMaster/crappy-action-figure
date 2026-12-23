---
title: "Three ways to walk a tree"
date: 2019-07-01T22:20:00+08:00
categories: [note]
placeholder: true
---

For a binary tree: *preorder* visits node, left, right; *inorder* visits left, node, right; *postorder* visits left, right, node. Postorder is handy for freeing a tree, since children are handled before their parent.
