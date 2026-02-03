-- Traits used by recommendation engine and agent pipeline (docs/RECOMMENDATION_ENGINE.md, agents/researcher.config.md)

INSERT INTO traits (key, label, description) VALUES
  ('installation_easy', 'Easy installation', 'How easy the product is to install or set up'),
  ('budget_friendly', 'Budget friendly', 'Value for money; lower cost relative to category'),
  ('apartment_suitable', 'Apartment suitable', 'Works well in smaller spaces or rental situations'),
  ('low_maintenance', 'Low maintenance', 'Minimal ongoing upkeep or filter changes'),
  ('high_performance', 'High performance', 'Strong performance on core metrics')
ON CONFLICT (key) DO NOTHING;
