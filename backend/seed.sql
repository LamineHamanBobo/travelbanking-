-- TravelBanking seed data
-- Password for both agents is "password123" (real bcrypt hash below)

-- Ensure pgcrypto for gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 2 agents (bcrypt hash of "password123")
INSERT INTO agent (nom, prenom, email, role, password_hash) VALUES
('Bello', 'Amadou', 'agent.bello@ecobank.cm', 'AGENT', '$2b$12$mv4kfVzpRPqnwi1aT2.zWehRXFeRNGSr7bGR7nhXhymRLHBViXyTu'),
('Superviseur', 'Marie', 'superviseur@ecobank.cm', 'SUPERVISEUR', '$2b$12$mv4kfVzpRPqnwi1aT2.zWehRXFeRNGSr7bGR7nhXhymRLHBViXyTu')
ON CONFLICT (email) DO NOTHING;

-- 3 clients
INSERT INTO client (cid, nom, prenom, telephone) VALUES
('CM-2024-8821', 'Mbarga', 'Jean-Paul', '+237699001122'),
('CM-2024-5543', 'Diallo', 'Aïssatou', '+237677334455'),
('CM-2024-3312', 'Nkoulou', 'Hervé', '+237655667788')
ON CONFLICT (cid) DO NOTHING;

-- Transactions for Jean-Paul Mbarga (France)
INSERT INTO transaction (client_id, montant, devise, pays, ville, date_transaction, statut)
SELECT id, 340.00, 'EUR', 'France', 'Paris', '2025-05-12 14:23:00', 'A_APURER' FROM client WHERE cid='CM-2024-8821';
INSERT INTO transaction (client_id, montant, devise, pays, ville, date_transaction, statut)
SELECT id, 120.50, 'EUR', 'France', 'Lyon', '2025-05-13 09:05:00', 'A_APURER' FROM client WHERE cid='CM-2024-8821';
INSERT INTO transaction (client_id, montant, devise, pays, ville, date_transaction, statut)
SELECT id, 580.00, 'EUR', 'France', 'Paris', '2025-05-15 18:40:00', 'A_APURER' FROM client WHERE cid='CM-2024-8821';
INSERT INTO transaction (client_id, montant, devise, pays, ville, date_transaction, statut)
SELECT id, 199.50, 'EUR', 'France', 'Marseille', '2025-05-16 11:15:00', 'A_APURER' FROM client WHERE cid='CM-2024-8821';
INSERT INTO transaction (client_id, montant, devise, pays, ville, date_transaction, statut)
SELECT id, 75.00, 'EUR', 'France', 'Nice', '2025-05-11 08:10:00', 'A_APURER' FROM client WHERE cid='CM-2024-8821';

-- Transactions for Aïssatou Diallo (Senegal)
INSERT INTO transaction (client_id, montant, devise, pays, ville, date_transaction, statut)
SELECT id, 42000, 'XOF', 'Sénégal', 'Dakar', '2025-05-20 11:30:00', 'A_APURER' FROM client WHERE cid='CM-2024-5543';
INSERT INTO transaction (client_id, montant, devise, pays, ville, date_transaction, statut)
SELECT id, 85000, 'XOF', 'Sénégal', 'Dakar', '2025-05-22 16:00:00', 'A_APURER' FROM client WHERE cid='CM-2024-5543';

-- Transactions for Hervé Nkoulou (Belgium)
INSERT INTO transaction (client_id, montant, devise, pays, ville, date_transaction, statut)
SELECT id, 89.00, 'EUR', 'Belgique', 'Bruxelles', '2025-05-02 10:00:00', 'A_APURER' FROM client WHERE cid='CM-2024-3312';
INSERT INTO transaction (client_id, montant, devise, pays, ville, date_transaction, statut)
SELECT id, 210.00, 'EUR', 'Belgique', 'Bruxelles', '2025-05-05 14:30:00', 'A_APURER' FROM client WHERE cid='CM-2024-3312';
INSERT INTO transaction (client_id, montant, devise, pays, ville, date_transaction, statut)
SELECT id, 330.00, 'EUR', 'Belgique', 'Liège', '2025-05-07 09:15:00', 'A_APURER' FROM client WHERE cid='CM-2024-3312';

-- Calculated views
CREATE OR REPLACE VIEW v_transactions_a_apurer AS
SELECT t.*,
  EXTRACT(DAY FROM (
    (SELECT MIN(t2.date_transaction) FROM transaction t2
     WHERE t2.client_id = t.client_id) + INTERVAL '37 days' - NOW()
  )) AS jours_restants,
  (SELECT MIN(t2.date_transaction) FROM transaction t2
   WHERE t2.client_id = t.client_id) + INTERVAL '37 days' AS deadline_j37
FROM transaction t
WHERE t.statut = 'A_APURER'
ORDER BY deadline_j37 ASC;

CREATE OR REPLACE VIEW v_taux_desaccord AS
SELECT agent_id,
  COUNT(*) AS total_dossiers,
  COUNT(*) FILTER (WHERE action = 'REJETE') AS rejets_purs,
  COUNT(*) FILTER (WHERE action = 'APURE_MODIFIE') AS corrections,
  ROUND(
    COUNT(*) FILTER (WHERE action IN ('REJETE','APURE_MODIFIE'))::NUMERIC
    / NULLIF(COUNT(*),0) * 100, 2
  ) AS taux_desaccord_pct
FROM audit_log
GROUP BY agent_id;
