---
title: "Strict mode for bash scripts"
date: 2026-01-07T13:40:00+08:00
categories: [note]
placeholder: true
---

`set -euo pipefail` makes a script stop on errors, treat unset variables as errors and fail a pipeline if any command in it fails. It catches many silent bugs.
