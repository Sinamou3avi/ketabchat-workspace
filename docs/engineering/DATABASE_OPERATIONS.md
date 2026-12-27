# PostgreSQL backup and restore baseline

## Status and scope

This is a provider-neutral operational baseline for KetabChat. The production PostgreSQL provider, region, budget, recovery point objective (RPO), and recovery time objective (RTO) remain undecided. This document does not claim a production backup service or an SLA is configured.

## Backup layers

1. **Managed backups and point-in-time recovery:** Once a provider is selected, enable its managed automated backups and PITR where available. Select retention and recovery settings only after the budget and RPO/RTO are approved.
2. **Encrypted logical exports:** Produce a PostgreSQL custom-format export at least daily and before destructive migrations or major schema changes. Store it outside the application repository and outside the primary database provider's failure domain.
3. **Access and encryption:** Use a dedicated backup identity with least privilege. Encrypt exports before upload using the destination's managed encryption or an approved encryption tool. Keep encryption keys separate from backup objects. Never print DATABASE_URL, credentials, or raw chat bearer tokens in logs.
4. **Retention:** Define backup retention after cost, legal, and operational requirements are approved. Do not confuse backup retention with guest-chat retention; this plan does not authorize automatic deletion of chat sessions.

Example logical export:

```bash
pg_dump --format=custom --no-owner --no-acl \
  --file="$BACKUP_FILE" "$DATABASE_URL"
```

The export file must be encrypted and uploaded to an access-controlled off-provider destination. A logical export is a recovery layer, not a substitute for provider-managed PITR.

## Restore procedure

Restore into an isolated PostgreSQL database first:

```bash
pg_restore --clean --if-exists --no-owner --no-acl \
  --dbname="$RESTORE_DATABASE_URL" "$BACKUP_FILE"
```

Then verify:

- Migration metadata and expected tables are present.
- Catalogue book, author, category, tag, and join-table counts are plausible.
- Book IDs remain strings and price amounts remain integer Toman.
- Guest chat sessions and messages retain their foreign-key relationships.
- The API health, catalogue list/detail/search, chat history, and explicit session deletion endpoints work against the restored database.
- No production traffic is redirected until the restore owner signs off.

For provider-managed PITR, restore to a new isolated instance at the selected recovery point and run the same validation checklist.

## Restore drills and monitoring

- Perform a restore drill at least quarterly and before major provider or migration changes. Record the backup identifier, restore duration, validation results, and any corrective actions.
- Monitor backup completion/failure, database availability, connection-pool saturation, storage capacity, query latency, migration failures, and restore-drill outcomes.
- Back up before destructive schema changes. Migrations remain explicit release operations and must not run automatically during server startup.

## Open decisions

The following remain deliberately unselected until production requirements are approved:

- PostgreSQL provider and region.
- Backup destination and encryption-key management service.
- Backup cadence and retention duration.
- RPO and RTO targets.
- Backup/restore ownership, alert routing, and restore-drill schedule.
