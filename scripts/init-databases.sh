#!/bin/bash
set -e
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" <<-EOSQL
  CREATE DATABASE operis_iam;
  CREATE DATABASE operis_core;
  CREATE DATABASE operis_dashboard;
EOSQL