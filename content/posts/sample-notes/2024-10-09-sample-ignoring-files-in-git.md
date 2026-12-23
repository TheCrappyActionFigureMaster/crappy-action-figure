---
title: "linux - Ignoring files in git"
date: 2024-10-09T14:30:00+08:00
categories: [note]
placeholder: true
---

Patterns in `.gitignore` keep untracked files out of `git status`. Files already tracked are not affected; `git rm --cached file` stops tracking one without deleting it.
