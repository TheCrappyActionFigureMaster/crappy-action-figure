---
title: "Running a command on found files"
date: 2025-03-22T18:10:00+08:00
categories: [note]
placeholder: true
---

`find . -name '*.log' -exec gzip {} +` compresses every log file found. The `+` passes many files per call, while `\;` would run the command once per file.
