---
title: "linux - Strict mode for bash scripts"
date: 2025-09-16T13:30:00+08:00
categories: [note]
placeholder: true
---

`set -euo pipefail` makes a script stop on errors, treat unset variables as errors and fail a pipeline if any command in it fails. It catches many silent bugs.
