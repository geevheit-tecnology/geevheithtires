CREATE OR REPLACE FUNCTION platform_close_client(actor uuid,target_id uuid, confirmation text, justification text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
BEGIN
 IF NOT platform_allowed(actor) THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
 IF length(trim(justification)) NOT BETWEEN 5 AND 500 OR NOT EXISTS(SELECT 1 FROM companies WHERE id=target_id AND cnpj=confirmation) THEN RAISE EXCEPTION 'Confirmation required' USING ERRCODE='22023'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(target_id::text,7));
 PERFORM 1 FROM subscriptions WHERE company_id=target_id AND suspended FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Suspend company before closing' USING ERRCODE='22023'; END IF;
 PERFORM close_company_internal(target_id);
 INSERT INTO platform_audit(actor_id,action,target,reason) VALUES(actor,'close_company',target_id::text,justification);
END $$;
