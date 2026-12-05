#!/usr/bin/env bash
# Double-click this file in Finder to start CartLah in dev mode.
# It runs the full launcher in the hidden .command folder.
exec "$(cd -- "$(dirname -- "${BASH_SOURCE[0]:-$0}")" && pwd)/.command/dev.command"
