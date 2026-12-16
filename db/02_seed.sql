INSERT INTO service (name, description, price_cents, duration_min) VALUES
  ('Maniküre', 'Pflege und Formen der Nägel mit Lack', 3000, 45),
  ('Pediküre', 'Fußpflege mit Nagelpflege und Lack', 3500, 60),
  ('Gelmodellage (Neuanlage)', 'Neue Gelnägel mit Modellage', 5000, 90),
  ('Gelmodellage (Auffüllen)', 'Auffüllen vorhandener Gelnägel', 4000, 75),
  ('Nagelverlängerung', 'Verlängerung der Naturnägel', 6000, 120);

INSERT INTO working_hours (weekday, start_time, end_time, closed) VALUES
  (1, '10:00', '18:00', FALSE),
  (2, '10:00', '18:00', FALSE),
  (3, '10:00', '18:00', FALSE),
  (4, '10:00', '18:00', FALSE),
  (5, '10:00', '18:00', FALSE),
  (6, '10:00', '14:00', FALSE),
  (7, NULL, NULL, TRUE);