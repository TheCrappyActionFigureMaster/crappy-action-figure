---
title: "linux - Searching all of git history"
date: 2026-03-31T17:50:00+08:00
categories: [note]
placeholder: true
---

`git log -S 'functionName'` finds commits that added or removed that string. `git grep` searches the tracked files and is often faster than plain grep.
