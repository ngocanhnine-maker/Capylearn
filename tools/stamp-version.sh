#!/bin/sh
# Gắn ?v=<thời gian> vào mọi link css/ và js/ trong các file .html
# để trình duyệt tải bản mới ngay sau mỗi lần push (GitHub Pages cache 10 phút).
# Chạy trước khi commit:  sh tools/stamp-version.sh
cd "$(dirname "$0")/.." || exit 1
V=$(date +%Y%m%d%H%M)
for f in *.html; do
  perl -pi -e 's#((?:src|href)="(?:css|js)/[\w.-]+\.(?:css|js))(?:\?v=\w+)?"#$1?v='"$V"'"#g' "$f"
done
echo "version $V"
