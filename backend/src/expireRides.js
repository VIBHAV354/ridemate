const pool = require('./db');

(async () => {
  try {
    const result = await pool.query(
      `UPDATE rides
       SET status = 'expired'
       WHERE status = 'open'
         AND created_at < NOW() - INTERVAL '30 minutes'`
    );
    console.log('Expired rides:', result.rowCount);
    process.exit(0);
  } catch (err) {
    console.error('Expire error:', err);
    process.exit(1);
  }
})();
