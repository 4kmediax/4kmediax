#!/usr/bin/env bash
# Runs the migration and its tests in a throwaway database.
# Uses the usual PG* variables; needs a superuser on a local, non-Supabase server.
set -euo pipefail
cd "$(dirname "$0")"
db="offers_test_$$"
createdb "$db"
trap 'dropdb --if-exists "$db"' EXIT
psql -qX -v ON_ERROR_STOP=1 -d "$db" -f stub_supabase.sql
for f in ../migrations/*.sql; do psql -qX -v ON_ERROR_STOP=1 -d "$db" -f "$f"; done
psql -qXAt -v ON_ERROR_STOP=1 -d "$db" -f program.test.sql 2>&1 | grep -v '^$' | sed 's/^.*NOTICE:  //'
echo "database tests passed"
