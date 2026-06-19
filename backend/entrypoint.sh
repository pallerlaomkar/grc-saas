#!/bin/sh
set -e
npx prisma migrate deploy
echo "SELECT 1 FROM \"User\" WHERE email='admin@cytrusst.grc'" | npx prisma db execute --stdin 2>/dev/null || npx tsx prisma/seed/seed.ts
exec node dist/server.js