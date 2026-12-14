#!/bin/sh
# Generates the mock audio files with macOS text-to-speech (say + afconvert, no extra tools).
set -e
cd "$(dirname "$0")/../public/media"
tmp=$(mktemp -d)
say -o "$tmp/welcome.aiff" "Welcome to the media library. This short recording explains how to upload, preview and share your files."
say -o "$tmp/meeting.aiff" "Meeting notes, December twelfth. We agreed to ship the new table layout before the end of the year. Next meeting is on Friday."
afconvert -f m4af -d aac -b 48000 "$tmp/welcome.aiff" welcome-message.m4a
afconvert -f m4af -d aac -b 48000 "$tmp/meeting.aiff" meeting-notes.m4a
rm -r "$tmp"
