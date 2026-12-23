---
title: "tmux sessions survive disconnects"
date: 2024-11-22T10:10:00+08:00
categories: [note]
placeholder: true
---

`tmux new -s work` starts a named session. `Ctrl+B d` detaches from it, and `tmux attach -t work` reconnects later, even after an SSH connection drops.
