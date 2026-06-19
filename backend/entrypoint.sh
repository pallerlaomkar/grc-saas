#!/bin/sh
set -e
npx prisma migrate deploy
npx tsx prisma/seed/seed.ts
exec node dist/server.js