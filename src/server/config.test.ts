import { describe, expect, it } from 'bun:test';
import { loadConfig } from './config.ts';

const baseEnv = {
  BASE_DOMAIN: 'example.com',
  ORCHESTRATOR_MASTER_KEY: 'a'.repeat(64),
  POSTGRES_CLUSTER_URL: 'postgres://convex:pw@postgres:5432',
  POSTGRES_ADMIN_URL: 'postgres://convex:pw@postgres:5432/postgres',
  S3_ENDPOINT: 'http://minio:9000',
  S3_ACCESS_KEY: 'ak',
  S3_SECRET_KEY: 'sk',
};

describe('loadConfig', () => {
  it('defaults boolean flags to true and derives paths', () => {
    const cfg = loadConfig(baseEnv);
    expect(cfg.TRAEFIK_SELF_ROUTES_ENABLED).toBe(true);
    expect(cfg.RESTART_SCHEDULER_ENABLED).toBe(true);
    expect(cfg.BACKUP_SCHEDULER_ENABLED).toBe(true);
    expect(cfg.ORCHESTRATOR_ADMIN_TOKEN).toBe('');
    expect(cfg.sqlitePath).toBe('/var/lib/orchestrator/orchestrator.sqlite');
    expect(cfg.BACKUP_WORK_DIR).toBe('/var/lib/orchestrator/backup-work');
  });

  it('parses false and 0 (case-insensitive) as false for boolean flags', () => {
    const cfg = loadConfig({
      ...baseEnv,
      TRAEFIK_SELF_ROUTES_ENABLED: 'false',
      RESTART_SCHEDULER_ENABLED: '0',
      BACKUP_SCHEDULER_ENABLED: 'FALSE',
    });
    expect(cfg.TRAEFIK_SELF_ROUTES_ENABLED).toBe(false);
    expect(cfg.RESTART_SCHEDULER_ENABLED).toBe(false);
    expect(cfg.BACKUP_SCHEDULER_ENABLED).toBe(false);
  });

  it('rejects short non-empty ORCHESTRATOR_ADMIN_TOKEN', () => {
    expect(() => loadConfig({ ...baseEnv, ORCHESTRATOR_ADMIN_TOKEN: 'too-short' })).toThrow();
  });
});
