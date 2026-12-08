-- Enforce append-only immutability on AuditLog at the database layer.
-- Even direct SQL UPDATE or DELETE operations against "AuditLog" will be rejected.

CREATE OR REPLACE FUNCTION prevent_audit_log_mutation()
RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'AuditLog records are immutable and cannot be updated or deleted.';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS audit_log_immutable_guard ON "AuditLog";

CREATE TRIGGER audit_log_immutable_guard
BEFORE UPDATE OR DELETE ON "AuditLog"
FOR EACH ROW
EXECUTE FUNCTION prevent_audit_log_mutation();
