#!/usr/bin/env bash
set -e

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL
    SELECT 'CREATE DATABASE "careerhub-net"'
    WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'careerhub-net')\gexec

    SELECT 'CREATE DATABASE "careerhub-java"'
    WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'careerhub-java')\gexec

    GRANT ALL PRIVILEGES ON DATABASE "careerhub-net" TO "$POSTGRES_USER";
    GRANT ALL PRIVILEGES ON DATABASE "careerhub-java" TO "$POSTGRES_USER";
EOSQL

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "careerhub-net" <<-EOSQL
    CREATE EXTENSION IF NOT EXISTS vector;
EOSQL

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "careerhub-java" <<-EOSQL
    CREATE EXTENSION IF NOT EXISTS vector;
EOSQL
