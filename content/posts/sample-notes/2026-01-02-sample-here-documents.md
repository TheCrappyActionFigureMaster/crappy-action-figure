---
title: "Here documents"
date: 2026-01-02T20:20:00+08:00
categories: [note]
placeholder: true
---

`cat <<EOF > file` writes the lines that follow, up to a line containing only `EOF`, into a file. Quoting the marker, as in `<<'EOF'`, stops variables inside from expanding.
