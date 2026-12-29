#!/usr/bin/env bash
# Public legacy V1 is intentionally source-only. This command must never modify another Grid installation.
printf '%s\n' 'Grid v1: this legacy installer/service/update entrypoint is disabled. Run the isolated source checkout described in README.md.' >&2
exit 78
