const pool = require('../db');

async function updateSettings() {
  try {
    const updates = [
      { key: 'annual_export_volume', value: '10,000+ Metric Tons', group: 'stats', label: 'Annual Export Volume' },
      { key: 'countries_exported', value: '22+ Countries Worldwide', group: 'stats', label: 'Export Destinations' },
      { key: 'hero_stat1_value', value: '22+', group: 'hero', label: 'Hero Metric 1 Value' },
      { key: 'hero_stat_2_val', value: '22', group: 'stats', label: 'Countries Served' },
      { key: 'hero_stat_4_val', value: '10000', group: 'stats', label: 'Metric Tonnes Shipped' },
    ];

    for (const item of updates) {
      await pool.query(
        'INSERT INTO settings (`key`, `value`, `group`, `label`) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE `value` = ?',
        [item.key, item.value, item.group, item.label, item.value]
      );
    }

    console.log('Successfully updated settings in DB.');
    process.exit(0);
  } catch (err) {
    console.error('Error updating settings:', err);
    process.exit(1);
  }
}

updateSettings();
