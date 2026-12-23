---
title: "SSH keys instead of passwords"
date: 2024-07-30T14:10:00+08:00
categories: [note]
placeholder: true
---

`ssh-keygen -t ed25519` creates a key pair, and `ssh-copy-id user@host` installs the public key on a server. Later logins use the key instead of a password.
