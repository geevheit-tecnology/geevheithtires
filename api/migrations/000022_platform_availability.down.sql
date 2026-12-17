DROP FUNCTION platform_save_plan_with_offer(uuid,text,bigint,integer,integer,integer,boolean,boolean,text,text,integer,boolean);
DROP FUNCTION platform_set_maintenance(uuid,boolean,text);
DROP TABLE platform_availability;
ALTER TABLE billing_plans DROP COLUMN offered;
