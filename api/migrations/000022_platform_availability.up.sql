ALTER TABLE billing_plans ADD COLUMN offered boolean NOT NULL DEFAULT true;

CREATE TABLE platform_availability (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  maintenance boolean NOT NULL DEFAULT false
);
INSERT INTO platform_availability DEFAULT VALUES;
REVOKE ALL ON platform_availability FROM PUBLIC, geevheit_runtime;
GRANT SELECT ON platform_availability TO geevheit_runtime;

CREATE FUNCTION platform_set_maintenance(actor uuid, enabled boolean, justification text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
BEGIN
  IF NOT platform_allowed(actor) THEN
    RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501';
  END IF;
  UPDATE platform_availability SET maintenance=enabled WHERE maintenance IS DISTINCT FROM enabled;
  IF FOUND THEN
    INSERT INTO platform_audit(actor_id,action,target,reason,data)
    VALUES(actor,'set_maintenance','platform',justification,jsonb_build_object('enabled',enabled));
  END IF;
END $$;

CREATE FUNCTION platform_save_plan_with_offer(
  actor uuid, target_id text, expected_version bigint, cents integer,
  vehicle_count integer, user_count integer, is_published boolean, apply_limits boolean,
  justification text, plan_name text, plan_trial_days integer, is_offered boolean
) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE saved jsonb;
BEGIN
  saved := platform_save_plan(actor,target_id,expected_version,cents,vehicle_count,user_count,
    is_published,apply_limits,justification,plan_name,plan_trial_days);
  UPDATE billing_plans SET offered=is_offered
    WHERE id=target_id AND offered IS DISTINCT FROM is_offered;
  IF FOUND THEN
    INSERT INTO platform_audit(actor_id,action,target,reason,data)
    VALUES(actor,'set_plan_offer',target_id,justification,jsonb_build_object('offered',is_offered));
    saved := saved || (SELECT jsonb_build_object('version',version,'offered',offered)
      FROM billing_plans WHERE id=target_id);
  END IF;
  RETURN saved;
END $$;

REVOKE ALL ON FUNCTION platform_set_maintenance(uuid,boolean,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION platform_set_maintenance(uuid,boolean,text) TO geevheit_runtime;
REVOKE ALL ON FUNCTION platform_save_plan_with_offer(uuid,text,bigint,integer,integer,integer,boolean,boolean,text,text,integer,boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION platform_save_plan_with_offer(uuid,text,bigint,integer,integer,integer,boolean,boolean,text,text,integer,boolean) TO geevheit_runtime;
