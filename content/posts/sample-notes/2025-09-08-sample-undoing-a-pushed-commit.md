---
title: "linux - Undoing a pushed commit"
date: 2025-09-08T15:40:00+08:00
categories: [note]
placeholder: true
---

`git revert <commit>` creates a new commit that reverses an earlier one. Unlike `git reset`, it does not rewrite history, so it is safe on shared branches.
